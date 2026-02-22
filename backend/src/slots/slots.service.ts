import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSlotDto, UpdateSlotDto, GenerateSlotsDto } from './dto/slots.dto';
import { format, addDays } from 'date-fns';

@Injectable()
export class SlotsService {
  constructor(private prisma: PrismaService) {}

  async createSlot(barberId: string, dto: CreateSlotDto) {
    return this.prisma.slot.create({
      data: { barberId, ...dto },
    });
  }

  async generateSlots(barberId: string, dto: GenerateSlotsDto) {
    const { date } = dto;

    const barber = await this.prisma.barber.findUnique({ where: { id: barberId } });

    if (!barber) throw new NotFoundException('Barbiere non trovato');
    if (!barber.weeklyHours) throw new BadRequestException('Orari settimanali non configurati');
    if (barber.closedDates.includes(date)) throw new BadRequestException('Giorno chiuso');

    const dayOfWeek = this.getDayOfWeek(date);
    const hours = (barber.weeklyHours as Record<string, { open: string; close: string }>)[dayOfWeek];

    if (!hours) throw new BadRequestException(`Orari non configurati per ${dayOfWeek}`);

    await this.prisma.slot.deleteMany({ where: { barberId, date } });

    const slots: { barberId: string; date: string; startTime: string; endTime: string; available: boolean }[] = [];
    const duration = barber.defaultSlotDuration;
    const [openH, openM] = hours.open.split(':').map(Number);
    const [closeH, closeM] = hours.close.split(':').map(Number);

    let current = openH * 60 + openM;
    const close = closeH * 60 + closeM;

    while (current + duration <= close) {
      slots.push({
        barberId,
        date,
        startTime: this.minutesToTime(current),
        endTime: this.minutesToTime(current + duration),
        available: true,
      });
      current += duration;
    }

    return this.prisma.slot.createMany({ data: slots });
  }

  async getAvailableSlots(barberId: string, date: string) {
    const [slots, barber] = await Promise.all([
      this.prisma.slot.findMany({
        where: { barberId, date },
        orderBy: { startTime: 'asc' },
      }),
      this.prisma.barber.findUnique({ where: { id: barberId } }),
    ]);

    return { slots, slotDuration: barber?.defaultSlotDuration ?? 30 };
  }

  async getAllSlots(barberId: string, date?: string) {
    return this.prisma.slot.findMany({
      where: { barberId, ...(date && { date }) },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: { booking: true },
    });
  }

  async updateSlot(slotId: string, dto: UpdateSlotDto) {
    const slot = await this.prisma.slot.findUnique({ where: { id: slotId } });

    if (!slot) throw new NotFoundException('Slot non trovato');

    return this.prisma.slot.update({
      where: { id: slotId },
      data: { ...(dto.available !== undefined && { available: dto.available }) },
    });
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
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date(dateString).getDay()];
  }

  private minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60).toString().padStart(2, '0');
    const m = (minutes % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }
}