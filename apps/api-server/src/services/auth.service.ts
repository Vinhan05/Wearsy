import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import axios from 'axios';
import {
  createHash,
  createHmac,
  randomInt,
  timingSafeEqual,
} from 'node:crypto';
import {
  PendingEmailOtpEntity,
  RevokedAccessTokenEntity,
  UserEntity,
} from '../models';
import { MailService } from './mail.service';

interface VerifiedSsoIdentity {
  email: string;
  fullName?: string;
  avatarUrl?: string;
}

interface GoogleTokenInfo {
  aud: string;
  iss: string;
  sub: string;
  email: string;
  email_verified: string;
  name?: string;
  picture?: string;
}

interface FacebookDebugToken {
  data: {
    app_id?: string;
    is_valid?: boolean;
    user_id?: string;
  };
}

interface FacebookProfile {
  id: string;
  email?: string;
  name?: string;
}

@Injectable()
export class AuthService {
  private readonly OTP_MAX_ATTEMPTS = 5;
  private readonly BCRYPT_ROUNDS = 12;

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(PendingEmailOtpEntity)
    private readonly pendingOtpRepository: Repository<PendingEmailOtpEntity>,
    @InjectRepository(RevokedAccessTokenEntity)
    private readonly revokedTokenRepository: Repository<RevokedAccessTokenEntity>,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // ─── Password Hashing ────────────────────────────────────────────────────────

  async hashPassword(plaintext: string): Promise<string> {
    return bcrypt.hash(plaintext, this.BCRYPT_ROUNDS);
  }

  async comparePassword(plaintext: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plaintext, hash);
  }

  // ─── Register ────────────────────────────────────────────────────────────────

  async register(body: {
    email: string;
    password: string;
    full_name: string;
    emailVerificationToken: string;
    consentAccepted: boolean;
    analyticsConsent?: boolean;
    consentVersion?: string;
  }): Promise<{ token: string; user: Partial<UserEntity> }> {
    if (body.consentAccepted !== true) {
      throw new BadRequestException(
        'Vui lòng xác nhận đồng ý xử lý dữ liệu cá nhân.',
      );
    }
    const cleanEmail = body.email.trim().toLowerCase();
    await this.verifyEmailVerificationToken(
      body.emailVerificationToken,
      cleanEmail,
    );

    const existing = await this.userRepository.findOne({
      where: { email: cleanEmail },
    });
    if (existing) {
      // Thông báo chung để tránh User Enumeration
      throw new BadRequestException(
        'Email hoặc thông tin đăng ký không hợp lệ.',
      );
    }

    const passwordHash = await this.hashPassword(body.password);

    const user = this.userRepository.create({
      email: cleanEmail,
      password_hash: passwordHash,
      full_name: body.full_name,
      role: 'USER',
      is_vip: false,
      is_active: true,
      consentAcceptedAt: new Date(),
      consentVersion: body.consentVersion?.trim() || 'wearsy-privacy-v1',
      analyticsConsent: body.analyticsConsent === true,
    });
    const savedUser = await this.userRepository.save(user);

    const token = this.generateToken(savedUser);
    return {
      token,
      user: {
        id: savedUser.id,
        email: savedUser.email,
        full_name: savedUser.full_name,
        role: savedUser.role,
        is_vip: savedUser.is_vip,
      },
    };
  }

  // ─── Login ───────────────────────────────────────────────────────────────────

  async login(body: { email: string; password: string }): Promise<{
    token: string;
    expires_in: number;
    user: Partial<UserEntity>;
  }> {
    const cleanEmail = body.email.trim().toLowerCase();

    const user = await this.userRepository.findOne({
      where: { email: cleanEmail },
    });

    // Luôn trả về thông báo chung để tránh User Enumeration Attack
    if (!user || !user.is_active) {
      throw new UnauthorizedException(
        'Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
      );
    }

    const isPasswordValid = await this.comparePassword(
      body.password,
      user.password_hash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
      );
    }

    const token = this.generateToken(user);
    return {
      token,
      expires_in: 86400, // 24 giờ
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        is_vip: user.is_vip,
        vip_expires_at: user.vip_expires_at,
      },
    };
  }

  // ─── SSO Login (Google / Facebook) ──────────────────────────────────────────

  async ssoLogin(
    body: {
      email?: string;
      id_token?: string;
      access_token?: string;
      full_name?: string;
      avatar_url?: string;
      consentAccepted?: boolean;
      analyticsConsent?: boolean;
      consentVersion?: string;
    },
    provider: 'google' | 'facebook',
  ): Promise<{
    token: string;
    expires_in: number;
    user: Partial<UserEntity>;
  }> {
    if (body.consentAccepted !== true) {
      throw new BadRequestException(
        'Vui lòng xác nhận đồng ý xử lý dữ liệu cá nhân.',
      );
    }
    const identity =
      provider === 'google'
        ? await this.verifyGoogleIdentity(body.id_token)
        : await this.verifyFacebookIdentity(body.access_token);
    const cleanEmail = identity.email.trim().toLowerCase();
    let user = await this.userRepository.findOne({
      where: { email: cleanEmail },
    });

    if (!user) {
      user = this.userRepository.create({
        email: cleanEmail,
        password_hash: 'SSO_AUTH_ACCOUNT',
        full_name:
          identity.fullName && identity.fullName.trim().length > 0
            ? identity.fullName.trim()
            : cleanEmail.split('@')[0],
        avatar_url: identity.avatarUrl || null,
        role: 'USER',
        is_vip: false,
        is_active: true,
        consentAcceptedAt: new Date(),
        consentVersion: body.consentVersion?.trim() || 'wearsy-privacy-v1',
        analyticsConsent: body.analyticsConsent === true,
      });
      await this.userRepository.save(user);
    } else {
      if (!user.is_active) {
        throw new UnauthorizedException(
          'Email hoặc thông tin đăng nhập không hợp lệ.',
        );
      }
      let changed = false;
      const isDefaultOrEmailName = (name?: string) => {
        if (!name || name.trim().length === 0) return true;
        const n = name.trim().toLowerCase();
        const prefix = cleanEmail.split('@')[0].toLowerCase();
        return (
          n === prefix ||
          n === 'a con dog' ||
          n === 'nguyễn văn demo' ||
          n.includes('@')
        );
      };

      if (identity.fullName && !isDefaultOrEmailName(identity.fullName)) {
        if (user.full_name !== identity.fullName.trim()) {
          user.full_name = identity.fullName.trim();
          changed = true;
        }
      } else if (!user.full_name || user.full_name.trim().length === 0) {
        if (identity.fullName && identity.fullName.trim().length > 0) {
          user.full_name = identity.fullName.trim();
          changed = true;
        }
      }
      if (identity.avatarUrl && !user.avatar_url) {
        user.avatar_url = identity.avatarUrl;
        changed = true;
      }
      if (!user.consentAcceptedAt) {
        user.consentAcceptedAt = new Date();
        changed = true;
      }
      user.consentVersion =
        body.consentVersion?.trim() ||
        user.consentVersion ||
        'wearsy-privacy-v1';
      user.analyticsConsent =
        body.analyticsConsent === true ? true : user.analyticsConsent || false;
      changed = true;
      if (changed) {
        await this.userRepository.save(user);
      }
    }

    const token = this.generateToken(user);
    return {
      token,
      expires_in: 86400,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        role: user.role,
        is_vip: user.is_vip,
        vip_expires_at: user.vip_expires_at,
      },
    };
  }

  private async verifyGoogleIdentity(
    idToken?: string,
  ): Promise<VerifiedSsoIdentity> {
    if (!idToken) {
      throw new UnauthorizedException('Google ID token is required.');
    }

    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    if (!clientId) {
      throw new ServiceUnavailableException(
        'Google sign-in is not configured.',
      );
    }

    let data: GoogleTokenInfo;
    try {
      const response = await axios.get<GoogleTokenInfo>(
        'https://oauth2.googleapis.com/tokeninfo',
        { params: { id_token: idToken }, timeout: 5000 },
      );
      data = response.data;
    } catch (error) {
      this.throwProviderVerificationError(error, 'Google');
    }

    if (
      data.aud !== clientId ||
      !['accounts.google.com', 'https://accounts.google.com'].includes(
        data.iss,
      ) ||
      data.email_verified !== 'true' ||
      !data.sub ||
      !data.email
    ) {
      throw new UnauthorizedException('Google ID token is invalid.');
    }

    return {
      email: data.email,
      fullName: data.name,
      avatarUrl: data.picture,
    };
  }

  private async verifyFacebookIdentity(
    accessToken?: string,
  ): Promise<VerifiedSsoIdentity> {
    if (!accessToken) {
      throw new UnauthorizedException('Facebook access token is required.');
    }

    const appId = this.configService.get<string>('FACEBOOK_APP_ID');
    const appSecret = this.configService.get<string>('FACEBOOK_APP_SECRET');
    if (!appId || !appSecret) {
      throw new ServiceUnavailableException(
        'Facebook sign-in is not configured.',
      );
    }

    let debugToken: FacebookDebugToken;
    try {
      const response = await axios.get<FacebookDebugToken>(
        'https://graph.facebook.com/debug_token',
        {
          params: {
            input_token: accessToken,
            access_token: `${appId}|${appSecret}`,
          },
          timeout: 5000,
        },
      );
      debugToken = response.data;
    } catch (error) {
      this.throwProviderVerificationError(error, 'Facebook');
    }

    if (
      !debugToken.data?.is_valid ||
      debugToken.data.app_id !== appId ||
      !debugToken.data.user_id
    ) {
      throw new UnauthorizedException('Facebook access token is invalid.');
    }

    let profile: FacebookProfile;
    try {
      const response = await axios.get<FacebookProfile>(
        'https://graph.facebook.com/me',
        {
          params: {
            fields: 'id,name,email',
            access_token: accessToken,
          },
          timeout: 5000,
        },
      );
      profile = response.data;
    } catch (error) {
      this.throwProviderVerificationError(error, 'Facebook');
    }

    if (
      profile.id !== debugToken.data.user_id ||
      !profile.email ||
      !profile.email.includes('@')
    ) {
      throw new UnauthorizedException(
        'Facebook account must provide a valid email address.',
      );
    }

    return { email: profile.email, fullName: profile.name };
  }

  private throwProviderVerificationError(
    error: unknown,
    provider: string,
  ): never {
    if (axios.isAxiosError(error) && error.response?.status < 500) {
      throw new UnauthorizedException(`${provider} token is invalid.`);
    }
    throw new ServiceUnavailableException(
      `${provider} identity verification is unavailable.`,
    );
  }

  // ─── JWT ─────────────────────────────────────────────────────────────────────

  private generateToken(user: UserEntity): string {
    return this.jwtService.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: '24h' },
    );
  }

  /** Checks the persistent revocation list using a digest, never storing raw JWTs. */
  async isTokenRevoked(token: string): Promise<boolean> {
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const revoked = await this.revokedTokenRepository.findOne({
      where: { tokenHash, expiresAt: MoreThan(new Date()) },
    });
    return revoked !== null && revoked !== undefined;
  }

  /** Revokes an access token until its signed expiration time. */
  async revokeToken(token: string): Promise<void> {
    const payload = this.jwtService.decode(token);
    if (
      !payload ||
      typeof payload === 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp * 1000 <= Date.now()
    ) {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
    }

    const tokenHash = createHash('sha256').update(token).digest('hex');
    await this.revokedTokenRepository.upsert(
      { tokenHash, expiresAt: new Date(payload.exp * 1000) },
      ['tokenHash'],
    );
    await this.revokedTokenRepository.delete({
      expiresAt: LessThanOrEqual(new Date()),
    });
  }

  // ─── OTP ─────────────────────────────────────────────────────────────────────

  async sendOtp(
    email: string,
    fullName?: string,
  ): Promise<{ success: boolean; message: string }> {
    if (!email || !email.includes('@')) {
      throw new BadRequestException('Email không hợp lệ.');
    }

    const cleanEmail = email.trim().toLowerCase();
    const otp = randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 phút
    const codeHash = this.hashOtp(cleanEmail, otp);

    await this.pendingOtpRepository.delete({
      expiresAt: LessThanOrEqual(new Date()),
    });
    await this.pendingOtpRepository.upsert(
      {
        email: cleanEmail,
        codeHash,
        expiresAt,
        failedAttempts: 0,
      },
      ['email'],
    );

    let result: Awaited<ReturnType<MailService['sendOtpEmail']>>;
    try {
      result = await this.mailService.sendOtpEmail(cleanEmail, otp, fullName);
    } catch (error) {
      await this.pendingOtpRepository.delete({ email: cleanEmail, codeHash });
      throw error;
    }
    if (!result.success) {
      await this.pendingOtpRepository.delete({ email: cleanEmail, codeHash });
      throw new BadRequestException(
        result.message || 'Không thể gửi mã OTP tới email.',
      );
    }

    return {
      success: true,
      message: `Đã gửi mã xác thực tới ${cleanEmail}. Vui lòng kiểm tra hộp thư.`,
    };
  }

  async verifyOtp(
    email: string,
    otp: string,
  ): Promise<{
    success: boolean;
    message: string;
    verificationToken: string;
  }> {
    if (!email || !otp) {
      throw new BadRequestException('Email và mã OTP là bắt buộc.');
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.toString().trim();
    const pending = await this.pendingOtpRepository.findOne({
      where: { email: cleanEmail },
    });

    if (!pending) {
      throw new BadRequestException(
        'Không tìm thấy yêu cầu xác thực OTP cho email này.',
      );
    }

    // Kiểm tra hết hạn
    if (new Date() > pending.expiresAt) {
      await this.pendingOtpRepository.delete({
        email: cleanEmail,
        codeHash: pending.codeHash,
      });
      throw new BadRequestException(
        'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.',
      );
    }

    // Kiểm tra số lần nhập sai (chống brute-force OTP)
    if (pending.failedAttempts >= this.OTP_MAX_ATTEMPTS) {
      await this.pendingOtpRepository.delete({
        email: cleanEmail,
        codeHash: pending.codeHash,
      });
      throw new BadRequestException(
        `Bạn đã nhập sai OTP ${this.OTP_MAX_ATTEMPTS} lần. Mã đã bị hủy, vui lòng yêu cầu gửi lại.`,
      );
    }

    const storedHash = Buffer.from(pending.codeHash, 'hex');
    const submittedHash = Buffer.from(
      this.hashOtp(cleanEmail, cleanOtp),
      'hex',
    );
    const isOtpValid =
      storedHash.length === submittedHash.length &&
      timingSafeEqual(storedHash, submittedHash);

    if (!isOtpValid) {
      const failedAttempts = await this.recordOtpFailure(
        cleanEmail,
        pending.codeHash,
      );
      const remaining = this.OTP_MAX_ATTEMPTS - failedAttempts;
      throw new BadRequestException(
        remaining > 0
          ? `Mã OTP không chính xác. Còn ${remaining} lần thử.`
          : `Mã OTP không chính xác. Đã hết lần thử — mã bị hủy.`,
      );
    }

    const consumed = await this.pendingOtpRepository.delete({
      email: cleanEmail,
      codeHash: pending.codeHash,
      expiresAt: MoreThan(new Date()),
      failedAttempts: LessThan(this.OTP_MAX_ATTEMPTS),
    });
    if (consumed.affected !== 1) {
      throw new BadRequestException(
        'Mã OTP không còn hợp lệ. Vui lòng yêu cầu mã mới.',
      );
    }

    return {
      success: true,
      message: 'Xác thực OTP thành công!',
      verificationToken: this.jwtService.sign(
        { sub: cleanEmail, purpose: 'email_verification' },
        { expiresIn: '10m' },
      ),
    };
  }

  private hashOtp(email: string, otp: string): string {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new ServiceUnavailableException(
        'OTP verification is not configured.',
      );
    }
    return createHmac('sha256', secret).update(`${email}:${otp}`).digest('hex');
  }

  private async recordOtpFailure(
    email: string,
    codeHash: string,
  ): Promise<number> {
    for (let attempt = 0; attempt < this.OTP_MAX_ATTEMPTS; attempt++) {
      const pending = await this.pendingOtpRepository.findOne({
        where: { email },
      });
      if (!pending || pending.codeHash !== codeHash) {
        throw new BadRequestException(
          'Mã OTP không còn hợp lệ. Vui lòng yêu cầu mã mới.',
        );
      }
      if (pending.expiresAt <= new Date()) {
        await this.pendingOtpRepository.delete({ email, codeHash });
        throw new BadRequestException(
          'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.',
        );
      }
      if (pending.failedAttempts >= this.OTP_MAX_ATTEMPTS) {
        await this.pendingOtpRepository.delete({ email, codeHash });
        throw new BadRequestException(
          `Bạn đã nhập sai OTP ${this.OTP_MAX_ATTEMPTS} lần. Mã đã bị hủy, vui lòng yêu cầu mã mới.`,
        );
      }

      const updated = await this.pendingOtpRepository.update(
        { email, codeHash, failedAttempts: pending.failedAttempts },
        { failedAttempts: pending.failedAttempts + 1 },
      );
      if (updated.affected === 1) {
        const nextAttempts = pending.failedAttempts + 1;
        if (nextAttempts >= this.OTP_MAX_ATTEMPTS) {
          await this.pendingOtpRepository.delete({ email, codeHash });
        }
        return nextAttempts;
      }
    }

    throw new ServiceUnavailableException(
      'Could not safely update OTP verification attempts.',
    );
  }

  private async verifyEmailVerificationToken(
    token: string,
    email: string,
  ): Promise<void> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        purpose: string;
      }>(token);

      if (payload.purpose !== 'email_verification' || payload.sub !== email) {
        throw new UnauthorizedException(
          'Cần xác minh email trước khi đăng ký.',
        );
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException(
        'Mã xác minh email không hợp lệ hoặc đã hết hạn.',
      );
    }
  }

  // ─── Change Password (invalidate old sessions) ────────────────────────────────

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
    currentToken: string,
  ): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('Không tìm thấy tài khoản.');

    const isValid = await this.comparePassword(oldPassword, user.password_hash);
    if (!isValid) {
      throw new BadRequestException(
        'Mật khẩu hiện tại không chính xác. Vui lòng kiểm tra lại.',
      );
    }

    const passwordHash = await this.hashPassword(newPassword);
    // Revoke first so a storage failure cannot leave a changed password with an active session.
    await this.revokeToken(currentToken);
    user.password_hash = passwordHash;
    await this.userRepository.save(user);
  }
}
