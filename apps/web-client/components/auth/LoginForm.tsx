"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
  UserPlus,
  LogIn,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { LoginSchema, RegisterSchema } from "@/lib/auth/auth-schema";

interface LoginFormProps {
  initialMode?: "login" | "register";
}

export function LoginForm({ initialMode = "login" }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams?.get("redirect") || "/wardrobe";

  // Xác định mode ban đầu từ URL query (?mode=register) hoặc props
  const queryMode = searchParams?.get("mode") as "login" | "register" | null;
  const [mode, setMode] = useState<"login" | "register">(
    queryMode === "register" || initialMode === "register" ? "register" : "login"
  );

  const { login, register, isLoading, error, fieldErrors, clearError } = useAuthStore();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Client validation errors
  const [clientErrors, setClientErrors] = useState<Record<string, string | undefined>>({});
  const [authSuccess, setAuthSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Sync state when query param changes
  useEffect(() => {
    if (queryMode === "register") {
      setMode("register");
    } else if (queryMode === "login") {
      setMode("login");
    }
  }, [queryMode]);

  // Switch mode handler
  const handleSwitchMode = (targetMode: "login" | "register") => {
    setMode(targetMode);
    clearError();
    setClientErrors({});
    setAuthSuccess(false);
  };

  // Validate form with Zod
  const validateForm = () => {
    if (mode === "login") {
      const result = LoginSchema.safeParse({ email, password, rememberMe });
      if (!result.success) {
        const errMap: Record<string, string> = {};
        for (const issue of result.error.issues) {
          const field = issue.path[0] as string;
          if (!errMap[field]) {
            errMap[field] = issue.message;
          }
        }
        setClientErrors(errMap);
        return false;
      }
    } else {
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
        setClientErrors(errMap);
        return false;
      }
    }

    setClientErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!validateForm()) {
      return;
    }

    if (mode === "login") {
      const res = await login({ email, password, rememberMe });
      if (res.success) {
        setAuthSuccess(true);
        setSuccessMessage("Đăng nhập thành công! Đang chuyển hướng vào hệ thống...");
        setTimeout(() => {
          router.push(redirectTarget);
          router.refresh();
        }, 800);
      }
    } else {
      const res = await register({ name, email, password, confirmPassword });
      if (res.success) {
        setAuthSuccess(true);
        setSuccessMessage("Đăng ký tài khoản thành công! Đang chuyển hướng vào hệ thống...");
        setTimeout(() => {
          router.push(redirectTarget);
          router.refresh();
        }, 900);
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-[#121215]/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-7 md:p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-gold/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-52 h-52 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Tab Switcher: Đăng Nhập / Đăng Ký */}
        <div className="grid grid-cols-2 p-1 bg-black/60 border border-white/10 rounded-2xl mb-6 relative">
          <button
            type="button"
            onClick={() => handleSwitchMode("login")}
            className={`flex items-center justify-center gap-2 py-2.5 text-xs md:text-sm font-semibold rounded-xl transition-all duration-300 relative z-10 ${
              mode === "login"
                ? "bg-gradient-to-r from-gold via-[#e3cb98] to-gold text-obsidian font-bold shadow-lg shadow-gold/20"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Đăng Nhập</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode("register")}
            className={`flex items-center justify-center gap-2 py-2.5 text-xs md:text-sm font-semibold rounded-xl transition-all duration-300 relative z-10 ${
              mode === "register"
                ? "bg-gradient-to-r from-gold via-[#e3cb98] to-gold text-obsidian font-bold shadow-lg shadow-gold/20"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Đăng Ký</span>
          </button>
        </div>

        {/* Header Content */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gold/10 border border-gold/30 text-gold mb-1 shadow-inner">
            {mode === "login" ? (
              <Lock className="w-5 h-5 text-gold" />
            ) : (
              <UserPlus className="w-5 h-5 text-gold" />
            )}
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">
            {mode === "login" ? "Đăng nhập WEARSY" : "Đăng ký WEARSY"}
          </h1>
          <p className="text-xs text-neutral-400">
            {mode === "login"
              ? "Truy cập tủ đồ số thông minh & trợ lý phong cách AI cá nhân"
              : "Tạo tài khoản để cá nhân hóa tủ đồ và nhận tư vấn outfit chuẩn vóc dáng"}
          </p>
        </div>

        {/* Error Alert Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-5 overflow-hidden"
            >
              <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-3.5 flex items-start gap-3 text-rose-200">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed flex-1">
                  <p className="font-semibold text-rose-300">
                    {mode === "login" ? "Đăng nhập không thành công" : "Đăng ký không thành công"}
                  </p>
                  <p className="text-rose-200/90 mt-0.5">{error}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Success Banner */}
          {authSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3.5 flex items-center gap-3 text-emerald-200"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-xs font-medium">{successMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Register-only: Name Field */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="name" required>
                Họ và Tên
              </Label>
              <div className="relative">
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (clientErrors.name) {
                      setClientErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  hasError={Boolean(clientErrors.name || fieldErrors?.name)}
                  disabled={isLoading || authSuccess}
                  className="pl-10"
                />
                <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {(clientErrors.name || fieldErrors?.name) && (
                <p className="text-xs text-rose-400 flex items-center gap-1 pl-1">
                  <span>⚠</span> {clientErrors.name || fieldErrors?.name}
                </p>
              )}
            </div>
          )}

          {/* Email field */}
          <div className="space-y-1.5">
            <Label htmlFor="email" required>
              Địa chỉ Email
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="ten.nguoidung@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (clientErrors.email) {
                    setClientErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                hasError={Boolean(clientErrors.email || fieldErrors?.email)}
                disabled={isLoading || authSuccess}
                className="pl-10"
              />
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {(clientErrors.email || fieldErrors?.email) && (
              <p className="text-xs text-rose-400 flex items-center gap-1 pl-1">
                <span>⚠</span> {clientErrors.email || fieldErrors?.email}
              </p>
            )}
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" required>
                Mật khẩu
              </Label>
              {mode === "login" && (
                <span className="text-[11px] text-neutral-400 hover:text-gold cursor-pointer transition-colors">
                  Quên mật khẩu?
                </span>
              )}
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder={mode === "login" ? "Tối thiểu 8 ký tự" : "Tối thiểu 8 ký tự (chữ và số)"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (clientErrors.password) {
                    setClientErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                hasError={Boolean(clientErrors.password || fieldErrors?.password)}
                disabled={isLoading || authSuccess}
                className="pl-10 pr-10"
              />
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {(clientErrors.password || fieldErrors?.password) && (
              <p className="text-xs text-rose-400 flex items-center gap-1 pl-1">
                <span>⚠</span> {clientErrors.password || fieldErrors?.password}
              </p>
            )}
          </div>

          {/* Register-only: Confirm Password Field */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" required>
                Xác nhận Mật khẩu
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu vừa đặt"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (clientErrors.confirmPassword) {
                      setClientErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                  hasError={Boolean(clientErrors.confirmPassword || fieldErrors?.confirmPassword)}
                  disabled={isLoading || authSuccess}
                  className="pl-10 pr-10"
                />
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors"
                  aria-label={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {(clientErrors.confirmPassword || fieldErrors?.confirmPassword) && (
                <p className="text-xs text-rose-400 flex items-center gap-1 pl-1">
                  <span>⚠</span> {clientErrors.confirmPassword || fieldErrors?.confirmPassword}
                </p>
              )}
            </div>
          )}

          {/* Login-only: Remember me */}
          {mode === "login" && (
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-black/40 text-gold focus:ring-gold/40 focus:ring-offset-0 transition"
                />
                <span className="text-xs text-neutral-300">
                  Ghi nhớ đăng nhập (7 ngày)
                </span>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            variant="luxury"
            size="lg"
            disabled={isLoading || authSuccess}
            className="w-full mt-3 h-12 text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-gold/15"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-obsidian" />
                <span>
                  {mode === "login"
                    ? "Đang xác thực an toàn..."
                    : "Đang tạo tài khoản..."}
                </span>
              </>
            ) : authSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-obsidian" />
                <span>{mode === "login" ? "Đã xác thực" : "Đã đăng ký"}</span>
              </>
            ) : (
              <>
                <span>
                  {mode === "login" ? "Đăng Nhập" : "Đăng Ký Tài Khoản"}
                </span>
                <ArrowRight className="w-4 h-4 text-obsidian" />
              </>
            )}
          </Button>
        </form>

        {/* Quick Test Accounts for Login */}
        {mode === "login" && (
          <div className="mt-5 pt-4 border-t border-white/10 text-center">
            <p className="text-[11px] text-neutral-400 mb-2 font-medium">
              Tài khoản thử nghiệm nhanh:
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setEmail("demo@wearsy.app");
                  setPassword("Wearsy123@");
                  setClientErrors({});
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/40 text-[11px] text-neutral-300 hover:text-gold transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-gold" /> demo@wearsy.app
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@wearsy.app");
                  setPassword("AdminWearsy123@");
                  setClientErrors({});
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/40 text-[11px] text-neutral-300 hover:text-gold transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3 h-3 text-gold" /> admin@wearsy.app
              </button>
            </div>
          </div>
        )}

        {/* Mode Switch Prompt */}
        <div className="mt-5 pt-4 border-t border-white/5 text-center">
          {mode === "login" ? (
            <p className="text-xs text-neutral-400">
              Chưa có tài khoản WEARSY?{" "}
              <button
                type="button"
                onClick={() => handleSwitchMode("register")}
                className="text-gold font-semibold hover:underline transition-colors ml-1"
              >
                Đăng ký ngay →
              </button>
            </p>
          ) : (
            <p className="text-xs text-neutral-400">
              Đã có tài khoản WEARSY?{" "}
              <button
                type="button"
                onClick={() => handleSwitchMode("login")}
                className="text-gold font-semibold hover:underline transition-colors ml-1"
              >
                Đăng nhập ngay →
              </button>
            </p>
          )}
        </div>

        {/* Security Assurance Footer */}
        <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-center gap-3 text-[11px] text-neutral-400">
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-gold/80" />
            <span>JWT HttpOnly Cookie</span>
          </div>
          <span>•</span>
          <span>Bảo mật OWASP Top 10</span>
        </div>
      </motion.div>

      {/* Back to Home Link */}
      <div className="text-center mt-5">
        <Link
          href="/"
          className="text-xs text-neutral-400 hover:text-neutral-200 transition-colors"
        >
          ← Quay lại Trang chủ
        </Link>
      </div>
    </div>
  );
}
