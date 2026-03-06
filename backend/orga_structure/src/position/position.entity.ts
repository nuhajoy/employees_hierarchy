import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';

@Entity()
export class Position {
  @PrimaryGeneratedColumn('uuid')    // CHAR(36) in MySQL
  id!: string;

  @Column({ length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @ManyToOne(() => Position, p => p.children, { nullable: true, onDelete: 'SET NULL' })
  parent?: Position | null;

  @OneToMany(() => Position, p => p.parent)
  children!: Position[];
}