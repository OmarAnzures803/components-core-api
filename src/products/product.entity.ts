import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

@Entity('products') // 👈 nombre de la tabla en MySQL
export class Product {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 100 })
  brand: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

@Column({
  type: 'decimal',
  precision: 10,
  scale: 2,
  transformer: {
    // Lo que se guarda en la BD
    to: (value: number): number => value,
    // Lo que viene de la BD (string) → number
    from: (value: string): number => parseFloat(value),
  },
})
price: number;


  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({
    name: 'category_id',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  categoryId?: number | null;

  @Column({
    name: 'image_url',
    type: 'varchar',      // 👈 MUY IMPORTANTE
    length: 500,
    nullable: true,
  })
  imageUrl: string | null;

  @Column({
    name: 'created_at',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({
    name: 'updated_at',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
