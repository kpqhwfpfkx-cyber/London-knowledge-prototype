import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('venues')
export class Venue {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ length: 100 })
  category: string;

  @Column({ length: 100 })
  area: string;

  @Column({ length: 10, nullable: true })
  zone: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location: string; // PostGIS POINT

  @Column('text', { nullable: true })
  address: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('text', { nullable: true })
  history_snippet: string;

  @Column('text', { nullable: true })
  approach_notes: string; // CP-specific notes

  @Column({ nullable: true })
  image_url: string;

  @Column({ default: true })
  is_published: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
