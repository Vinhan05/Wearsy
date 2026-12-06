import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('coupons')
export class CouponEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64 })
  code_hash: string;

  @Column({ type: 'varchar', length: 12 })
  code_preview: string;

  @Column({ type: 'varchar', length: 20 })
  benefit_type: 'PREMIUM_DAYS' | 'PERCENT' | 'FIXED';

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  benefit_value: number;

  @Column({ type: 'integer', default: 1 })
  max_uses: number;

  @Column({ type: 'integer', default: 1 })
  used_count: number;

  @Column({ type: 'integer', default: 1 })
  per_user_limit: number;

  @Column({ type: 'timestamptz', nullable: true })
  starts_at: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  expires_at: Date | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'uuid' })
  created_by: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
