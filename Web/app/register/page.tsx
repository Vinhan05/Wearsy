import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Đăng ký | Wearsy - Smart Wardrobe",
  description: "Tạo tài khoản Wearsy mới để số hóa tủ đồ và nhận gợi ý phong cách.",
};

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center py-16 px-4 bg-gradient-to-b from-[#FAFAFA] via-[#F4F4F6] to-[#EAEAEF] text-[#111827] overflow-hidden">
      <Suspense
        fallback={
          <div className="w-full max-w-[440px] mx-auto h-[560px] bg-white rounded-[32px] shadow-lg flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#18181B]" />
          </div>
        }
      >
        <AuthForm initialMode="register" />
      </Suspense>
    </div>
  );
}
