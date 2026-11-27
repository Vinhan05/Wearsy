import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Đăng ký Tài khoản | WEARSY - Smart Wardrobe",
  description: "Tạo tài khoản WEARSY mới để trải nghiệm trợ lý thời trang AI.",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10 flex items-center justify-center p-4 py-12 md:py-20">
      <Suspense
        fallback={
          <div className="w-full max-w-md mx-auto h-[460px] bg-card/80 border border-border/40 rounded-3xl flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        }
      >
        <AuthForm initialMode="register" />
      </Suspense>
    </div>
  );
}
