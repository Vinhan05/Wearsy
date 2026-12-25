import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as nodemailer from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private smtpConfig: {
    host: string;
    port: number;
    user: string;
    pass: string;
  } | null = null;

  constructor(private readonly configService: ConfigService) {
    this.initTransporter();
  }

  private getEnv(key: string): string {
    return (
      process.env[key] ||
      this.configService.get<string>(key) ||
      ''
    ).trim();
  }

  private createSmtpTransport(
    host: string,
    port: number,
    user: string,
    pass: string,
  ): nodemailer.Transporter {
    const options: SMTPTransport.Options & { family: number } = {
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      family: 4,
    };
    return nodemailer.createTransport(options as nodemailer.TransportOptions);
  }

  private parseSenderName(fromHeader: string): string {
    const match = fromHeader.match(/^(.*?)\s*<[^>]+>\s*$/);
    if (match) {
      const cleaned = match[1].trim().replace(/^["']|["']$/g, '');
      if (cleaned) return cleaned;
    }
    return 'WEARSY Support';
  }

  private initTransporter() {
    const scriptUrl = this.getEnv('GMAIL_SCRIPT_URL');
    if (scriptUrl) {
      this.logger.log('Gmail HTTPS Bridge (Apps Script) configured.');
    }

    const host =
      this.getEnv('MAIL_HOST') || this.getEnv('SMTP_HOST') || 'smtp.gmail.com';

    const port =
      Number(
        process.env.MAIL_PORT || this.configService.get<number>('MAIL_PORT'),
      ) ||
      Number(
        process.env.SMTP_PORT || this.configService.get<number>('SMTP_PORT'),
      ) ||
      587;

    const user = this.getEnv('MAIL_USER') || this.getEnv('SMTP_USER');

    const rawPass =
      process.env.MAIL_PASS ||
      this.configService.get<string>('MAIL_PASS') ||
      process.env.SMTP_PASS ||
      this.configService.get<string>('SMTP_PASS') ||
      '';
    const pass = rawPass.replace(/\s+/g, '');

    if (user && pass) {
      this.smtpConfig = { host, port, user, pass };
      this.transporter = this.createSmtpTransport(host, port, user, pass);
      if (!scriptUrl) {
        this.logger.log(
          `Gmail SMTP Mailer initialized for host: ${host}, port: ${port}, user: ${user}`,
        );
      }
    } else {
      this.smtpConfig = null;
      this.transporter = null;
      if (!scriptUrl) {
        this.logger.warn(
          'GMAIL_SCRIPT_URL hoặc MAIL_USER/MAIL_PASS chưa được cấu hình. Email sẽ không thể gửi đi.',
        );
      }
    }
  }

  async sendOtpEmail(
    toEmail: string,
    otp: string,
    userName?: string,
  ): Promise<{ success: boolean; message?: string }> {
    const from =
      this.getEnv('MAIL_FROM') ||
      this.getEnv('SMTP_FROM') ||
      (this.smtpConfig?.user
        ? `WEARSY Support <${this.smtpConfig.user}>`
        : 'WEARSY Support <wearsycontacts@gmail.com>');

    const displayName = userName || 'Bạn';

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>WEARSY Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0c15; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #ffffff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0b0c15; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background: linear-gradient(145deg, #181926 0%, #12131e 100%); border-radius: 24px; border: 1px solid rgba(255, 255, 255, 0.08); overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
          <tr>
            <td align="center" style="padding: 36px 30px 20px; background: linear-gradient(135deg, rgba(124, 77, 255, 0.15) 0%, rgba(255, 110, 145, 0.15) 100%); border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
              <h1 style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: 3px; background: linear-gradient(135deg, #7C4DFF 0%, #B388FF 50%, #FF6E91 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">WEARSY</h1>
              <p style="margin: 8px 0 0; font-size: 13px; color: #9E9EAF; letter-spacing: 1px;">YOUR WARDROBE, SMARTER</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 35px 35px 25px;">
              <p style="margin: 0 0 15px; font-size: 16px; color: #ffffff; font-weight: 600;">Xin chào ${displayName},</p>
              <p style="margin: 0 0 25px; font-size: 14px; line-height: 1.6; color: #B0B0C3;">
                Cảm ơn bạn đã đăng ký tài khoản tại <strong>WEARSY</strong>. Vui lòng sử dụng mã xác thực dưới đây để kích hoạt tài khoản:
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 25px 0;">
                <tr>
                  <td align="center" style="padding: 22px; background: linear-gradient(135deg, rgba(124, 77, 255, 0.18) 0%, rgba(255, 110, 145, 0.1) 100%); border-radius: 18px; border: 1.5px dashed #7C4DFF;">
                    <div style="font-size: 12px; font-weight: 600; color: #B388FF; letter-spacing: 2px; margin-bottom: 8px; text-transform: uppercase;">MÃ XÁC THỰC OTP</div>
                    <div style="font-size: 38px; font-weight: 900; letter-spacing: 12px; color: #ffffff; text-indent: 12px;">${otp}</div>
                    <div style="font-size: 12px; color: #9E9EAF; margin-top: 8px;">Hiệu lực trong vòng <strong>5 phút</strong></div>
                  </td>
                </tr>
              </table>
              <p style="margin: 20px 0 0; font-size: 13px; line-height: 1.5; color: #7B7B8F;">
                ⚠️ <em>Không chia sẻ mã này cho bất kỳ ai để đảm bảo an toàn cho tài khoản của bạn.</em>
              </p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 20px 30px 30px; border-top: 1px solid rgba(255, 255, 255, 0.05); background: rgba(0, 0, 0, 0.2);">
              <p style="margin: 0; font-size: 12px; color: #66667A;">
                © 2026 Dự án EXE101 WEARSY. Bảo lưu mọi quyền.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

    // 1. Gmail HTTPS Bridge (Google Apps Script Web App - port 443, works on Render Free)
    const scriptUrl = this.getEnv('GMAIL_SCRIPT_URL');
    if (scriptUrl) {
      const scriptSecret = this.getEnv('GMAIL_SCRIPT_SECRET');
      try {
        const response = await axios.post(
          scriptUrl,
          {
            secret: scriptSecret,
            to: toEmail,
            subject: 'WEARSY Verification Code',
            html,
            name: this.parseSenderName(from),
          },
          {
            headers: { 'content-type': 'application/json' },
            timeout: 15000,
            maxRedirects: 5,
          },
        );
        let parsed: { success?: boolean; error?: string } | null = null;
        if (typeof response.data === 'string') {
          try {
            parsed = JSON.parse(response.data) as {
              success?: boolean;
              error?: string;
            };
          } catch {
            parsed = null;
          }
        } else if (response.data && typeof response.data === 'object') {
          parsed = response.data as { success?: boolean; error?: string };
        }

        if (parsed?.success === true) {
          this.logger.log(
            `OTP email sent successfully to ${toEmail} via Gmail HTTPS Bridge.`,
          );
          return { success: true };
        }

        const errDetail =
          parsed?.error || 'Unexpected response from Gmail Apps Script';
        this.logger.error(
          `Failed to send email to ${toEmail} via Gmail HTTPS Bridge: ${errDetail}`,
        );
        return {
          success: false,
          message: `Lỗi dịch vụ gửi mail Gmail HTTPS: ${errDetail}`,
        };
      } catch (error: unknown) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.error(
          `Failed to send email to ${toEmail} via Gmail HTTPS Bridge: ${detail}`,
        );
        return {
          success: false,
          message: `Lỗi dịch vụ gửi mail Gmail HTTPS: ${detail}`,
        };
      }
    }

    // 2. Gmail SMTP (nodemailer) fallback for local dev or hosts allowing SMTP 587/465
    if (!this.transporter || !this.smtpConfig) {
      this.initTransporter();
      if (!this.transporter || !this.smtpConfig) {
        return {
          success: false,
          message:
            'Server chưa được cấu hình GMAIL_SCRIPT_URL hoặc Gmail SMTP (MAIL_USER / MAIL_PASS).',
        };
      }
    }

    const mailOptions = {
      from,
      to: toEmail,
      subject: 'WEARSY Verification Code',
      html,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `OTP email sent successfully to ${toEmail} via Gmail SMTP (port ${this.smtpConfig.port}). Message ID: ${info.messageId}`,
      );
      return { success: true };
    } catch (error: unknown) {
      const errObj = error as { code?: string; message?: string };
      const code = errObj.code || '';
      const message = errObj.message || String(error);
      const isConnError =
        /ETIMEDOUT|ECONNREFUSED|ESOCKET|EHOSTUNREACH|ENETUNREACH/i.test(code) ||
        /timeout|ETIMEDOUT|ECONNREFUSED|ESOCKET|EHOSTUNREACH|ENETUNREACH/i.test(
          message,
        );

      if (isConnError && this.smtpConfig.host.includes('gmail.com')) {
        const fallbackPort = this.smtpConfig.port === 587 ? 465 : 587;
        this.logger.warn(
          `Gmail SMTP port ${this.smtpConfig.port} failed (${code || message}). Retrying on port ${fallbackPort}...`,
        );
        try {
          const fallbackTransport = this.createSmtpTransport(
            this.smtpConfig.host,
            fallbackPort,
            this.smtpConfig.user,
            this.smtpConfig.pass,
          );
          const info = await fallbackTransport.sendMail(mailOptions);
          this.logger.log(
            `OTP email sent successfully to ${toEmail} via Gmail SMTP fallback (port ${fallbackPort}). Message ID: ${info.messageId}`,
          );
          return { success: true };
        } catch (fallbackError: unknown) {
          const fbObj = fallbackError as { code?: string; message?: string };
          const fbCode = fbObj.code || '';
          const fbMsg = fbObj.message || String(fallbackError);
          this.logger.error(
            `Failed to send email to ${toEmail} via Gmail SMTP fallback port ${fallbackPort} (${fbCode || 'unknown'}): ${fbMsg}`,
          );
          return {
            success: false,
            message: `Lỗi dịch vụ gửi mail Gmail SMTP (cổng ${this.smtpConfig.port}/${fallbackPort}): ${fbMsg}`,
          };
        }
      }

      this.logger.error(
        `Failed to send email to ${toEmail} via Gmail SMTP (${code || 'unknown'}): ${message}`,
      );
      return {
        success: false,
        message: `Lỗi dịch vụ gửi mail Gmail SMTP: ${message}`,
      };
    }
  }
}
