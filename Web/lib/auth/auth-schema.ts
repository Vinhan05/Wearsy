import { z } from "zod";

/**
 * ==============================================================================
 * WEARSY Web Authentication Schemas & Types
 * Tuân thủ chuẩn secure-code-guardian & fullstack-guardian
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
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự.")
    .max(128, "Mật khẩu không được vượt quá 128 ký tự."),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof LoginSchema>;

// User Type an toàn (không bao giờ lộ password/hash)
export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

export interface AuthApiResponse {
  success: boolean;
  message: string;
  user?: SafeUser;
  error?: string;
  fieldErrors?: Record<string, string>;
}
