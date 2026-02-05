import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Barber {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ type: 'json', default: '{}' })
  weeklyHours: Record<string, { open: string; close: string }>;

  @Column('simple-array', { default: '' })
  closedDates: string[];

  @Column({ type: 'int', default: 30 })
  defaultSlotDuration: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
