import { IsNotEmpty, IsString, IsOptional, IsEnum, IsUUID, IsInt, Min } from 'class-validator';
import { BookingStatus } from '../booking-status.enum';

export class CreateBookingDto {
  @IsUUID()
  @IsNotEmpty()
  slotId: string;

  @IsString()
  @IsNotEmpty()
  clientName: string;

  @IsString()
  @IsNotEmpty()
  clientPhone: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateBookingStatusDto {
  @IsEnum(BookingStatus)
  @IsNotEmpty()
  status: BookingStatus;

  @IsInt()
  @Min(15)
  @IsOptional()
  duration?: number;
}

export class CheckBookingDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}