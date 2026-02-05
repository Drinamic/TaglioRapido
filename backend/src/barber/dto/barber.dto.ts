import { IsNotEmpty, IsObject, IsOptional, IsArray, IsInt, Min } from 'class-validator';

export class UpdateBarberProfileDto {
  @IsObject()
  @IsOptional()
  weeklyHours?: Record<string, { open: string; close: string }>;

  @IsArray()
  @IsOptional()
  closedDates?: string[];

  @IsInt()
  @Min(15)
  @IsOptional()
  defaultSlotDuration?: number;
}