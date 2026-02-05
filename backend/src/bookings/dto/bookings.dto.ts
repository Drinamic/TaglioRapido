import { IsNotEmpty, IsString, IsOptional, IsEnum, IsUUID } from 'class-validator';
import { BookingStatus } from '../booking.entity';

export class CreateBookingDto {
  @IsUUID()
  @IsNotEmpty()
  slotId: string;

  @IsString()
  @IsNotEmpty()
  clientName: string;

  @IsString()
  @IsNotEmpty()
  clientPhone: string; // Formato: +39...

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateBookingStatusDto {
  @IsEnum(BookingStatus)
  @IsNotEmpty()
  status: BookingStatus;
}

export class CheckBookingDto {
  @IsString()
  @IsNotEmpty()
  token: string; // Token pubblico a 8 caratteri
}