import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Slot } from './slot.entity';
import { Barber } from '../barber/barber.entity';
import { CreateSlotDto, UpdateSlotDto, GenerateSlotsDto } from './dto/slots.dto';
import { format, addDays } from 'date-fns';

@Injectable()
export class SlotsService {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
    @InjectRepository(Barber)
    private barberRepository: Repository<Barber>,
  ) {}

  async createSlot(barberId: string, createDto: CreateSlotDto) {
    const slot = this.slotRepository.create({
      barberId,
      ...createDto,
    });

    return this.slotRepository.save(slot);
  }

  async generateSlots(barberId: string, generateDto: GenerateSlotsDto) {
    const { date } = generateDto;

    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barbiere non trovato');
    }

    if (!barber.weeklyHours) {
      throw new BadRequestException('Orari settimanali non configurati');
    }

    if (barber.closedDates.includes(date)) {
      throw new BadRequestException('Giorno chiuso');
    }

    const dayOfWeek = this.getDayOfWeek(date);
    const dayHours = barber.weeklyHours[dayOfWeek];

    if (!dayHours) {
      throw new BadRequestException(`Orari non configurati per ${dayOfWeek}`);
    }

    await this.slotRepository.delete({ barberId, date });

    const slots: Slot[] = [];
    const slotDuration = barber.defaultSlotDuration;
    const [openHour, openMinute] = dayHours.open.split(':').map(Number);
    const [closeHour, closeMinute] = dayHours.close.split(':').map(Number);

    let currentMinutes = openHour * 60 + openMinute;
    const closeMinutes = closeHour * 60 + closeMinute;

    while (currentMinutes + slotDuration <= closeMinutes) {
      const startTime = this.minutesToTime(currentMinutes);
      const endTime = this.minutesToTime(currentMinutes + slotDuration);

      const slot = this.slotRepository.create({
        barberId,
        date,
        startTime,
        endTime,
        available: true,
      });

      slots.push(slot);
      currentMinutes += slotDuration;
    }

    return this.slotRepository.save(slots);
  }

  async getAvailableSlots(barberId: string, date: string) {
    const slots = await this.slotRepository.find({
      where: {
        barberId,
        date,
      },
      order: {
        startTime: 'ASC',
      },
    });

    // Recupera slotDuration dal barbiere
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    return {
      slots,
      slotDuration: barber?.defaultSlotDuration || 30,
    };
  }

  async getAllSlots(barberId: string, date?: string) {
    const where: any = { barberId };
    if (date) {
      where.date = date;
    }

    return this.slotRepository.find({
      where,
      order: {
        date: 'ASC',
        startTime: 'ASC',
      },
      relations: ['booking'],
    });
  }

  async updateSlot(slotId: string, updateDto: UpdateSlotDto) {
    const slot = await this.slotRepository.findOne({
      where: { id: slotId },
    });

    if (!slot) {
      throw new NotFoundException('Slot non trovato');
    }

    if (updateDto.available !== undefined) {
      slot.available = updateDto.available;
    }

    return this.slotRepository.save(slot);
  }

	async generateSlotsForWeek(weekStart: string, barberId: string) {
		const results = [];
		for (let i = 0; i < 7; i++) {
			const date = format(addDays(new Date(weekStart), i), 'yyyy-MM-dd');
			try {
				const result = await this.generateSlots(barberId, { date });
				results.push({ date, slots: result });
			} catch {
				results.push({ date, skipped: true });
			}
		}
		return results;
	}

  private getDayOfWeek(dateString: string): string {
    const date = new Date(dateString);
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[date.getDay()];
  }

  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }
}