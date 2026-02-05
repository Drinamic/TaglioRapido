import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Slot } from '../slots/slot.entity';

// Stati possibili della prenotazione
export enum BookingStatus {
  PENDING = 'PENDING',       // In attesa conferma barbiere
  CONFIRMED = 'CONFIRMED',   // Confermata dal barbiere → trigger WhatsApp
  DECLINED = 'DECLINED',     // Rifiutata dal barbiere
}

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  slotId: string;

  // Nome del cliente (no login richiesto)
  @Column({ type: 'varchar', length: 100 })
  clientName: string;

  // Telefono del cliente (formato: +39...)
  @Column({ type: 'varchar', length: 20 })
  clientPhone: string;

  // Token pubblico per verificare stato prenotazione
  // Generato automaticamente, condiviso con cliente
  @Column({ type: 'varchar', length: 8, unique: true })
  token: string;

  // Stato della prenotazione
  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  // Timestamp conferma/rifiuto
  @Column({ type: 'timestamp', nullable: true })
  confirmedAt: Date;

  // Note opzionali del cliente
  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relazione uno-a-uno con Slot
  @OneToOne(() => Slot, (slot) => slot.booking, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'slotId' })
  slot: Slot;
}