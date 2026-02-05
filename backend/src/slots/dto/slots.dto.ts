import { IsNotEmpty, IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateSlotDto {
  @IsString()
  @IsNotEmpty()
  date: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  startTime: string; // HH:MM

  @IsString()
  @IsNotEmpty()
  endTime: string; // HH:MM

  @IsBoolean()
  @IsOptional()
  available?: boolean;
}

export class UpdateSlotDto {
  @IsBoolean()
  @IsOptional()
  available?: boolean;
}

export class GenerateSlotsDto {
  @IsString()
  @IsNotEmpty()
  date: string; // YYYY-MM-DD - genera slot per questa data
}