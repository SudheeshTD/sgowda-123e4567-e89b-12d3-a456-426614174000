import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
} from 'typeorm';
import { Organization } from './organization.entity';
import { User } from './user.entity';

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  category: string;

  @Column()
  status: string;

  @Column({ default: 0 })
  order: number;

  @ManyToOne(() => Organization, { eager: true })
  organization: Organization;

  @ManyToOne(() => User, { eager: true })
  owner: User;
}
