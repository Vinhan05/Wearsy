import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Đăng ký | Wearsy - Smart Wardrobe & Trợ Lý Thời Trang AI",
  description:
    "Tạo tài khoản Wearsy để số hóa tủ đồ, nhận gợi ý outfit chuẩn vóc dáng người Việt và trợ lý thời trang thông minh.",
};

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center py-20 px-4 bg-gradient-to-b from-[#FAFAFA] via-[#F4F4F6] to-[#EAEAEF] text-[#111827] overflow-hidden">
      {/* Soft studio ambient light */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[550px] bg-white/70 rounded-full blur-3xl pointer-events-none -z-10" />

      <Suspense
        fallback={
          <div className="w-full max-w-[440px] mx-auto h-[560px] bg-white rounded-[32px] shadow-lg flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#18181B]" />
          </div>
        }
      >
        <LoginForm initialMode="register" />
      </Suspense>
    </div>
  );
}
