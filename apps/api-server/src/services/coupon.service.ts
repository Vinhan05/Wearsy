import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { UserEntity } from '../models/user.entity';
import { CouponEntity } from '../models/coupon.entity';
import { CouponRedemptionEntity } from '../models/coupon-redemption.entity';
import { CreateCouponDto, RedeemCouponDto, UpdateCouponDto } from '../dto/coupon.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(CouponEntity)
    private readonly couponRepository: Repository<CouponEntity>,
    @InjectRepository(CouponRedemptionEntity)
    private readonly redemptionRepository: Repository<CouponRedemptionEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly dataSource: DataSource,
  ) {}

  private normalizeCode(code: string): string {
    return code.trim().toUpperCase();
  }

  private hashCode(code: string): string {
    return createHash('sha256').update(this.normalizeCode(code)).digest('hex');
  }

  private generateCode(): string {
    return `WEARSY-${randomBytes(5).toString('hex').toUpperCase()}`;
  }

  private publicCoupon(coupon: CouponEntity) {
    const { code_hash, ...safeCoupon } = coupon;
    return safeCoupon;
  }

  async create(createdBy: string, dto: CreateCouponDto) {
    const code = this.normalizeCode(dto.code || this.generateCode());
    const codeHash = this.hashCode(code);
    const exists = await this.couponRepository.findOne({ where: { code_hash: codeHash } });
    if (exists) throw new BadRequestException('Mã coupon đã tồn tại.');
    if (dto.benefit_type === 'PERCENT' && dto.benefit_value > 100) {
      throw new BadRequestException('Coupon phần trăm không được vượt quá 100%.');
    }
    if (dto.expires_at && dto.starts_at && new Date(dto.expires_at) <= new Date(dto.starts_at)) {
      throw new BadRequestException('Ngày hết hạn phải sau ngày bắt đầu.');
    }

    const coupon = this.couponRepository.create({
      code_hash: codeHash,
      code_preview: `${code.slice(0, 4)}••••${code.slice(-4)}`,
      benefit_type: dto.benefit_type,
      benefit_value: dto.benefit_value,
      max_uses: dto.max_uses,
      per_user_limit: dto.per_user_limit || 1,
      starts_at: dto.starts_at ? new Date(dto.starts_at) : null,
      expires_at: dto.expires_at ? new Date(dto.expires_at) : null,
      is_active: true,
      created_by: createdBy,
    });
    await this.couponRepository.save(coupon);
    return { ...this.publicCoupon(coupon), code };
  }

  async list() {
    const coupons = await this.couponRepository.find({ order: { created_at: 'DESC' } });
    return coupons.map((coupon) => this.publicCoupon(coupon));
  }

  async update(id: string, dto: UpdateCouponDto) {
    const coupon = await this.couponRepository.findOne({ where: { id } });
    if (!coupon) throw new NotFoundException('Không tìm thấy coupon.');
    if (dto.max_uses !== undefined && dto.max_uses < coupon.used_count) {
      throw new BadRequestException('max_uses không được nhỏ hơn số lượt đã dùng.');
    }
    Object.assign(coupon, {
      ...dto,
      expires_at: dto.expires_at ? new Date(dto.expires_at) : coupon.expires_at,
    });
    return this.publicCoupon(await this.couponRepository.save(coupon));
  }

  async revoke(id: string) {
    const coupon = await this.couponRepository.findOne({ where: { id } });
    if (!coupon) throw new NotFoundException('Không tìm thấy coupon.');
    coupon.is_active = false;
    await this.couponRepository.save(coupon);
    return { success: true, coupon: this.publicCoupon(coupon) };
  }

  async redeem(userId: string, dto: RedeemCouponDto) {
    const code = this.normalizeCode(dto.code);
    const now = new Date();

    return this.dataSource.transaction(async (manager) => {
      const coupon = await manager.getRepository(CouponEntity).findOne({
        where: { code_hash: this.hashCode(code) },
        lock: { mode: 'pessimistic_write' },
      });
      if (!coupon || !coupon.is_active) throw new BadRequestException('Mã coupon không hợp lệ.');
      if (coupon.starts_at && coupon.starts_at > now) throw new BadRequestException('Coupon chưa bắt đầu hiệu lực.');
      if (coupon.expires_at && coupon.expires_at < now) throw new BadRequestException('Coupon đã hết hạn.');
      if (coupon.used_count >= coupon.max_uses) throw new BadRequestException('Coupon đã hết lượt sử dụng.');

      const previousUses = await manager.getRepository(CouponRedemptionEntity).count({ where: { coupon_id: coupon.id, user_id: userId } });
      if (previousUses >= coupon.per_user_limit) throw new BadRequestException('Bạn đã sử dụng coupon này.');

      const user = await manager.getRepository(UserEntity).findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException('Không tìm thấy tài khoản.');

      if (coupon.benefit_type === 'PREMIUM_DAYS') {
        const base = user.vip_expires_at && user.vip_expires_at > now ? user.vip_expires_at : now;
        user.is_vip = true;
        user.vip_expires_at = new Date(base.getTime() + Number(coupon.benefit_value) * 86400000);
        await manager.getRepository(UserEntity).save(user);
      }

      await manager.getRepository(CouponRedemptionEntity).save({ coupon_id: coupon.id, user_id: userId });
      coupon.used_count += 1;
      await manager.getRepository(CouponEntity).save(coupon);
      return { success: true, benefit_type: coupon.benefit_type, benefit_value: coupon.benefit_value, vip_expires_at: user.vip_expires_at };
    });
  }
}
