import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as nodemailer from 'nodemailer';
import { MailService } from './mail.service';

const mockResendSend = jest.fn();

jest.mock('axios');
jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: mockResendSend },
  })),
}));
jest.mock('nodemailer');

describe('MailService', () => {
  const originalEnv = process.env;

  const createConfigService = (overrides: Record<string, string>) =>
    ({
      get: (key: string) => overrides[key],
    }) as unknown as ConfigService;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.BREVO_API_KEY;
    delete process.env.RESEND_API_KEY;
    delete process.env.MAIL_USER;
    delete process.env.MAIL_PASS;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.MAIL_FROM;
    delete process.env.SMTP_FROM;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('sends OTP email via Brevo HTTP API when BREVO_API_KEY is configured', async () => {
    const postSpy = jest.spyOn(axios, 'post').mockResolvedValue({ data: {} });
    const service = new MailService(
      createConfigService({
        BREVO_API_KEY: 'brevo-test-key',
        MAIL_FROM: 'WEARSY Support <wearsycontacts@gmail.com>',
      }),
    );

    const result = await service.sendOtpEmail(
      'user@example.com',
      '123456',
      'Tester',
    );

    expect(result).toEqual({ success: true });
    expect(postSpy).toHaveBeenCalledWith(
      'https://api.brevo.com/v3/smtp/email',
      expect.objectContaining({
        sender: {
          name: 'WEARSY Support',
          email: 'wearsycontacts@gmail.com',
        },
        to: [{ email: 'user@example.com' }],
        subject: 'WEARSY Verification Code',
        htmlContent: expect.stringContaining('123456'),
      }),
      expect.objectContaining({
        headers: {
          'api-key': 'brevo-test-key',
          'content-type': 'application/json',
        },
        timeout: 10000,
      }),
    );
  });

  it('sends OTP email via Resend HTTP API when RESEND_API_KEY is configured', async () => {
    mockResendSend.mockResolvedValue({ data: { id: 're_123' }, error: null });
    const service = new MailService(
      createConfigService({
        RESEND_API_KEY: 're-test-key',
        MAIL_FROM: 'WEARSY Support <onboarding@resend.dev>',
      }),
    );

    const result = await service.sendOtpEmail(
      'user@example.com',
      '654321',
      'Tester',
    );

    expect(result).toEqual({ success: true });
    expect(mockResendSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'WEARSY Support <onboarding@resend.dev>',
        to: 'user@example.com',
        subject: 'WEARSY Verification Code',
        html: expect.stringContaining('654321'),
      }),
    );
  });

  it('returns clear Render SMTP guidance on SMTP timeout fallback', async () => {
    const mockSendMail = jest.fn().mockRejectedValue({
      code: 'ETIMEDOUT',
      message: 'Connection timeout',
    });
    jest
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail: mockSendMail } as never);

    const service = new MailService(
      createConfigService({
        MAIL_HOST: 'smtp.gmail.com',
        MAIL_USER: 'wearsycontacts@gmail.com',
        MAIL_PASS: 'app-password',
      }),
    );

    const result = await service.sendOtpEmail(
      'user@example.com',
      '112233',
      'Tester',
    );

    expect(result.success).toBe(false);
    expect(result.message).toContain('BREVO_API_KEY');
    expect(result.message).toContain('RESEND_API_KEY');
  });
});
