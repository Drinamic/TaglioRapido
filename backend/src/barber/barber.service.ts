import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Barber } from './barber.entity';
import { UpdateBarberProfileDto } from './dto/barber.dto';

@Injectable()
export class BarberService {
  constructor(
    @InjectRepository(Barber)
    private barberRepository: Repository<Barber>,
  ) {}

  // Ottieni profilo barbiere
  async getProfile(barberId: string) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barbiere non trovato');
    }

    // Rimuovi password dall'output
    delete barber.passwordHash;

    return barber;
  }

  // Aggiorna orari settimanali e chiusure
  async updateProfile(barberId: string, updateDto: UpdateBarberProfileDto) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barbiere non trovato');
    }

    // Aggiorna solo campi forniti
    if (updateDto.weeklyHours) {
      barber.weeklyHours = updateDto.weeklyHours;
    }

    if (updateDto.closedDates) {
      barber.closedDates = updateDto.closedDates;
    }

    if (updateDto.defaultSlotDuration) {
      barber.defaultSlotDuration = updateDto.defaultSlotDuration;
    }

    await this.barberRepository.save(barber);

    delete barber.passwordHash;

    return barber;
  }
}