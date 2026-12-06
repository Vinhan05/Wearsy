"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";
import { useStylistStore } from "@/lib/store/useStylistStore";
import { useAuthStore } from "@/lib/store/useAuthStore";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setBackendStatus } = useStylistStore();
  const { user, isAuthenticated, checkSession, logout } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    apiClient.checkHealth().then((health) => {
      setBackendStatus(health.online);
    });

    checkSession();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [setBackendStatus, checkSession]);

  const navLinks = [
    { href: "/", label: "Trang chủ" },
    { href: "/wardrobe", label: "Tủ Đồ Số" },
    { href: "/stylist", label: "AI Stylist" },
  ];
  const isAdmin = user?.role?.toUpperCase() === "ADMIN";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md border-b border-neutral-200/80 py-3 shadow-sm"
          : "bg-white/80 backdrop-blur-md border-b border-neutral-200/50 py-4"
      }`}
    >
      <div className="container mx-auto px-6 max-w-6xl flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-neutral-200 bg-white shadow-xs shrink-0 flex items-center justify-center p-1 group-hover:border-[#8A6728]/50 transition-colors">
            <Image
              src="/assets/images/logo_icon.png"
              alt="WEARSY"
              width={28}
              height={28}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <span className="font-heading text-xl font-extrabold tracking-tight text-[#111827]">
            WEARSY<span className="text-[#8A6728]">.</span>
          </span>
        </Link>

        {/* Primary Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors ${
                  isActive
                    ? "text-[#18181B] font-semibold"
                    : "text-[#6B7280] hover:text-[#111827] font-medium"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                pathname.startsWith("/admin")
                  ? "border-[#8A6728]/30 bg-[#8A6728]/10 font-semibold text-[#8A6728]"
                  : "border-[#e4dccb] text-[#8A6728] hover:bg-[#f5f0e6]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </nav>

        {/* Auth & Primary CTA */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {user.role?.toUpperCase() === "ADMIN" && (
                <Link
                  href="/admin"
                  className="px-3 py-1.5 rounded-full bg-[#FAF6EE] border border-[#8A6728]/30 hover:border-[#8A6728] text-xs font-bold text-[#8A6728] transition-all"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/wardrobe"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F4F6] border border-neutral-200 hover:border-[#18181B] text-xs text-[#111827] transition-all"
                title="Vào tủ đồ của bạn"
              >
                <div className="w-5 h-5 rounded-full bg-[#18181B] text-white flex items-center justify-center text-[10px] font-bold">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="max-w-[110px] truncate font-medium">
                  {user.full_name || user.email.split("@")[0]}
                </span>
                {user.is_vip && (
                  <span className="text-[9px] bg-[#8A6728]/15 text-[#8A6728] px-1.5 py-0.5 rounded-full font-bold">
                    VIP
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="p-2 text-[#6B7280] hover:text-rose-600 transition-colors rounded-full hover:bg-neutral-100 cursor-pointer"
                title="Đăng xuất"
                aria-label="Đăng xuất an toàn"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="text-sm font-medium text-[#6B7280] hover:text-[#111827] px-3 py-1.5 transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="text-xs font-semibold text-[#111827] border border-neutral-300 hover:border-[#18181B] hover:bg-[#F4F4F6] px-3.5 py-1.5 rounded-full transition-all"
              >
                Đăng ký
              </Link>
            </div>
          )}

          <Button asChild variant="default" size="sm" className="px-5">
            <Link href="/stylist">
              Thử AI Ngay <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-[#111827] p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer"
          aria-label="Mở menu điều hướng"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-200 px-6 py-5 space-y-3 shadow-lg">
          {isAuthenticated && user && (
            <div className="pb-3 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#18181B] text-white flex items-center justify-center text-xs font-bold">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-[#111827]">{user.full_name || "Thành viên WEARSY"}</p>
                  <p className="text-[#6B7280] text-[11px] truncate max-w-[180px]">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          )}

          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-sm py-1.5 ${
                  isActive ? "text-[#111827] font-semibold" : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {isAuthenticated && user?.role?.toUpperCase() === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm py-1.5 text-[#8A6728] font-bold"
            >
              Trang Quản Trị (Admin)
            </Link>
          )}

          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 border-t border-neutral-200 pt-3 text-sm font-semibold ${
                pathname.startsWith("/admin") ? "text-[#8A6728]" : "text-[#6B7280]"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}

          {!isAuthenticated && (
            <div className="border-t border-neutral-200 pt-3 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-[#111827] font-medium py-1"
              >
                Đăng nhập tài khoản
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-[#8A6728] font-semibold py-1"
              >
                Tạo tài khoản mới (Đăng ký)
              </Link>
            </div>
          )}

          <Button asChild variant="default" size="sm" className="w-full mt-3">
            <Link href="/stylist" onClick={() => setMobileMenuOpen(false)}>
              Thử AI Ngay <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
