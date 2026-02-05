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
import { SlotsService } from './slots.service';
import { CreateSlotDto, UpdateSlotDto, GenerateSlotsDto } from './dto/slots.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('slots')
export class SlotsController {
  constructor(private readonly slotsService: SlotsService) {}

  // GET /slots/available/:barberId?date=YYYY-MM-DD
  // Pubblica - no autenticazione richiesta
  @Get('available/:barberId')
  async getAvailableSlots(
    @Param('barberId') barberId: string,
    @Query('date') date: string,
  ) {
    return this.slotsService.getAvailableSlots(barberId, date);
  }

  // POST /slots - Crea slot manuale (auth)
  @Post()
  @UseGuards(JwtAuthGuard)
  async createSlot(@Request() req, @Body() createDto: CreateSlotDto) {
    return this.slotsService.createSlot(req.user.id, createDto);
  }

  // POST /slots/generate - Genera slot automatici per una data (auth)
  @Post('generate')
  @UseGuards(JwtAuthGuard)
  async generateSlots(@Request() req, @Body() generateDto: GenerateSlotsDto) {
    return this.slotsService.generateSlots(req.user.id, generateDto);
  }

  // GET /slots - Ottieni tutti gli slot del barbiere (auth)
  @Get()
  @UseGuards(JwtAuthGuard)
  async getAllSlots(@Request() req, @Query('date') date?: string) {
    return this.slotsService.getAllSlots(req.user.id, date);
  }

  // PATCH /slots/:id - Aggiorna disponibilità slot (auth)
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateSlot(@Param('id') id: string, @Body() updateDto: UpdateSlotDto) {
    return this.slotsService.updateSlot(id, updateDto);
  }
}