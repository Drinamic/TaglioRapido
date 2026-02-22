import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { BarberService } from './barber.service';
import { UpdateBarberProfileDto } from './dto/barber.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('barber')
export class BarberController {
  constructor(private readonly barberService: BarberService) {}

  // GET /barber/public - Pubblica, no auth
  @Get('public')
  async getPublicBarber() {
    return this.barberService.getPublicBarber();
  }

  // GET /barber/profile
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req) {
    return this.barberService.getProfile(req.user.id);
  }

  // PATCH /barber/profile
  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Request() req, @Body() updateDto: UpdateBarberProfileDto) {
    return this.barberService.updateProfile(req.user.id, updateDto);
  }
}