import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password_hash: string;

  @Column()
  full_name: string;

  @Column({ type: 'date' })
  date_of_birth: Date;

  @Column({ nullable: true })
  phone: string;

  @Column({ default: 'CANDIDATE' })
  role: string; // CANDIDATE, ADMIN, SUPER_ADMIN

  @Column({ default: 'FREE' })
  subscription_tier: string; // FREE, INITIAL, CERTIFIED

  @Column({ default: false })
  two_fa_enabled: boolean;

  @Column({ nullable: true })
  two_fa_secret: string;

  @Column({ default: false })
  email_verified: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  last_login_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at: Date;
}
