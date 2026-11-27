import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Đăng ký | WEARSY - Smart Wardrobe & Trợ Lý Thời Trang AI",
  description:
    "Tạo tài khoản WEARSY để số hóa tủ đồ, nhận gợi ý outfit chuẩn vóc dáng người Việt và trợ lý thời trang thông minh.",
};

export default function RegisterPage() {
  return (
    <div className="relative min-h-[90vh] flex items-center justify-center py-20 px-4">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(197,168,105,0.12),rgba(255,255,255,0))] -z-10" />

      {/* Decorative grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-10 pointer-events-none" />

      <Suspense
        fallback={
          <div className="w-full max-w-md mx-auto h-[480px] bg-[#121215]/80 border border-white/10 rounded-3xl flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        }
      >
        <LoginForm initialMode="register" />
      </Suspense>
    </div>
  );
}
