import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Barber } from '../barber/barber.entity';
import { LoginDto, RegisterBarberDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Barber)
    private barberRepository: Repository<Barber>,
    private jwtService: JwtService,
  ) {}

  // Registrazione nuovo barbiere (admin-only in produzione)
  async register(registerDto: RegisterBarberDto) {
    const { name, email, password } = registerDto;

    // Verifica se email già esistente
    const existingBarber = await this.barberRepository.findOne({
      where: { email },
    });

    if (existingBarber) {
      throw new UnauthorizedException('Email già registrata');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Crea barbiere
    const barber = this.barberRepository.create({
      name,
      email,
      passwordHash,
    });

    await this.barberRepository.save(barber);

    return {
      message: 'Barbiere registrato con successo',
      barberId: barber.id,
    };
  }

  // Login barbiere
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Trova barbiere
    const barber = await this.barberRepository.findOne({
      where: { email },
    });

    if (!barber) {
      throw new UnauthorizedException('Credenziali non valide');
    }

    // Verifica password
    const isPasswordValid = await bcrypt.compare(password, barber.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenziali non valide');
    }

    // Genera JWT token
    const payload = { sub: barber.id, email: barber.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      barber: {
        id: barber.id,
        name: barber.name,
        email: barber.email,
      },
    };
  }

  // Validazione JWT token (usato da JwtStrategy)
  async validateBarber(barberId: string) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new UnauthorizedException('Barbiere non trovato');
    }

    return barber;
  }
}