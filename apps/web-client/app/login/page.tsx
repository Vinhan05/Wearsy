import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Đăng nhập | Wearsy - Smart Wardrobe & Trợ Lý Thời Trang AI",
  description:
    "Đăng nhập tài khoản Wearsy để quản lý tủ đồ số thông minh và nhận gợi ý phối đồ từ trợ lý AI cá nhân hóa.",
};

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center pt-28 sm:pt-32 pb-14 px-4 bg-gradient-to-b from-[#FAFAFA] via-[#F4F4F6] to-[#ECECEF] text-[#111827] overflow-x-hidden">
      <Suspense
        fallback={
          <div className="w-full max-w-[410px] mx-auto h-[460px] bg-white rounded-[28px] shadow-lg flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#18181B]" />
          </div>
        }
      >
        <LoginForm initialMode="login" />
      </Suspense>
    </div>
  );
}
