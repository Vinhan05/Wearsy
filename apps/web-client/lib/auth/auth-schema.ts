import { z } from "zod";

/**
 * ==============================================================================
 * WEARSY Authentication Validation & Types (OWASP & Secure Code Guardian)
 * ==============================================================================
 */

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
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự.")
    .max(128, "Mật khẩu không được vượt quá 128 ký tự."),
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

export interface LoginResponseSuccess {
  success: true;
  message: string;
  user: AuthUser;
}

export interface LoginResponseError {
  success: false;
  error: string;
  code?: string;
  fieldErrors?: Record<string, string>;
}

export type LoginApiResponse = LoginResponseSuccess | LoginResponseError;
