import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Exam } from './exam.entity';

@Entity('exam_attempts')
export class ExamAttempt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'uuid' })
  exam_id: string;

  @ManyToOne(() => Exam)
  @JoinColumn({ name: 'exam_id' })
  exam: Exam;

  @Column({ default: 'IN_PROGRESS' })
  status: string; // IN_PROGRESS, COMPLETED, TERMINATED

  @Column({ nullable: true })
  score: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  percentage: number;

  @Column({ nullable: true })
  passed: boolean;

  @Column('jsonb')
  questions_data: any; // Array of questions with user answers

  @CreateDateColumn()
  time_started: Date;

  @Column({ type: 'timestamp', nullable: true })
  time_completed: Date;

  @Column({ nullable: true })
  time_taken_seconds: number;

  @Column({ default: 0 })
  background_count: number; // Anti-cheat: app backgrounding count

  @Column({ nullable: true })
  terminated_reason: string;

  @Column({ type: 'inet', nullable: true })
  ip_address: string;

  @Column('text', { nullable: true })
  user_agent: string;

  @CreateDateColumn()
  created_at: Date;
}
