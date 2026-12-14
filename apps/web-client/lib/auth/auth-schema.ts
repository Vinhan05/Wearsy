import { z } from "zod";

/**
 * ==============================================================================
 * WEARSY Authentication Validation & Types (OWASP & Secure Code Guardian)
 * ==============================================================================
 */

// Schema Đăng ký (Register)
export const RegisterSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Họ và tên phải có ít nhất 2 ký tự.")
      .max(60, "Họ và tên không được vượt quá 60 ký tự."),
    email: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập địa chỉ email.")
      .email("Định dạng email không hợp lệ (ví dụ: user@example.com).")
      .max(254, "Email không được vượt quá 254 ký tự."),
    password: z
      .string()
      .min(1, "Vui lòng nhập mật khẩu.")
      .min(8, "Mật khẩu phải có tối thiểu 8 ký tự.")
      .max(128, "Mật khẩu không được vượt quá 128 ký tự.")
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d)/,
        "Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số."
      ),
    confirmPassword: z
      .string()
      .min(1, "Vui lòng xác nhận lại mật khẩu."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp.",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof RegisterSchema>;

// Schema Đăng nhập (Login)
export const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập địa chỉ email.")
    .email("Định dạng email không hợp lệ (ví dụ: user@example.com).")
    .max(254, "Email không được vượt quá 254 ký tự."),
  password: z
    .string()
    .min(1, "Vui lòng nhập mật khẩu.")
    .max(128, "Mật khẩu không được vượt quá 128 ký tự."),
  otp: z.string().regex(/^\d{6}$/, "Mã OTP phải gồm 6 chữ số.").optional(),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_vip?: boolean;
  vip_expires_at?: string | null;
  avatar_url?: string | null;
}

export interface AuthApiResponseSuccess {
  success: true;
  message: string;
  user: AuthUser;
}

export interface AuthApiResponseError {
  success: false;
  error: string;
  code?: string;
  fieldErrors?: Record<string, string>;
  requires_2fa?: boolean;
  challenge_email?: string;
}

export type AuthApiResponse = AuthApiResponseSuccess | AuthApiResponseError;
export type LoginApiResponse = AuthApiResponse;
export type RegisterApiResponse = AuthApiResponse;
