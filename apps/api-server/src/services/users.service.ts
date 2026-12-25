import { Injectable, BadRequestException } from '@nestjs/common';
import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserEntity } from '../models/user.entity';
import { UserProfileEntity } from '../models/user-profile.entity';
import { WardrobeItemEntity } from '../models/wardrobe-item.entity';
import { OutfitEntity } from '../models/outfit.entity';
import { OutfitItemEntity } from '../models/outfit-item.entity';
import { ShoppingCheckLogEntity } from '../models/shopping-check-log.entity';
import { CloudinaryService } from './cloudinary.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(WardrobeItemEntity)
    private readonly wardrobeRepository: Repository<WardrobeItemEntity>,
    @InjectRepository(OutfitEntity)
    private readonly outfitRepository: Repository<OutfitEntity>,
    @InjectRepository(ShoppingCheckLogEntity)
    private readonly shoppingLogRepository: Repository<ShoppingCheckLogEntity>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async upgradeVip(coupon: string, email?: string) {
    const cleanCoupon = (coupon || '').trim().toUpperCase();
    const configuredCoupon = this.configService
      .get<string>('VIP_UPGRADE_COUPON')
      ?.trim()
      .toUpperCase();

    if (!configuredCoupon) {
      throw new ServiceUnavailableException(
        'VIP coupon redemption is not configured.',
      );
    }
    if (cleanCoupon !== configuredCoupon) {
      throw new BadRequestException('Mã Coupon không hợp lệ!');
    }

    const cleanEmail = email?.trim().toLowerCase();
    let user: UserEntity | null = null;

    if (cleanEmail) {
      user = await this.userRepository.findOne({
        where: { email: cleanEmail },
      });
    }

    const now = new Date();
    let baseTime = now;

    if (user && user.vip_expires_at) {
      const currentExpiry = new Date(user.vip_expires_at);
      if (currentExpiry > now) {
        baseTime = currentExpiry;
      }
    }

    // Cộng thêm 1 năm (365 ngày) VIP
    const vipExpiresAt = new Date(
      baseTime.getTime() + 365 * 24 * 60 * 60 * 1000,
    );

    if (!user && cleanEmail) {
      user = this.userRepository.create({
        email: cleanEmail,
        full_name: cleanEmail.split('@')[0],
        password_hash: 'SSO_AUTO_ACCOUNT',
        role: 'USER',
        is_vip: true,
        vip_expires_at: vipExpiresAt,
        is_active: true,
      });
      await this.userRepository.save(user);
    } else if (user) {
      user.is_vip = true;
      user.vip_expires_at = vipExpiresAt;
      await this.userRepository.save(user);
    }

    return {
      success: true,
      message:
        'Chúc mừng! Bạn đã nâng cấp thành công gói WEARSY PREMIUM Fashionista 1 năm.',
      is_vip: true,
      vip_expires_at: vipExpiresAt.toISOString(),
      days_added: 365,
      user: user
        ? {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            avatar_url: user.avatar_url,
            is_vip: user.is_vip,
            vip_expires_at: user.vip_expires_at,
          }
        : null,
    };
  }

  async getProfile(userId: string) {
    if (!userId) {
      throw new BadRequestException('Không xác định được chủ tài khoản.');
    }
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!user) {
      throw new BadRequestException('Không tìm thấy tài khoản người dùng!');
    }
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      role: user.role,
      is_vip: user.is_vip,
      vip_expires_at: user.vip_expires_at,
      analyticsConsent: user.analyticsConsent,
      consentAcceptedAt: user.consentAcceptedAt,
      consentVersion: user.consentVersion,
    };
  }

  async updateProfile(
    userId: string,
    data: { full_name?: string; avatar_url?: string },
  ) {
    if (!userId) {
      throw new BadRequestException('Không xác định được chủ tài khoản.');
    }
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!user) {
      throw new BadRequestException('Không tìm thấy tài khoản người dùng!');
    }
    if (data.full_name) user.full_name = data.full_name.trim();
    if (data.avatar_url !== undefined) user.avatar_url = data.avatar_url;
    await this.userRepository.save(user);

    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      role: user.role,
      is_vip: user.is_vip,
      vip_expires_at: user.vip_expires_at,
      analyticsConsent: user.analyticsConsent,
      consentAcceptedAt: user.consentAcceptedAt,
      consentVersion: user.consentVersion,
    };
  }

  async deleteAccount(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('Không tìm thấy tài khoản người dùng!');
    }

    const wardrobeItems = await this.wardrobeRepository.find({
      where: { user_id: userId },
    });
    const outfits = await this.outfitRepository.find({
      where: { user_id: userId },
    });
    const outfitIds = outfits.map((outfit) => outfit.id);
    const wardrobeIds = wardrobeItems.map((item) => item.id);

    await this.userRepository.manager.transaction(async (manager) => {
      if (outfitIds.length > 0) {
        await manager.delete(OutfitItemEntity, { outfit_id: In(outfitIds) });
      }
      if (wardrobeIds.length > 0) {
        await manager.delete(OutfitItemEntity, { item_id: In(wardrobeIds) });
      }
      await manager.delete(OutfitEntity, { user_id: userId });
      await manager.delete(WardrobeItemEntity, { user_id: userId });
      await manager.delete(ShoppingCheckLogEntity, { user_id: userId });
      await manager.delete(UserProfileEntity, { user_id: userId });
      await manager.delete(UserEntity, { id: userId });
    });

    await Promise.all(
      wardrobeItems.map(async (item) => {
        await this.cloudinaryService.deleteImageByUrl(item.image_url);
        if (item.bg_removed_url) {
          await this.cloudinaryService.deleteImageByUrl(item.bg_removed_url);
        }
      }),
    );

    return {
      success: true,
      message: 'Tài khoản và dữ liệu liên quan đã được xóa vĩnh viễn.',
    };
  }

  async updateConsent(
    userId: string,
    analyticsConsent?: boolean,
    consentVersion?: string,
  ) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('Không tìm thấy tài khoản người dùng!');
    }

    if (analyticsConsent !== undefined) {
      user.analyticsConsent = analyticsConsent;
    }
    if (consentVersion?.trim()) {
      user.consentVersion = consentVersion.trim();
      user.consentAcceptedAt = new Date();
    }

    await this.userRepository.save(user);

    return {
      success: true,
      consentAcceptedAt: user.consentAcceptedAt,
      consentVersion: user.consentVersion,
      analyticsConsent: user.analyticsConsent,
    };
  }
}
