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
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { LoginSchema, RegisterSchema } from "@/lib/auth/auth-schema";

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "542169574265-god0pmi4siobijlobf42ooiggc41d0cr.apps.googleusercontent.com";

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token?: string;
              error?: string;
              error_description?: string;
            }) => void;
            error_callback?: (err: { type?: string; message?: string }) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleGsiScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR environment"));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          googleScriptPromise = null;
          reject(new Error("Failed to load Google GIS script"));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error("Failed to load Google GIS script"));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

interface LoginFormProps {
  initialMode?: "login" | "register";
}

export function LoginForm({ initialMode = "login" }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams?.get("redirect");
  const redirectTarget = explicitRedirect || "/wardrobe";

  // Xác định mode ban đầu từ URL query (?mode=register) hoặc props
  const queryMode = searchParams?.get("mode") as "login" | "register" | null;
  const [mode, setMode] = useState<"login" | "register">(
    queryMode === "register" || initialMode === "register" ? "register" : "login"
  );

  const {
    login,
    loginWithGoogle,
    register,
    isLoading,
    error,
    fieldErrors,
    clearError,
  } = useAuthStore();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [otp, setOtp] = useState("");
  const [awaitingOtp, setAwaitingOtp] = useState(false);

  // Visibility & Google OAuth states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleClientError, setGoogleClientError] = useState<string | null>(null);

  // Client validation errors
  const [clientErrors, setClientErrors] = useState<Record<string, string | undefined>>({});
  const [authSuccess, setAuthSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Preload Google Identity Services script quietly on mount
  useEffect(() => {
    loadGoogleGsiScript().catch(() => {});
  }, []);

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
    setGoogleClientError(null);
    setClientErrors({});
    setAuthSuccess(false);
    setAwaitingOtp(false);
    setOtp("");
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
      if (awaitingOtp && !/^\d{6}$/.test(otp)) {
        setClientErrors({ otp: "Mã OTP phải gồm 6 chữ số." });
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
    setGoogleClientError(null);

    if (!validateForm()) {
      return;
    }

    if (mode === "login") {
      const res = await login({ email, password, rememberMe, ...(awaitingOtp ? { otp } : {}) });
      if (res.requiresTwoFactor) {
        setAwaitingOtp(true);
        setSuccessMessage("Mã OTP đã được gửi tới email quản trị của bạn.");
        return;
      }
      if (res.success) {
        setAuthSuccess(true);
        setSuccessMessage("Đăng nhập thành công! Chào mừng bạn đến với WEARSY.");
        const destination =
          explicitRedirect ||
          (res.user?.role?.toUpperCase() === "ADMIN" ? "/admin" : "/wardrobe");
        setTimeout(() => {
          router.push(destination);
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

  const handleGoogleLogin = async () => {
    clearError();
    setGoogleClientError(null);
    setClientErrors({});
    setIsGoogleLoading(true);

    try {
      await loadGoogleGsiScript();
    } catch {
      setIsGoogleLoading(false);
      setGoogleClientError(
        "Không thể tải dịch vụ Google Sign-In. Vui lòng kiểm tra kết nối mạng."
      );
      return;
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      setIsGoogleLoading(false);
      setGoogleClientError(
        "Dịch vụ Google Sign-In chưa sẵn sàng. Vui lòng tải lại trang và thử lại."
      );
      return;
    }

    try {
      const tokenClient = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        callback: async (response) => {
          if (response.error || !response.access_token) {
            setIsGoogleLoading(false);
            setGoogleClientError(
              response.error_description ||
                "Đăng nhập Google không thành công. Vui lòng thử lại."
            );
            return;
          }

          const res = await loginWithGoogle(response.access_token);
          setIsGoogleLoading(false);
          if (res.success) {
            setAuthSuccess(true);
            setSuccessMessage(
              "Đăng nhập Google thành công! Đang chuyển hướng vào hệ thống..."
            );
            const destination =
              explicitRedirect ||
              (res.user?.role?.toUpperCase() === "ADMIN" ? "/admin" : "/wardrobe");
            setTimeout(() => {
              router.push(destination);
              router.refresh();
            }, 800);
          }
        },
        error_callback: (err) => {
          setIsGoogleLoading(false);
          if (err?.type === "popup_closed") {
            return;
          }
          if (err?.type === "popup_failed_to_open") {
            setGoogleClientError(
              "Trình duyệt đang chặn cửa sổ bật lên (popup). Vui lòng cho phép popup để đăng nhập Google."
            );
            return;
          }
          setGoogleClientError(
            "Không thể mở cửa sổ đăng nhập Google. Vui lòng thử lại."
          );
        },
      });

      tokenClient.requestAccessToken({ prompt: "select_account" });
    } catch {
      setIsGoogleLoading(false);
      setGoogleClientError(
        "Không thể khởi tạo đăng nhập Google. Vui lòng thử lại."
      );
    }
  };

  const displayError = error || googleClientError;

  return (
    <div className="w-full max-w-[410px] mx-auto">
      {/* 1. Header chuẩn Mobile App: Logo Badge + Wearsy Title */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="text-center mb-4"
      >
        <div className="w-[76px] h-[76px] rounded-full bg-white shadow-[0_4px_16px_rgba(24,24,27,0.08)] border border-neutral-150 flex items-center justify-center p-2.5 mx-auto mb-2">
          <Image
            src="/assets/images/logo_icon.png"
            alt="Wearsy Logo"
            width={52}
            height={52}
            className="object-contain"
            priority
          />
        </div>
        <h1 className="font-heading text-2xl sm:text-[28px] font-black tracking-tight text-[#111827]">
          Wearsy
        </h1>
        <p className="font-sans text-xs font-medium text-[#6B7280] mt-0.5">
          Trợ lý Thời trang & Tủ đồ Thông minh AI
        </p>
      </motion.div>

      {/* 2. Form Card - Nền trắng bo tròn chuẩn Mobile Studio */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-[28px] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-neutral-200/90"
      >
        {/* Tab Switcher: Đăng Nhập / Đăng Ký dạng Pill */}
        <div className="flex p-1 bg-[#F4F4F6] rounded-full mb-4 border border-neutral-200/70">
          <button
            type="button"
            onClick={() => handleSwitchMode("login")}
            className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 cursor-pointer ${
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
            className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 cursor-pointer ${
              mode === "register"
                ? "bg-[#18181B] text-white shadow-sm font-bold"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            Đăng Ký
          </button>
        </div>

        {/* Thông báo lỗi từ server / Google OAuth */}
        <AnimatePresence>
          {displayError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-3.5 overflow-hidden"
            >
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 flex items-start gap-2 text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="leading-relaxed flex-1">
                  <p className="font-semibold text-rose-900">
                    {mode === "login" ? "Đăng nhập thất bại" : "Đăng ký thất bại"}
                  </p>
                  <p className="text-rose-700 mt-0.5">{displayError}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Thông báo thành công */}
          {authSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-3.5 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center gap-2 text-emerald-800 text-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <p className="font-semibold">{successMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form nhập liệu */}
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {/* Họ và Tên (Dành cho Đăng Ký) */}
          {mode === "register" && (
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs font-semibold text-[#111827] block">
                Họ và Tên
              </Label>
              <div className="relative flex items-center">
                <div className="absolute left-3 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none z-10 shadow-xs">
                  <User className="w-3.5 h-3.5" />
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
                  className="pl-[52px] pr-4 h-11 rounded-[22px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all text-sm"
                />
              </div>
              {(clientErrors.name || fieldErrors?.name) && (
                <p className="text-xs text-rose-600 flex items-center gap-1 pl-2">
                  <span>⚠</span> {clientErrors.name || fieldErrors?.name}
                </p>
              )}
            </div>
          )}

          {/* Email field */}
          <div className="space-y-1">
            <Label htmlFor="email" className="text-xs font-semibold text-[#111827] block">
              Email
            </Label>
            <div className="relative flex items-center">
              <div className="absolute left-3 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none z-10 shadow-xs">
                <Mail className="w-3.5 h-3.5" />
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
                className="pl-[52px] pr-4 h-11 rounded-[22px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all text-sm"
              />
            </div>
            {(clientErrors.email || fieldErrors?.email) && (
              <p className="text-xs text-rose-600 flex items-center gap-1 pl-2">
                <span>⚠</span> {clientErrors.email || fieldErrors?.email}
              </p>
            )}
          </div>

          {/* Password field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-semibold text-[#111827]">
                Mật khẩu
              </Label>
              {mode === "login" && (
                <span className="text-[11px] font-medium text-[#6B7280] hover:text-[#18181B] cursor-pointer transition-colors">
                  Quên mật khẩu?
                </span>
              )}
            </div>
            <div className="relative flex items-center">
              <div className="absolute left-3 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none z-10 shadow-xs">
                <Lock className="w-3.5 h-3.5" />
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
                className="pl-[52px] pr-11 h-11 rounded-[22px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all text-sm"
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

          {mode === "login" && awaitingOtp && (
            <div className="space-y-1 rounded-2xl border border-[#e8e1d1] bg-[#fbfaf8] p-4">
              <Label htmlFor="otp" className="text-xs font-semibold text-[#111827] block">Mã OTP quản trị</Label>
              <Input id="otp" inputMode="numeric" autoComplete="one-time-code" placeholder="Nhập 6 chữ số trong email" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} hasError={Boolean(clientErrors.otp)} disabled={isLoading || authSuccess} className="mt-2 h-11 rounded-[22px] bg-white text-center text-sm tracking-[0.35em]" />
              {clientErrors.otp ? <p className="mt-1 text-xs text-rose-600">{clientErrors.otp}</p> : <p className="mt-1 text-[11px] text-[#8c877d]">Mã có hiệu lực trong 5 phút.</p>}
            </div>
          )}

          {/* Confirm Password (Dành cho Đăng Ký) */}
          {mode === "register" && (
            <div className="space-y-1">
              <Label htmlFor="confirmPassword" className="text-xs font-semibold text-[#111827] block">
                Xác nhận Mật khẩu
              </Label>
              <div className="relative flex items-center">
                <div className="absolute left-3 w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-white pointer-events-none z-10 shadow-xs">
                  <Lock className="w-3.5 h-3.5" />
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
                  className="pl-[52px] pr-11 h-11 rounded-[22px] bg-[#F4F4F6] border-neutral-200 text-[#111827] placeholder:text-neutral-400 focus:bg-white focus:border-[#18181B] transition-all text-sm"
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

          {/* Ghi nhớ đăng nhập (Dành cho Đăng nhập) */}
          {mode === "login" && (
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-neutral-300 text-[#18181B] focus:ring-[#18181B] transition"
                />
                <span className="text-xs text-[#6B7280]">
                  Ghi nhớ đăng nhập
                </span>
              </label>
            </div>
          )}

          {/* Nút bấm chính: Màu Đen Obsidian dạng viên thuốc */}
          <button
            type="submit"
            disabled={isLoading || authSuccess}
            className="w-full h-11 mt-2 bg-[#18181B] hover:bg-[#27272A] active:scale-[0.99] text-white font-bold text-sm sm:text-base rounded-full shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>
                  {mode === "login" ? "Đang xác thực..." : "Đang tạo tài khoản..."}
                </span>
              </>
            ) : authSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Thành công</span>
              </>
            ) : (
              <span>{mode === "login" ? "Đăng Nhập" : "Đăng Ký"}</span>
            )}
          </button>
        </form>

        {/* 3. Đường kẻ "Hoặc" */}
        <div className="relative my-3.5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-200" />
          </div>
          <span className="relative bg-white px-3 text-xs font-medium text-[#6B7280]">
            Hoặc
          </span>
        </div>

        {/* 4. Nút đăng nhập Google bo tròn chuẩn Mobile App */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading || isGoogleLoading || authSuccess}
          className="w-full h-11 rounded-full bg-[#F4F4F6] hover:bg-[#ECECEF] active:scale-[0.99] border border-neutral-200/80 flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isGoogleLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#111827]" />
              <span className="text-xs sm:text-sm font-semibold text-[#111827]">
                Đang kết nối Google...
              </span>
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5 shrink-0"
                viewBox="0 0 24 24"
                width="20"
                height="20"
              >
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
              <span className="text-xs sm:text-sm font-semibold text-[#111827]">
                Tiếp tục với Google
              </span>
            </>
          )}
        </button>

        {/* 5. Dòng chuyển đổi chuẩn Mobile App */}
        <div className="mt-3.5 pt-1 text-center">
          {mode === "login" ? (
            <p className="text-xs text-[#6B7280]">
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
            <p className="text-xs text-[#6B7280]">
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
      <div className="text-center mt-3.5">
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
