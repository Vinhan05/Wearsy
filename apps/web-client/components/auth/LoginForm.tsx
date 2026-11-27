"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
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
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
        setSuccessMessage("Đăng nhập thành công! Chào mừng bạn đến với WEARSY.");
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
    <div className="w-full max-w-[440px] mx-auto px-4 py-6">
      {/* 1. Logo Badge - Tròn, nền trắng, đổ bóng mềm y như trên App Mobile */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-[105px] h-[105px] rounded-full bg-white shadow-[0_8px_25px_rgba(24,24,27,0.12)] border border-neutral-100 flex items-center justify-center p-3.5 mx-auto mb-4"
      >
        <Image
          src="/assets/images/logo_icon.png"
          alt="Wearsy Logo"
          width={72}
          height={72}
          className="object-contain"
          priority
        />
      </motion.div>

      {/* 2. Tiêu đề thương hiệu chuẩn Mobile App: Outfit Font, đen đậm nét */}
      <div className="text-center mb-7">
        <h1 className="font-heading text-4xl sm:text-[42px] font-black tracking-tight text-[#111827]">
          Wearsy
        </h1>
        <p className="font-sans text-xs sm:text-[13.5px] font-medium text-[#6B7280] mt-1">
          Trợ lý Thời trang & Tủ đồ Thông minh AI
        </p>
      </div>

      {/* 3. Khung Form chính - Container bo góc lớn [32px], nền trắng tinh khôi */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-white rounded-[32px] p-6 sm:p-8 shadow-[0_12px_45px_rgba(24,24,27,0.07)] border border-neutral-150"
      >
        {/* Tab Switcher: Đăng Nhập / Đăng Ký - Dạng Pill bo tròn mềm mại */}
        <div className="flex p-1 bg-[#F4F4F6] rounded-full mb-6 border border-neutral-200/70">
          <button
            type="button"
            onClick={() => handleSwitchMode("login")}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 ${
              mode === "login"
                ? "bg-[#18181B] text-white shadow-sm font-bold"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            Đăng Nhập
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode("register")}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 ${
              mode === "register"
                ? "bg-[#18181B] text-white shadow-sm font-bold"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            Đăng Ký
          </button>
        </div>

        {/* Thông báo lỗi từ máy chủ */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-5 overflow-hidden"
            >
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-start gap-3 text-rose-800">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed flex-1">
                  <p className="font-semibold text-rose-900">
                    {mode === "login" ? "Đăng nhập thất bại" : "Đăng ký thất bại"}
                  </p>
                  <p className="text-rose-700 mt-0.5">{error}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Thông báo thành công */}
          {authSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-5 bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center gap-3 text-emerald-800"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-xs font-semibold">{successMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form nhập liệu */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Trường Họ và Tên (Dành cho Đăng Ký) */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-[14px] font-semibold text-[#111827] block">
                Họ và Tên
              </Label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none">
                  <User className="w-4 h-4" />
                </div>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (clientErrors.name) {
                      setClientErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  hasError={Boolean(clientErrors.name || fieldErrors?.name)}
                  disabled={isLoading || authSuccess}
                  className="pl-13 h-13.5 rounded-[24px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all"
                />
              </div>
              {(clientErrors.name || fieldErrors?.name) && (
                <p className="text-xs text-rose-600 flex items-center gap-1 pl-2">
                  <span>⚠</span> {clientErrors.name || fieldErrors?.name}
                </p>
              )}
            </div>
          )}

          {/* Trường Email (Dùng chung) */}
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-[14px] font-semibold text-[#111827] block">
              Email
            </Label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none">
                <Mail className="w-4 h-4" />
              </div>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="Nhập email của bạn"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (clientErrors.email) {
                    setClientErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                hasError={Boolean(clientErrors.email || fieldErrors?.email)}
                disabled={isLoading || authSuccess}
                className="pl-13 h-13.5 rounded-[24px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all"
              />
            </div>
            {(clientErrors.email || fieldErrors?.email) && (
              <p className="text-xs text-rose-600 flex items-center gap-1 pl-2">
                <span>⚠</span> {clientErrors.email || fieldErrors?.email}
              </p>
            )}
          </div>

          {/* Trường Mật khẩu (Dùng chung) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-[14px] font-semibold text-[#111827]">
                Mật khẩu
              </Label>
              {mode === "login" && (
                <span className="text-[12px] font-medium text-[#6B7280] hover:text-[#18181B] cursor-pointer transition-colors">
                  Quên mật khẩu?
                </span>
              )}
            </div>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none">
                <Lock className="w-4 h-4" />
              </div>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (clientErrors.password) {
                    setClientErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                hasError={Boolean(clientErrors.password || fieldErrors?.password)}
                disabled={isLoading || authSuccess}
                className="pl-13 pr-11 h-13.5 rounded-[24px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-neutral-400 hover:text-[#111827] transition-colors p-1"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {(clientErrors.password || fieldErrors?.password) && (
              <p className="text-xs text-rose-600 flex items-center gap-1 pl-2">
                <span>⚠</span> {clientErrors.password || fieldErrors?.password}
              </p>
            )}
          </div>

          {/* Trường Xác nhận Mật khẩu (Dành cho Đăng Ký) */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-[14px] font-semibold text-[#111827] block">
                Xác nhận Mật khẩu
              </Label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (clientErrors.confirmPassword) {
                      setClientErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                  hasError={Boolean(clientErrors.confirmPassword || fieldErrors?.confirmPassword)}
                  disabled={isLoading || authSuccess}
                  className="pl-13 pr-11 h-13.5 rounded-[24px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 text-neutral-400 hover:text-[#111827] transition-colors p-1"
                  aria-label={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {(clientErrors.confirmPassword || fieldErrors?.confirmPassword) && (
                <p className="text-xs text-rose-600 flex items-center gap-1 pl-2">
                  <span>⚠</span> {clientErrors.confirmPassword || fieldErrors?.confirmPassword}
                </p>
              )}
            </div>
          )}

          {/* Ghi nhớ đăng nhập (Dành cho Đăng Nhập) */}
          {mode === "login" && (
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-300 text-[#18181B] focus:ring-[#18181B] transition"
                />
                <span className="text-xs text-[#6B7280]">
                  Ghi nhớ đăng nhập
                </span>
              </label>
            </div>
          )}

          {/* Nút bấm chính: Màu Đen Obsidian bo tròn dạng viên thuốc (Pill Button 56px) */}
          <button
            type="submit"
            disabled={isLoading || authSuccess}
            className="w-full h-14 mt-4 bg-[#18181B] hover:bg-[#27272A] active:scale-[0.99] text-white font-bold text-[16px] rounded-full shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-white" />
                <span>
                  {mode === "login" ? "Đang xác thực..." : "Đang tạo tài khoản..."}
                </span>
              </>
            ) : authSuccess ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Thành công</span>
              </>
            ) : (
              <span>{mode === "login" ? "Đăng Nhập" : "Đăng Ký"}</span>
            )}
          </button>
        </form>

        {/* 4. Đường kẻ "Hoặc" giống hệt Mobile App */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-200" />
          </div>
          <span className="relative bg-white px-4 text-xs font-medium text-[#6B7280]">
            Hoặc
          </span>
        </div>

        {/* 5. Nút đăng nhập Google bo tròn chuẩn Mobile App */}
        <button
          type="button"
          onClick={() => {
            setEmail("demo@wearsy.app");
            setPassword("Wearsy123@");
          }}
          className="w-full h-14 rounded-full bg-[#F4F4F6] hover:bg-[#ECECEF] active:scale-[0.99] border border-neutral-200/80 flex items-center justify-center gap-3 transition-colors cursor-pointer"
        >
          {/* Google Logo SVG đa màu chính xác */}
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span className="text-sm font-semibold text-[#111827]">
            Tiếp tục với Google
          </span>
        </button>

        {/* Tài khoản thử nghiệm nhanh */}
        {mode === "login" && (
          <div className="mt-5 pt-3 border-t border-neutral-100 text-center">
            <p className="text-[11px] text-[#6B7280] mb-2 font-medium">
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
                className="px-3 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[11px] text-[#111827] font-medium transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-amber-600" /> demo@wearsy.app
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@wearsy.app");
                  setPassword("AdminWearsy123@");
                  setClientErrors({});
                }}
                className="px-3 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[11px] text-[#111827] font-medium transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3 h-3 text-blue-600" /> admin@wearsy.app
              </button>
            </div>
          </div>
        )}

        {/* 6. Dòng chuyển đổi giống hệt Mobile App: "Chưa có tài khoản Wearsy? - Đăng ký ngay" */}
        <div className="mt-6 pt-2 text-center">
          {mode === "login" ? (
            <p className="text-xs sm:text-[13px] text-[#6B7280]">
              Chưa có tài khoản Wearsy? -{" "}
              <button
                type="button"
                onClick={() => handleSwitchMode("register")}
                className="text-[#18181B] font-bold hover:underline cursor-pointer"
              >
                Đăng ký ngay
              </button>
            </p>
          ) : (
            <p className="text-xs sm:text-[13px] text-[#6B7280]">
              Đã có tài khoản Wearsy? -{" "}
              <button
                type="button"
                onClick={() => handleSwitchMode("login")}
                className="text-[#18181B] font-bold hover:underline cursor-pointer"
              >
                Đăng nhập ngay
              </button>
            </p>
          )}
        </div>
      </motion.div>

      {/* Nút quay lại trang chủ */}
      <div className="text-center mt-5">
        <Link
          href="/"
          className="text-xs text-[#6B7280] hover:text-[#111827] transition-colors"
        >
          ← Quay lại Trang chủ
        </Link>
      </div>
    </div>
  );
}
