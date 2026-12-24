import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { RoutesModule } from '../src/routes/routes.module';
import { MailService } from '../src/services/mail.service';
import { ConfigModule } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  UserEntity,
  UserProfileEntity,
  CategoryEntity,
  WardrobeItemEntity,
  OutfitEntity,
  OutfitItemEntity,
  ShoppingCheckLogEntity,
  PendingEmailOtpEntity,
  RevokedAccessTokenEntity,
} from '../src/models';

import { HealthController } from '../src/controllers/health.controller';

describe('Auth Integration Tests (e2e)', () => {
  let app: INestApplication;
  const originalJwtSecret = process.env.JWT_SECRET;

  const mockMailService = {
    sendOtpEmail: jest.fn().mockResolvedValue({
      success: true,
      messageId: 'mock-msg-id-12345',
    }),
  };

  const mockRepo = {
    findOne: jest.fn(),
    find: jest.fn().mockResolvedValue([]),
    create: jest.fn((dto) => dto),
    save: jest.fn(async (dto) => ({ id: 'mock-id', ...dto })),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
  };
  const pendingOtpRows = new Map<string, Record<string, any>>();
  const pendingOtpRepository = {
    upsert: jest.fn(async (row: Record<string, any>) => {
      pendingOtpRows.set(row.email, { ...row });
      return { identifiers: [] };
    }),
    findOne: jest.fn(async ({ where }: { where: { email: string } }) => {
      return pendingOtpRows.get(where.email) ?? null;
    }),
    delete: jest.fn(async (criteria: { email?: string; codeHash?: string }) => {
      if (!criteria.email) return { affected: 0 };
      const pending = pendingOtpRows.get(criteria.email);
      if (
        !pending ||
        (criteria.codeHash && pending.codeHash !== criteria.codeHash)
      ) {
        return { affected: 0 };
      }
      pendingOtpRows.delete(criteria.email);
      return { affected: 1 };
    }),
    update: jest.fn(
      async (
        criteria: { email: string; codeHash: string; failedAttempts: number },
        changes: { failedAttempts: number },
      ) => {
        const pending = pendingOtpRows.get(criteria.email);
        if (
          !pending ||
          pending.codeHash !== criteria.codeHash ||
          pending.failedAttempts !== criteria.failedAttempts
        ) {
          return { affected: 0 };
        }
        Object.assign(pending, changes);
        return { affected: 1 };
      },
    ),
  };
  const revokedTokenRows = new Map<string, Record<string, any>>();
  const revokedTokenRepository = {
    upsert: jest.fn(async (row: Record<string, any>) => {
      revokedTokenRows.set(row.tokenHash, { ...row });
      return { identifiers: [] };
    }),
    findOne: jest.fn(async ({ where }: { where: { tokenHash: string } }) => {
      return revokedTokenRows.get(where.tokenHash) ?? null;
    }),
    delete: jest.fn().mockResolvedValue({ affected: 0 }),
  };

  beforeAll(async () => {
    process.env.JWT_SECRET =
      'wearsy-e2e-only-test-secret-with-at-least-32-characters';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), RoutesModule],
      controllers: [HealthController],
    })
      .overrideProvider(MailService)
      .useValue(mockMailService)
      .overrideProvider(DataSource)
      .useValue({
        getRepository: () => mockRepo,
        options: { type: 'postgres' },
      })
      .overrideProvider(getRepositoryToken(UserEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(UserProfileEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(CategoryEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(WardrobeItemEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(OutfitEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(OutfitItemEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(ShoppingCheckLogEntity))
      .useValue(mockRepo)
      .overrideProvider(getRepositoryToken(PendingEmailOtpEntity))
      .useValue(pendingOtpRepository)
      .overrideProvider(getRepositoryToken(RevokedAccessTokenEntity))
      .useValue(revokedTokenRepository)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  beforeEach(() => {
    pendingOtpRows.clear();
    revokedTokenRows.clear();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  describe('/auth/send-otp (POST)', () => {
    it('1. Trả về 200 và gửi OTP thành công với email hợp lệ', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/send-otp')
        .send({
          email: 'test.user@wearsy.app',
          fullName: 'Test User',
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.message).toContain('test.user@wearsy.app');
      expect(mockMailService.sendOtpEmail).toHaveBeenCalled();
    });

    it('2. Trả về 400 khi email không đúng định dạng', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/send-otp')
        .send({
          email: 'invalid-email-format',
        })
        .expect(400);

      const msg = Array.isArray(response.body.message)
        ? response.body.message.join(' ')
        : response.body.message;
      expect(msg).toContain('Email');
    });
  });

  describe('/auth/verify-otp (POST)', () => {
    it('1. Trả về 400 khi OTP không chính xác', async () => {
      // Đầu tiên gọi send-otp để có email trong pendingOtps
      await request(app.getHttpServer())
        .post('/auth/send-otp')
        .send({ email: 'verify.test@wearsy.app' })
        .expect(200);

      const response = await request(app.getHttpServer())
        .post('/auth/verify-otp')
        .send({
          email: 'verify.test@wearsy.app',
          otp: '000000',
        })
        .expect(400);

      expect(response.body.message).toContain('Mã OTP không chính xác');
    });

    it('2. Trả về 400 khi email chưa từng yêu cầu gửi OTP', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/verify-otp')
        .send({
          email: 'unknown@wearsy.app',
          otp: '123456',
        })
        .expect(400);

      expect(response.body.message).toContain(
        'Không tìm thấy yêu cầu xác thực OTP',
      );
    });

    it('requires a verified-email token to register and rejects mismatched tokens', async () => {
      const email = 'verified.registration@wearsy.app';
      await request(app.getHttpServer())
        .post('/auth/send-otp')
        .send({ email })
        .expect(200);

      const otp = mockMailService.sendOtpEmail.mock.calls[
        mockMailService.sendOtpEmail.mock.calls.length - 1
      ][1] as string;
      const verificationResponse = await request(app.getHttpServer())
        .post('/auth/verify-otp')
        .send({ email, otp })
        .expect(200);
      const verificationToken = verificationResponse.body
        .verificationToken as string;

      const registration = {
        email,
        password: 'valid-password-123',
        full_name: 'Verified User',
        consentAccepted: true,
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registration)
        .expect(400);

      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          ...registration,
          emailVerificationToken: app
            .get(JwtService)
            .sign({ sub: 'another@wearsy.app', purpose: 'email_verification' }),
        })
        .expect(401);

      const registered = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ ...registration, emailVerificationToken: verificationToken })
        .expect(201);

      expect(registered.body.user.email).toBe(email);
    });
  });

  describe('/health (GET)', () => {
    it('1. Trả về status 200 và payload trạng thái dịch vụ (CI/CD Health Check)', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('service', 'wearsy-backend');
      expect(response.body).toHaveProperty('version', '1.0.0');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('timestamp');
    });

    describe('Protected account and wardrobe endpoints', () => {
      it('rejects requests without a bearer token', async () => {
        await request(app.getHttpServer())
          .get('/users/profile?email=other@wearsy.app')
          .expect(401);

        await request(app.getHttpServer())
          .get('/wardrobe/items?user_id=another-user')
          .expect(401);
      });

      it('rejects malformed bearer tokens', async () => {
        await request(app.getHttpServer())
          .get('/users/profile')
          .set('Authorization', 'Bearer invalid-token')
          .expect(401);
      });

      it('rejects email-verification tokens as access tokens', async () => {
        const token = app.get(JwtService).sign({
          sub: 'test@wearsy.app',
          purpose: 'email_verification',
        });

        await request(app.getHttpServer())
          .get('/users/profile')
          .set('Authorization', `Bearer ${token}`)
          .expect(401);
      });

      it('rejects a JWT after logout revokes it', async () => {
        const token = app.get(JwtService).sign({
          sub: 'mock-user-id',
          email: 'test@wearsy.app',
        });

        await request(app.getHttpServer())
          .post('/auth/logout')
          .set('Authorization', `Bearer ${token}`)
          .expect(200);

        await request(app.getHttpServer())
          .get('/users/profile')
          .set('Authorization', `Bearer ${token}`)
          .expect(401);
      });

      it('rejects Google sign-in when the provider ID token is missing', async () => {
        await request(app.getHttpServer())
          .post('/auth/google')
          .send({
            email: 'victim@wearsy.app',
            consentAccepted: true,
          })
          .expect(401);
      });

      it('rejects Facebook sign-in when the provider access token is missing', async () => {
        await request(app.getHttpServer())
          .post('/auth/facebook')
          .send({
            email: 'victim@wearsy.app',
            consentAccepted: true,
          })
          .expect(401);
      });
    });
  });
});
