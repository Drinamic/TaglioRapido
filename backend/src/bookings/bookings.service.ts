import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { Slot } from '../slots/slot.entity';
import { Barber } from '../barber/barber.entity';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/bookings.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
    @InjectRepository(Barber)
    private barberRepository: Repository<Barber>,
    private configService: ConfigService,
  ) {}

  async createBooking(createDto: CreateBookingDto) {
    const { slotId, clientName, clientPhone, notes } = createDto;

    const slot = await this.slotRepository.findOne({
      where: { id: slotId },
    });

    if (!slot) {
      throw new NotFoundException('Slot non trovato');
    }

    if (!slot.available) {
      throw new ConflictException('Slot non disponibile');
    }

    const token = this.generateBookingToken();

    const booking = this.bookingRepository.create({
      slotId,
      clientName,
      clientPhone,
      notes,
      token,
      status: BookingStatus.PENDING,
    });

    await this.bookingRepository.save(booking);

    slot.available = false;
    await this.slotRepository.save(slot);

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
    const booking = await this.bookingRepository.findOne({
      where: { token },
      relations: ['slot'],
    });

    if (!booking) {
      throw new NotFoundException('Prenotazione non trovata');
    }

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
    const queryBuilder = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.slot', 'slot')
      .where('slot.barberId = :barberId', { barberId })
      .orderBy('slot.date', 'ASC')
      .addOrderBy('slot.startTime', 'ASC');

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    return queryBuilder.getMany();
  }

  async updateBookingStatus(
    bookingId: string,
    barberId: string,
    updateDto: UpdateBookingStatusDto,
  ) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['slot'],
    });

    if (!booking) {
      throw new NotFoundException('Prenotazione non trovata');
    }

    if (booking.slot.barberId !== barberId) {
      throw new BadRequestException('Non autorizzato');
    }

    const oldStatus = booking.status;
    booking.status = updateDto.status;

    // Se confermata con duration custom, occupa slot aggiuntivi
    if (updateDto.status === BookingStatus.CONFIRMED) {
      booking.confirmedAt = new Date();

      if (updateDto.duration) {
        booking.duration = updateDto.duration;
        await this.occupyAdditionalSlots(booking, updateDto.duration);
      }
    }

    await this.bookingRepository.save(booking);

    if (
      oldStatus === BookingStatus.PENDING &&
      updateDto.status === BookingStatus.CONFIRMED
    ) {
      await this.sendWhatsAppNotification(booking);
    }

    if (updateDto.status === BookingStatus.DECLINED) {
      const slot = await this.slotRepository.findOne({
        where: { id: booking.slotId },
      });
      if (slot) {
        slot.available = true;
        await this.slotRepository.save(slot);
      }
    }

    return {
      bookingId: booking.id,
      status: booking.status,
      message: `Prenotazione ${updateDto.status.toLowerCase()}`,
    };
  }

  // Occupa slot aggiuntivi in base alla durata
  private async occupyAdditionalSlots(booking: Booking, duration: number) {
    const barber = await this.barberRepository.findOne({
      where: { id: booking.slot.barberId },
    });

    if (!barber) return;

    const slotDuration = barber.defaultSlotDuration;
    const slotsNeeded = Math.ceil(duration / slotDuration);

    if (slotsNeeded <= 1) return; // Solo 1 slot, già occupato

    // Trova slot successivi
    const nextSlots = await this.slotRepository
      .createQueryBuilder('slot')
      .where('slot.barberId = :barberId', { barberId: booking.slot.barberId })
      .andWhere('slot.date = :date', { date: booking.slot.date })
      .andWhere('slot.startTime > :startTime', { startTime: booking.slot.startTime })
      .orderBy('slot.startTime', 'ASC')
      .take(slotsNeeded - 1)
      .getMany();

    // Marca come non disponibili
    for (const slot of nextSlots) {
      slot.available = false;
      await this.slotRepository.save(slot);
    }
  }

  private async sendWhatsAppNotification(booking: Booking) {
    const bookingWithSlot = await this.bookingRepository.findOne({
      where: { id: booking.id },
      relations: ['slot'],
    });

    const whatsappNumber = this.configService.get('WHATSAPP_BUSINESS_NUMBER');

    const message = `Ciao ${bookingWithSlot.clientName}! La tua prenotazione è stata confermata per il ${bookingWithSlot.slot.date} alle ${bookingWithSlot.slot.startTime}. Codice prenotazione: ${bookingWithSlot.token}`;

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    console.log(`📱 WhatsApp trigger per ${booking.clientPhone}:`);
    console.log(`   URL: ${whatsappUrl}`);
    console.log(`   Messaggio: ${message}`);

    return whatsappUrl;
  }

  private generateBookingToken(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let token = '';

    for (let i = 0; i < 8; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return token;
  }
}