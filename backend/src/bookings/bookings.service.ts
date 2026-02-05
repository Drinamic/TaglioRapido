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
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/bookings.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
    private configService: ConfigService,
  ) {}

  // Crea prenotazione (pubblica - no auth cliente)
  async createBooking(createDto: CreateBookingDto) {
    const { slotId, clientName, clientPhone, notes } = createDto;

    // Verifica che lo slot esista e sia disponibile
    const slot = await this.slotRepository.findOne({
      where: { id: slotId },
    });

    if (!slot) {
      throw new NotFoundException('Slot non trovato');
    }

    if (!slot.available) {
      throw new ConflictException('Slot non disponibile');
    }

    // Genera token univoco a 8 caratteri (es: "A7K3M9P2")
    const token = this.generateBookingToken();

    // Crea prenotazione con stato PENDING
    const booking = this.bookingRepository.create({
      slotId,
      clientName,
      clientPhone,
      notes,
      token,
      status: BookingStatus.PENDING,
    });

    await this.bookingRepository.save(booking);

    // Blocca lo slot
    slot.available = false;
    await this.slotRepository.save(slot);

    // Ritorna info per il cliente (incluso token)
    return {
      bookingId: booking.id,
      token: booking.token,
      status: booking.status,
      message: 'Prenotazione creata. In attesa di conferma dal barbiere.',
      clientName: booking.clientName,
      clientPhone: booking.clientPhone,
    };
  }

  // Verifica stato prenotazione tramite token (pubblica)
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

  // Ottieni tutte le prenotazioni di un barbiere (auth)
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

  // Aggiorna stato prenotazione (auth barbiere)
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

    // Verifica che lo slot appartenga al barbiere autenticato
    if (booking.slot.barberId !== barberId) {
      throw new BadRequestException('Non autorizzato');
    }

    const oldStatus = booking.status;
    booking.status = updateDto.status;

    // Se confermata, salva timestamp
    if (updateDto.status === BookingStatus.CONFIRMED) {
      booking.confirmedAt = new Date();
    }

    await this.bookingRepository.save(booking);

    // TRIGGER WHATSAPP se cambia da PENDING a CONFIRMED
    if (
      oldStatus === BookingStatus.PENDING &&
      updateDto.status === BookingStatus.CONFIRMED
    ) {
      await this.sendWhatsAppNotification(booking);
    }

    // Se rifiutata, rendi lo slot di nuovo disponibile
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

  // Trigger WhatsApp (MVP: click-to-chat link)
  private async sendWhatsAppNotification(booking: Booking) {
    // Carica slot per avere i dettagli
    const bookingWithSlot = await this.bookingRepository.findOne({
      where: { id: booking.id },
      relations: ['slot'],
    });

    const whatsappNumber = this.configService.get('WHATSAPP_BUSINESS_NUMBER');

    // Costruisci messaggio
    const message = `Ciao ${bookingWithSlot.clientName}! La tua prenotazione è stata confermata per il ${bookingWithSlot.slot.date} alle ${bookingWithSlot.slot.startTime}. Codice prenotazione: ${bookingWithSlot.token}`;

    // In MVP: logga il link WhatsApp
    // In produzione: integrare API WhatsApp Business
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    console.log(`📱 WhatsApp trigger per ${booking.clientPhone}:`);
    console.log(`   URL: ${whatsappUrl}`);
    console.log(`   Messaggio: ${message}`);

    // TODO: Implementare invio effettivo tramite WhatsApp Business API
    // Es: Twilio, WhatsApp Cloud API, etc.

    return whatsappUrl;
  }

  // Generatore token univoco (8 caratteri alfanumerici)
  private generateBookingToken(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let token = '';

    for (let i = 0; i < 8; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return token;
  }
}