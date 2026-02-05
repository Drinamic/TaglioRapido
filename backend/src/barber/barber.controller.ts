import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { BarberService } from './barber.service';
import { UpdateBarberProfileDto } from './dto/barber.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('barber')
@UseGuards(JwtAuthGuard) // Tutte le route richiedono autenticazione
export class BarberController {
  constructor(private readonly barberService: BarberService) {}

  // GET /barber/profile
  @Get('profile')
  async getProfile(@Request() req) {
    return this.barberService.getProfile(req.user.id);
  }

  // PATCH /barber/profile
  @Patch('profile')
  async updateProfile(
    @Request() req,
    @Body() updateDto: UpdateBarberProfileDto,
  ) {
    return this.barberService.updateProfile(req.user.id, updateDto);
  }
}