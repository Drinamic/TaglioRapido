import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto, RegisterBarberDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterBarberDto) {
    const existing = await this.prisma.barber.findUnique({ where: { email: dto.email } });

    if (existing) {
      throw new UnauthorizedException('Email già registrata');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const barber = await this.prisma.barber.create({
      data: { name: dto.name, email: dto.email, passwordHash },
    });

    return { message: 'Barbiere registrato con successo', barberId: barber.id };
  }

  async login(dto: LoginDto) {
    const barber = await this.prisma.barber.findUnique({ where: { email: dto.email } });

    if (!barber || !(await bcrypt.compare(dto.password, barber.passwordHash))) {
      throw new UnauthorizedException('Credenziali non valide');
    }

    const accessToken = this.jwtService.sign({ sub: barber.id, email: barber.email });

    return {
      accessToken,
      barber: { id: barber.id, name: barber.name, email: barber.email },
    };
  }

  async validateBarber(barberId: string) {
    const barber = await this.prisma.barber.findUnique({ where: { id: barberId } });

    if (!barber) {
      throw new UnauthorizedException('Barbiere non trovato');
    }

    return barber;
  }
}