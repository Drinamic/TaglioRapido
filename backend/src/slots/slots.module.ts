import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SlotsController } from './slots.controller';
import { SlotsService } from './slots.service';
import { Slot } from './slot.entity';
import { Barber } from '../barber/barber.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Slot, Barber])],
  controllers: [SlotsController],
  providers: [SlotsService],
  exports: [SlotsService],
})
export class SlotsModule {}