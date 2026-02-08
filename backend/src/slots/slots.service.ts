import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Slot } from './slot.entity';
import { Barber } from '../barber/barber.entity';
import { CreateSlotDto, UpdateSlotDto, GenerateSlotsDto } from './dto/slots.dto';

@Injectable()
export class SlotsService {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
    @InjectRepository(Barber)
    private barberRepository: Repository<Barber>,
  ) {}

  // Crea slot manuale
  async createSlot(barberId: string, createDto: CreateSlotDto) {
    const slot = this.slotRepository.create({
      barberId,
      ...createDto,
    });

    return this.slotRepository.save(slot);
  }

  // Genera slot automatici per una giornata
  async generateSlots(barberId: string, generateDto: GenerateSlotsDto) {
    const { date } = generateDto;

    // Verifica che il barbiere esista
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barbiere non trovato');
    }

    // Verifica orari settimanali
    if (!barber.weeklyHours) {
      throw new BadRequestException('Orari settimanali non configurati');
    }

    // Verifica se la data è in closedDates
    if (barber.closedDates.includes(date)) {
      throw new BadRequestException('Giorno chiuso');
    }

    // Determina giorno della settimana (es: "monday")
    const dayOfWeek = this.getDayOfWeek(date);
    const dayHours = barber.weeklyHours[dayOfWeek];

    if (!dayHours) {
      throw new BadRequestException(`Orari non configurati per ${dayOfWeek}`);
    }

    // Cancella slot esistenti per questa data
    await this.slotRepository.delete({ barberId, date });

    // Genera slot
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

  // Ottieni slot disponibili per una data (pubblica, no auth)
  async getAvailableSlots(barberId: string, date: string) {
    return this.slotRepository.find({
      where: {
        barberId,
        date,
        //available: true,
      },
      order: {
        startTime: 'ASC',
      },
    });
  }

  // Ottieni tutti gli slot di un barbiere (auth richiesta)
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

  // Aggiorna disponibilità slot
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

  // Utility: converti data in giorno settimana
  private getDayOfWeek(dateString: string): string {
    const date = new Date(dateString);
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[date.getDay()];
  }

  // Utility: converti minuti in formato HH:MM
  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }
}