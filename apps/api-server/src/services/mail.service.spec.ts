import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { MailService } from './mail.service';

jest.mock('nodemailer');

describe('MailService (Gmail SMTP)', () => {
  const originalEnv = process.env;

  const createConfigService = (overrides: Record<string, string>) =>
    ({
      get: (key: string) => overrides[key],
    }) as unknown as ConfigService;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.MAIL_HOST;
    delete process.env.MAIL_PORT;
    delete process.env.MAIL_USER;
    delete process.env.MAIL_PASS;
    delete process.env.MAIL_FROM;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.SMTP_FROM;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('sends OTP email via Gmail SMTP port 587 with IPv4 and timeouts', async () => {
    const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'msg-1' });
    const createTransportSpy = jest
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail: mockSendMail } as never);

    const service = new MailService(
      createConfigService({
        MAIL_HOST: 'smtp.gmail.com',
        MAIL_PORT: '587',
        MAIL_USER: 'wearsycontacts@gmail.com',
        MAIL_PASS: 'app password',
      }),
    );

    const result = await service.sendOtpEmail(
      'user@example.com',
      '123456',
      'Tester',
    );

    expect(result).toEqual({ success: true });
    expect(createTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        requireTLS: true,
        family: 4,
        auth: { user: 'wearsycontacts@gmail.com', pass: 'apppassword' },
      }),
    );
    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'user@example.com',
        subject: 'WEARSY Verification Code',
        html: expect.stringContaining('123456'),
      }),
    );
  });

  it('retries on Gmail SMTP port 465 when port 587 times out', async () => {
    const primarySendMail = jest.fn().mockRejectedValue({
      code: 'ETIMEDOUT',
      message: 'Connection timeout',
    });
    const fallbackSendMail = jest
      .fn()
      .mockResolvedValue({ messageId: 'msg-2' });

    const createTransportSpy = jest
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValueOnce({ sendMail: primarySendMail } as never)
      .mockReturnValueOnce({ sendMail: fallbackSendMail } as never);

    const service = new MailService(
      createConfigService({
        MAIL_HOST: 'smtp.gmail.com',
        MAIL_PORT: '587',
        MAIL_USER: 'wearsycontacts@gmail.com',
        MAIL_PASS: 'app-password',
      }),
    );

    const result = await service.sendOtpEmail(
      'user@example.com',
      '654321',
      'Tester',
    );

    expect(result).toEqual({ success: true });
    expect(createTransportSpy).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        family: 4,
      }),
    );
    expect(fallbackSendMail).toHaveBeenCalledTimes(1);
  });

  it('returns Gmail SMTP failure message when both ports fail', async () => {
    const failingSendMail = jest.fn().mockRejectedValue({
      code: 'ETIMEDOUT',
      message: 'Connection timeout',
    });
    jest
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail: failingSendMail } as never);

    const service = new MailService(
      createConfigService({
        MAIL_HOST: 'smtp.gmail.com',
        MAIL_PORT: '587',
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
    expect(result.message).toContain('Gmail SMTP');
    expect(result.message).toContain('587/465');
  });
});
