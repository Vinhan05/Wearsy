import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../models/user.entity';
import { UserProfileEntity } from '../models/user-profile.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(UserProfileEntity)
    private readonly userProfileRepository: Repository<UserProfileEntity>,
  ) {}

  async listUsers(query: { page?: string; limit?: string; status?: string; plan?: string; search?: string } = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const qb = this.userRepository.createQueryBuilder('user').select(['user.id', 'user.email', 'user.full_name', 'user.role', 'user.is_vip', 'user.is_active', 'user.two_factor_enabled', 'user.created_at']).orderBy('user.created_at', 'DESC');
    if (query.status === 'active') qb.andWhere('user.is_active = true');
    if (query.status === 'inactive') qb.andWhere('user.is_active = false');
    if (query.plan === 'premium') qb.andWhere('user.is_vip = true');
    if (query.plan === 'free') qb.andWhere('user.is_vip = false');
    if (query.search?.trim()) qb.andWhere('(LOWER(user.full_name) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search))', { search: `%${query.search.trim()}%` });
    const [users, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();
    return { users, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  async getAdminUser(id: string) {
    const user = await this.userRepository.findOne({ where: { id }, relations: ['profile'] });
    if (!user) throw new NotFoundException('Không tìm thấy tài khoản.');
    const { password_hash, ...safeUser } = user;
    return safeUser;
  }

  async changeRole(actorId: string, targetId: string, role: string) {
    const nextRole = String(role || '').trim().toUpperCase();
    if (!['USER', 'ADMIN', 'MODERATOR', 'SUPPORT'].includes(nextRole)) {
      throw new BadRequestException('Role không hợp lệ.');
    }
    if (actorId === targetId) {
      throw new ForbiddenException('Không thể tự thay đổi quyền của chính mình.');
    }

    const target = await this.userRepository.findOne({ where: { id: targetId } });
    if (!target) throw new NotFoundException('Không tìm thấy tài khoản.');
    if (target.role === 'ADMIN' && nextRole === 'USER') {
      const adminCount = await this.userRepository.count({ where: { role: 'ADMIN', is_active: true } });
      if (adminCount <= 1) throw new ForbiddenException('Không thể hạ quyền admin cuối cùng.');
    }

    target.role = nextRole;
    await this.userRepository.save(target);
    return { success: true, user: { id: target.id, email: target.email, role: target.role } };
  }

  async changeStatus(actorId: string, targetId: string, isActive: boolean) {
    if (actorId === targetId) throw new ForbiddenException('Không thể tự khóa tài khoản của chính mình.');
    const target = await this.userRepository.findOne({ where: { id: targetId } });
    if (!target) throw new NotFoundException('Không tìm thấy tài khoản.');
    if (target.role === 'ADMIN' && !isActive) {
      const adminCount = await this.userRepository.count({ where: { role: 'ADMIN', is_active: true } });
      if (adminCount <= 1) throw new ForbiddenException('Không thể khóa admin cuối cùng.');
    }
    target.is_active = Boolean(isActive);
    await this.userRepository.save(target);
    return { success: true, user: { id: target.id, email: target.email, is_active: target.is_active } };
  }

  async changeTwoFactor(actorId: string, targetId: string, enabled: boolean) {
    const target = await this.userRepository.findOne({ where: { id: targetId } });
    if (!target) throw new NotFoundException('Không tìm thấy tài khoản.');
    if (target.role === 'USER' && enabled) throw new BadRequestException('2FA quản trị chỉ áp dụng cho tài khoản có quyền quản trị.');
    target.two_factor_enabled = Boolean(enabled);
    await this.userRepository.save(target);
    return { success: true, user: { id: target.id, email: target.email, two_factor_enabled: target.two_factor_enabled } };
  }

  async upgradeVip(coupon: string, email?: string) {
    const cleanCoupon = (coupon || '').trim().toUpperCase();

    if (cleanCoupon !== 'WEARSY') {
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

  async getProfile(email?: string) {
    if (!email || !email.trim()) {
      throw new BadRequestException('Email người dùng là bắt buộc!');
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email: cleanEmail },
      relations: ['profile'],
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
      profile: user.profile || null,
    };
  }

  async updateProfile(
    email: string,
    data: { full_name?: string; avatar_url?: string },
  ) {
    if (!email || !email.trim()) {
      throw new BadRequestException('Email người dùng là bắt buộc!');
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email: cleanEmail },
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
    };
  }

  /**
   * Đồng bộ hồ sơ phong cách cá nhân (Style Persona) từ Client lên Cloud Database
   */
  async syncProfile(
    email: string,
    data: {
      preferred_styles?: string[];
      color_preferences?: Record<string, any>;
      budget_range?: Record<string, any>;
      body_measurements?: Record<string, any>;
      ai_learning_data?: Record<string, any>;
    },
  ) {
    if (!email || !email.trim()) {
      throw new BadRequestException('Email người dùng là bắt buộc!');
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email: cleanEmail },
      relations: ['profile'],
    });

    if (!user) {
      throw new BadRequestException('Không tìm thấy tài khoản người dùng!');
    }

    let profile = user.profile;
    if (!profile) {
      profile = this.userProfileRepository.create({
        user_id: user.id,
      });
    }

    if (data.preferred_styles) profile.preferred_styles = data.preferred_styles;
    if (data.color_preferences)
      profile.color_preferences = data.color_preferences;
    if (data.budget_range) profile.budget_range = data.budget_range;
    if (data.body_measurements)
      profile.body_measurements = data.body_measurements;
    if (data.ai_learning_data) profile.ai_learning_data = data.ai_learning_data;

    const savedProfile = await this.userProfileRepository.save(profile);
    return {
      success: true,
      message:
        'Hồ sơ phong cách cá nhân đã được đồng bộ lên Cloud Database thành công!',
      profile: savedProfile,
    };
  }
}
