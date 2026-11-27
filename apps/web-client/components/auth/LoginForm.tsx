"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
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
import { useAuthStore } from "@/lib/store/useAuthStore";
import { LoginSchema } from "@/lib/auth/auth-schema";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams?.get("redirect") || "/wardrobe";

  const { login, isLoading, error, fieldErrors, clearError } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<{ email?: string; password?: string }>({});
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Validate real-time / on-submit with Zod
  const validateForm = () => {
    const result = LoginSchema.safeParse({ email, password, rememberMe });
    if (!result.success) {
      const errMap: { email?: string; password?: string } = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as "email" | "password";
        if (!errMap[field]) {
          errMap[field] = issue.message;
        }
      }
      setClientErrors(errMap);
      return false;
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

    const res = await login({ email, password, rememberMe });
    if (res.success) {
      setLoginSuccess(true);
      setTimeout(() => {
        router.push(redirectTarget);
        router.refresh();
      }, 900);
    }
  };

  // Quick fill for testing demo
  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setClientErrors({});
    clearError();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-[#121215]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-7 md:p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-gold/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gold/10 border border-gold/30 text-gold mb-2 shadow-inner">
            <Lock className="w-5 h-5 text-gold" />
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">
            Đăng nhập WEARSY
          </h1>
          <p className="text-xs text-neutral-400">
            Truy cập tủ đồ số thông minh & trợ lý phong cách AI cá nhân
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
                  <p className="font-semibold text-rose-300">Đăng nhập không thành công</p>
                  <p className="text-rose-200/90 mt-0.5">{error}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Success Banner */}
          {loginSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3.5 flex items-center gap-3 text-emerald-200"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-xs font-medium">
                Xác thực thành công! Đang chuyển hướng vào hệ thống...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                disabled={isLoading || loginSuccess}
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
              <span className="text-[11px] text-neutral-400 hover:text-gold cursor-pointer transition-colors">
                Quên mật khẩu?
              </span>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Tối thiểu 6 ký tự"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (clientErrors.password) {
                    setClientErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                hasError={Boolean(clientErrors.password || fieldErrors?.password)}
                disabled={isLoading || loginSuccess}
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

          {/* Remember me */}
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

          {/* Submit Button */}
          <Button
            type="submit"
            variant="luxury"
            size="lg"
            disabled={isLoading || loginSuccess}
            className="w-full mt-3 h-12 text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-gold/10"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-obsidian" />
                <span>Đang xác thực an toàn...</span>
              </>
            ) : loginSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-obsidian" />
                <span>Đã xác thực</span>
              </>
            ) : (
              <>
                <span>Đăng Nhập</span>
                <ArrowRight className="w-4 h-4 text-obsidian" />
              </>
            )}
          </Button>
        </form>

        {/* Demo Fast Account Pill */}
        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <p className="text-[11px] text-neutral-400 mb-2">Tài khoản thử nghiệm nhanh:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => handleQuickFill("demo@wearsy.app", "Wearsy2025@")}
              className="text-[11px] bg-white/5 hover:bg-gold/10 border border-white/10 hover:border-gold/40 text-neutral-300 hover:text-gold px-2.5 py-1 rounded-lg transition-all flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-gold" />
              <span>demo@wearsy.app</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("admin@wearsy.app", "Admin2025@")}
              className="text-[11px] bg-white/5 hover:bg-gold/10 border border-white/10 hover:border-gold/40 text-neutral-300 hover:text-gold px-2.5 py-1 rounded-lg transition-all flex items-center gap-1"
            >
              <ShieldCheck className="w-3 h-3 text-gold" />
              <span>admin@wearsy.app</span>
            </button>
          </div>
        </div>

        {/* Security Assurance Footer */}
        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-center gap-3 text-[11px] text-neutral-400">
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
