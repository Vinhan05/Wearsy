import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import axios, { AxiosHeaders, AxiosResponse } from 'axios';
import { createHash } from 'node:crypto';
import {
  PendingEmailOtpEntity,
  RevokedAccessTokenEntity,
  UserEntity,
} from '../models';
import { MailService } from './mail.service';
import { AuthService } from './auth.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AuthService SSO identity verification', () => {
  let service: AuthService;
  let userRepository: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  const pendingOtpRepository = {
    findOne: jest.fn(),
    upsert: jest.fn(),
    delete: jest.fn(),
    update: jest.fn(),
  };
  const revokedTokenRepository = {
    findOne: jest.fn(),
    upsert: jest.fn(),
    delete: jest.fn(),
  };
  const mailService = {
    sendOtpEmail: jest.fn().mockResolvedValue({ success: true }),
  };
  const jwtServiceMock = {
    sign: jest.fn(() => 'server-jwt'),
    decode: jest.fn(),
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn((user) => ({ id: 'user-1', ...user })),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: userRepository,
        },
        {
          provide: getRepositoryToken(PendingEmailOtpEntity),
          useValue: pendingOtpRepository,
        },
        {
          provide: getRepositoryToken(RevokedAccessTokenEntity),
          useValue: revokedTokenRepository,
        },
        { provide: MailService, useValue: mailService },
        { provide: JwtService, useValue: jwtServiceMock },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'GOOGLE_CLIENT_ID') return 'wearsy-google-client';
              if (key === 'JWT_SECRET') {
                return 'wearsy-unit-test-secret-at-least-32-chars';
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('uses the verified Google email instead of the client-supplied email', async () => {
    const response: AxiosResponse = {
      data: {
        aud: 'wearsy-google-client',
        iss: 'https://accounts.google.com',
        sub: 'google-subject',
        email: 'verified@example.com',
        email_verified: 'true',
        name: 'Verified User',
      },
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    };
    mockedAxios.get.mockResolvedValueOnce(response);

    const result = await service.ssoLogin(
      {
        id_token: 'signed-provider-token',
        email: 'attacker@example.com',
        consentAccepted: true,
      },
      'google',
    );

    expect(userRepository.findOne).toHaveBeenCalledWith({
      where: { email: 'verified@example.com' },
    });
    expect(userRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'verified@example.com' }),
    );
    expect(result.token).toBe('server-jwt');
  });

  it('rejects a Google token with the wrong audience before looking up a user', async () => {
    const response: AxiosResponse = {
      data: {
        aud: 'another-app',
        iss: 'https://accounts.google.com',
        sub: 'google-subject',
        email: 'verified@example.com',
        email_verified: 'true',
      },
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    };
    mockedAxios.get.mockResolvedValueOnce(response);

    await expect(
      service.ssoLogin(
        { id_token: 'signed-provider-token', consentAccepted: true },
        'google',
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(userRepository.findOne).not.toHaveBeenCalled();
  });

  it('stores only a keyed OTP digest in persistent storage', async () => {
    pendingOtpRepository.delete.mockResolvedValue({ affected: 0 });
    pendingOtpRepository.upsert.mockResolvedValue({ identifiers: [] });

    await service.sendOtp('otp.user@example.com');

    const [storedOtp] = pendingOtpRepository.upsert.mock.calls[0];
    const sentOtp = mailService.sendOtpEmail.mock.calls[0][1] as string;
    expect(storedOtp.codeHash).toMatch(/^[a-f0-9]{64}$/);
    expect(storedOtp.codeHash).not.toBe(sentOtp);
    expect(storedOtp).not.toHaveProperty('code');
  });

  it('persists only a digest when revoking a JWT', async () => {
    const token = 'sensitive.jwt.token';
    const expiration = Math.floor(Date.now() / 1000) + 3600;
    jwtServiceMock.decode.mockReturnValue({ exp: expiration });
    revokedTokenRepository.upsert.mockResolvedValue({ identifiers: [] });
    revokedTokenRepository.delete.mockResolvedValue({ affected: 0 });

    await service.revokeToken(token);

    expect(revokedTokenRepository.upsert).toHaveBeenCalledWith(
      {
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(expiration * 1000),
      },
      ['tokenHash'],
    );
    expect(revokedTokenRepository.upsert.mock.calls[0][0].tokenHash).not.toBe(
      token,
    );
  });
});
