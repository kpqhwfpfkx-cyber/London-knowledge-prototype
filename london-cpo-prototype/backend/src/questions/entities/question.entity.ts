import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('questions')
export class Question {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  question_text: string;

  @Column('text')
  option_a: string;

  @Column('text')
  option_b: string;

  @Column('text')
  option_c: string;

  @Column('text')
  option_d: string;

  @Column({ length: 1 })
  correct_option: string; // A, B, C, or D

  @Column('text')
  explanation: string;

  @Column({ length: 100 })
  category: string;

  @Column({ length: 100, nullable: true })
  area: string;

  @Column({ length: 10, nullable: true })
  zone: string;

  @Column({ default: 3 })
  difficulty: number; // 1-5

  @Column('text', { array: true, default: [] })
  tags: string[];

  @Column({ default: false })
  requires_verification: boolean;

  @Column('text', { nullable: true })
  verification_notes: string;

  @Column({ default: true })
  is_published: boolean;

  @Column({ type: 'uuid', nullable: true })
  created_by: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
