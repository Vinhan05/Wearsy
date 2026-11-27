"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RegisterSchema, LoginSchema, SafeUser } from "@/lib/auth/auth-schema";

type AuthMode = "login" | "register";

interface AuthFormProps {
  initialMode?: AuthMode;
  onSuccess?: (user: SafeUser) => void;
}

export function AuthForm({ initialMode = "login", onSuccess }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Chuyển đổi giữa Đăng nhập và Đăng ký
  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setServerError(null);
    setServerSuccess(null);
    setFieldErrors({});
  };

  // Client-side validation với Zod
  const validateForm = (): boolean => {
    setFieldErrors({});
    setServerError(null);

    if (mode === "register") {
      const result = RegisterSchema.safeParse({
        name,
        email,
        password,
        confirmPassword,
      });

      if (!result.success) {
        const errMap: Record<string, string> = {};
        for (const issue of result.error.issues) {
          const field = issue.path[0] as string;
          if (!errMap[field]) {
            errMap[field] = issue.message;
          }
        }
        setFieldErrors(errMap);
        return false;
      }
    } else {
      const result = LoginSchema.safeParse({
        email,
        password,
        rememberMe,
      });

      if (!result.success) {
        const errMap: Record<string, string> = {};
        for (const issue of result.error.issues) {
          const field = issue.path[0] as string;
          if (!errMap[field]) {
            errMap[field] = issue.message;
          }
        }
        setFieldErrors(errMap);
        return false;
      }
    }

    return true;
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setServerError(null);
    setServerSuccess(null);

    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { name, email, password, confirmPassword }
          : { email, password, rememberMe };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setServerError(
          data.error ||
            data.message ||
            (mode === "register"
              ? "Đăng ký không thành công. Vui lòng thử lại."
              : "Email hoặc mật khẩu không chính xác.")
        );
        setIsLoading(false);
        return;
      }

      // Thành công
      setServerSuccess(data.message || "Xác thực thành công!");
      setIsLoading(false);

      if (onSuccess && data.user) {
        onSuccess(data.user);
      }

      // Tự động chuyển hướng sau 1.2s
      setTimeout(() => {
        router.push("/demo");
        router.refresh();
      }, 1200);
    } catch {
      setServerError("Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Outer Card with glassmorphism & dark mode */}
      <div className="bg-card/95 dark:bg-slate-900/90 backdrop-blur-xl border border-border/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-300">
        
        {/* Top Tab Switcher */}
        <div className="flex p-1 bg-muted/60 dark:bg-slate-800/80 rounded-2xl mb-6 relative">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 py-2.5 text-xs md:text-sm font-semibold rounded-xl transition-all duration-300 ${
              mode === "login"
                ? "bg-background dark:bg-slate-950 text-foreground dark:text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Đăng Nhập
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`flex-1 py-2.5 text-xs md:text-sm font-semibold rounded-xl transition-all duration-300 ${
              mode === "register"
                ? "bg-background dark:bg-slate-950 text-foreground dark:text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Đăng Ký
          </button>
        </div>

        {/* Title Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground dark:text-white">
            {mode === "register" ? "Tạo tài khoản WEARSY" : "Chào mừng bạn trở lại"}
          </h2>
          <p className="text-xs text-muted-foreground mt-1.5">
            {mode === "register"
              ? "Bắt đầu số hóa tủ đồ và trải nghiệm trợ lý thời trang AI"
              : "Đăng nhập để quản lý trang phục và nhận tư vấn outfit"}
          </p>
        </div>

        {/* Server Error Alert Banner */}
        {serverError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/30 rounded-xl p-3.5 flex items-start gap-3 text-red-700 dark:text-red-300 transition-all duration-200">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed flex-1">
              <p className="font-semibold">Thông báo bảo mật</p>
              <p className="mt-0.5">{serverError}</p>
            </div>
          </div>
        )}

        {/* Server Success Banner */}
        {serverSuccess && (
          <div className="mb-5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 flex items-center gap-3 text-emerald-700 dark:text-emerald-300 transition-all duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <p className="text-xs font-semibold">{serverSuccess}</p>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Field: Name (Only in Register mode) */}
          {mode === "register" && (
            <div className="space-y-1.5 transition-all duration-300">
              <Label htmlFor="auth-name" required>
                Họ và Tên
              </Label>
              <div className="relative">
                <Input
                  id="auth-name"
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: "" }));
                    }
                  }}
                  hasError={Boolean(fieldErrors.name)}
                  disabled={isLoading}
                  className="pl-10"
                />
                <User className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {fieldErrors.name && (
                <p className="text-xs text-red-500 dark:text-red-400 pl-1">
                  ⚠ {fieldErrors.name}
                </p>
              )}
            </div>
          )}

          {/* Field: Email */}
          <div className="space-y-1.5">
            <Label htmlFor="auth-email" required>
              Địa chỉ Email
            </Label>
            <div className="relative">
              <Input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="ten.nguoidung@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }
                }}
                hasError={Boolean(fieldErrors.email)}
                disabled={isLoading}
                className="pl-10"
              />
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {fieldErrors.email && (
              <p className="text-xs text-red-500 dark:text-red-400 pl-1">
                ⚠ {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Field: Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="auth-password" required>
                Mật khẩu
              </Label>
              {mode === "login" && (
                <button
                  type="button"
                  className="text-[11px] text-muted-foreground hover:text-primary transition-colors"
                >
                  Quên mật khẩu?
                </button>
              )}
            </div>
            <div className="relative">
              <Input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                placeholder="Tối thiểu 8 ký tự (chữ và số)"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                  }
                }}
                hasError={Boolean(fieldErrors.password)}
                disabled={isLoading}
                className="pl-10 pr-10"
              />
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-xs text-red-500 dark:text-red-400 pl-1">
                ⚠ {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Field: Confirm Password (Only in Register mode) */}
          {mode === "register" && (
            <div className="space-y-1.5 transition-all duration-300">
              <Label htmlFor="auth-confirm-password" required>
                Nhập lại Mật khẩu
              </Label>
              <div className="relative">
                <Input
                  id="auth-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Xác nhận lại mật khẩu chính xác"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        confirmPassword: "",
                      }));
                    }
                  }}
                  hasError={Boolean(fieldErrors.confirmPassword)}
                  disabled={isLoading}
                  className="pl-10 pr-10"
                />
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5"
                  aria-label={
                    showConfirmPassword
                      ? "Ẩn mật khẩu xác nhận"
                      : "Hiện mật khẩu xác nhận"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-red-500 dark:text-red-400 pl-1">
                  ⚠ {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          )}

          {/* Checkbox: Remember Me (Only in Login mode) */}
          {mode === "login" && (
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 focus:ring-offset-0 transition"
                />
                <span className="text-xs text-muted-foreground">
                  Ghi nhớ đăng nhập
                </span>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            disabled={isLoading}
            className="w-full mt-4 h-12 text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-lg transition-all duration-200"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang xử lý bảo mật...</span>
              </>
            ) : mode === "register" ? (
              <>
                <span>Đăng Ký Tài Khoản</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Đăng Nhập</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        {/* Switch mode footer button */}
        <div className="mt-6 pt-5 border-t border-border/40 text-center">
          <p className="text-xs text-muted-foreground">
            {mode === "login" ? "Chưa có tài khoản?" : "Đã có tài khoản WEARSY?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
              className="font-semibold text-primary hover:underline transition-all ml-1 cursor-pointer"
            >
              {mode === "login" ? "Đăng ký ngay" : "Đăng nhập ngay"}
            </button>
          </p>
        </div>

        {/* Security badges */}
        <div className="mt-5 pt-3 border-t border-border/20 flex items-center justify-center gap-3 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span>Bcrypt 12 Rounds</span>
          </div>
          <span>•</span>
          <span>JWT HttpOnly Cookie</span>
          <span>•</span>
          <span>OWASP Top 10</span>
        </div>
      </div>

      {/* Return home link */}
      <div className="text-center mt-6">
        <Link
          href="/"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Quay lại Trang chủ
        </Link>
      </div>
    </div>
  );
}
