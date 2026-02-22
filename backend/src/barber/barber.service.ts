import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateBarberProfileDto } from './dto/barber.dto';

@Injectable()
export class BarberService {
  constructor(private prisma: PrismaService) {}

  async getPublicBarber() {
    const barber = await this.prisma.barber.findFirst();

    if (!barber) throw new NotFoundException('Nessun barbiere trovato');

    return { id: barber.id, name: barber.name };
  }

  async getProfile(barberId: string) {
    const barber = await this.prisma.barber.findUnique({ where: { id: barberId } });

    if (!barber) throw new NotFoundException('Barbiere non trovato');

    const { passwordHash, ...rest } = barber;
    return rest;
  }

  async updateProfile(barberId: string, dto: UpdateBarberProfileDto) {
    const exists = await this.prisma.barber.findUnique({ where: { id: barberId } });

    if (!exists) throw new NotFoundException('Barbiere non trovato');

    const barber = await this.prisma.barber.update({
      where: { id: barberId },
      data: {
        ...(dto.weeklyHours && { weeklyHours: dto.weeklyHours }),
        ...(dto.closedDates && { closedDates: dto.closedDates }),
        ...(dto.defaultSlotDuration && { defaultSlotDuration: dto.defaultSlotDuration }),
      },
    });

    const { passwordHash, ...rest } = barber;
    return rest;
  }
}