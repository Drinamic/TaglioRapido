import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/bookings.dto';
import { BookingStatus } from './booking-status.enum';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // POST /bookings - Crea prenotazione (pubblica, no auth)
  @Post()
  async createBooking(@Body() createDto: CreateBookingDto) {
    return this.bookingsService.createBooking(createDto);
  }

  // GET /bookings/check/:token - Verifica stato prenotazione (pubblica)
  @Get('check/:token')
  async checkBookingStatus(@Param('token') token: string) {
    return this.bookingsService.checkBookingStatus(token);
  }

  // GET /bookings - Ottieni prenotazioni barbiere (auth)
  @Get()
  @UseGuards(JwtAuthGuard)
  async getBarberBookings(
    @Request() req,
    @Query('status') status?: BookingStatus,
  ) {
    return this.bookingsService.getBarberBookings(req.user.id, status);
  }

  // PATCH /bookings/:id/status - Aggiorna stato prenotazione (auth)
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateBookingStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateBookingStatus(
      id,
      req.user.id,
      updateDto,
    );
  }
}