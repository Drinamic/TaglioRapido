import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from './booking-status.enum';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/bookings.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async createBooking(dto: CreateBookingDto) {
    const slot = await this.prisma.slot.findUnique({ where: { id: dto.slotId } });

    if (!slot) throw new NotFoundException('Slot non trovato');
    if (!slot.available) throw new ConflictException('Slot non disponibile');

    const token = this.generateToken();

    const [booking] = await this.prisma.$transaction([
      this.prisma.booking.create({
        data: {
          slotId: dto.slotId,
          clientName: dto.clientName,
          clientPhone: dto.clientPhone,
          notes: dto.notes,
          token,
          status: BookingStatus.PENDING,
        },
      }),
      this.prisma.slot.update({
        where: { id: dto.slotId },
        data: { available: false },
      }),
    ]);

    return {
      bookingId: booking.id,
      token: booking.token,
      status: booking.status,
      message: 'Prenotazione creata. In attesa di conferma dal barbiere.',
      clientName: booking.clientName,
      clientPhone: booking.clientPhone,
    };
  }

  async checkBookingStatus(token: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { token },
      include: { slot: true },
    });

    if (!booking) throw new NotFoundException('Prenotazione non trovata');

    return {
      token: booking.token,
      status: booking.status,
      clientName: booking.clientName,
      date: booking.slot.date,
      startTime: booking.slot.startTime,
      endTime: booking.slot.endTime,
      confirmedAt: booking.confirmedAt,
    };
  }

  async getBarberBookings(barberId: string, status?: BookingStatus) {
    return this.prisma.booking.findMany({
      where: {
        slot: { barberId },
        ...(status && { status }),
      },
      include: { slot: true },
      orderBy: [{ slot: { date: 'asc' } }, { slot: { startTime: 'asc' } }],
    });
  }

  async updateBookingStatus(bookingId: string, barberId: string, dto: UpdateBookingStatusDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { slot: true },
    });

    if (!booking) throw new NotFoundException('Prenotazione non trovata');
    if (booking.slot.barberId !== barberId) throw new BadRequestException('Non autorizzato');

    const oldStatus = booking.status;

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: dto.status,
        ...(dto.status === BookingStatus.CONFIRMED && {
          confirmedAt: new Date(),
          ...(dto.duration && { duration: dto.duration }),
        }),
      },
    });

    if (dto.status === BookingStatus.CONFIRMED && dto.duration) {
      await this.occupyAdditionalSlots(booking.slot, dto.duration, barberId);
    }

    if (oldStatus === BookingStatus.PENDING && dto.status === BookingStatus.CONFIRMED) {
      await this.sendWhatsAppNotification(updated, booking.slot);
    }

    if (dto.status === BookingStatus.DECLINED) {
      await this.prisma.slot.update({
        where: { id: booking.slotId },
        data: { available: true },
      });
    }

    return { bookingId: updated.id, status: updated.status, message: `Prenotazione ${dto.status.toLowerCase()}` };
  }

  private async occupyAdditionalSlots(
    slot: { barberId: string; date: string; startTime: string },
    duration: number,
    barberId: string,
  ) {
    const barber = await this.prisma.barber.findUnique({ where: { id: barberId } });
    if (!barber) return;

    const slotsNeeded = Math.ceil(duration / barber.defaultSlotDuration);
    if (slotsNeeded <= 1) return;

    const nextSlots = await this.prisma.slot.findMany({
      where: { barberId, date: slot.date, startTime: { gt: slot.startTime } },
      orderBy: { startTime: 'asc' },
      take: slotsNeeded - 1,
    });

    await this.prisma.slot.updateMany({
      where: { id: { in: nextSlots.map((s) => s.id) } },
      data: { available: false },
    });
  }

  private async sendWhatsAppNotification(booking: { clientName: string; token: string; clientPhone: string }, slot: { date: string; startTime: string }) {
    const number = this.configService.get('WHATSAPP_BUSINESS_NUMBER');
    const message = `Ciao ${booking.clientName}! La tua prenotazione è stata confermata per il ${slot.date} alle ${slot.startTime}. Codice: ${booking.token}`;
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

    console.log(`📱 WhatsApp trigger per ${booking.clientPhone}:\n   URL: ${url}`);
    return url;
  }

  private generateToken(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }
}