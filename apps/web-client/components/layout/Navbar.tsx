"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Sparkles, Menu, X, ArrowRight, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";
import { useStylistStore } from "@/lib/store/useStylistStore";
import { useAuthStore } from "@/lib/store/useAuthStore";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const { setBackendStatus } = useStylistStore();
  const { user, isAuthenticated, isCheckingSession, checkSession, logout } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    // Kiểm tra nhanh kết nối Backend
    apiClient.checkHealth().then((health) => {
      setIsOnline(health.online);
      setBackendStatus(health.online);
    });

    // Kiểm tra phiên đăng nhập an toàn
    checkSession();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [setBackendStatus, checkSession]);

  const navLinks = [
    { href: "/", label: "Trang chủ" },
    { href: "/wardrobe", label: "Tủ Đồ Số" },
    { href: "/stylist", label: "AI Stylist" },
  ];

  const isAuthPage = pathname === "/login" || pathname === "/register";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isAuthPage
          ? "bg-[#121215]/95 backdrop-blur-md border-b border-white/10 py-3.5 shadow-lg"
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-6 max-w-5xl flex items-center justify-between">
        {/* Logo - Minimal */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div
            style={{
              width: "32px",
              height: "32px",
              minWidth: "32px",
              minHeight: "32px",
              position: "relative",
            }}
            className="w-8 h-8 rounded-full overflow-hidden border border-gold/40 group-hover:border-gold transition-colors shrink-0 bg-black/40"
          >
            <Image
              src="/assets/images/logo_icon_transparent.png"
              alt="WEARSY"
              width={32}
              height={32}
              style={{ width: "100%", height: "100%", objectFit: "contain", padding: "3px" }}
              priority
            />
          </div>
          <span className="font-heading text-xl font-bold tracking-tight text-white">
            WEARSY<span className="text-gold">.</span>
          </span>
          {/* Subtle Online Dot */}
          <span
            className={`w-2 h-2 rounded-full ${
              isOnline ? "bg-emerald-400" : "bg-gold/60"
            } ml-1`}
            title={isOnline ? "Render Cloud: Kết nối" : "Studio Engine"}
          />
        </Link>

        {/* Navigation - Minimal 3 items */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? "text-gold font-semibold"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* CTA & Auth Area */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/wardrobe"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-gold/40 text-xs text-neutral-200 hover:text-white transition-all"
                title="Vào tủ đồ của bạn"
              >
                <div className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[10px] font-bold">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="max-w-[110px] truncate font-medium">
                  {user.full_name || user.email.split("@")[0]}
                </span>
                {user.is_vip && (
                  <span className="text-[9px] bg-gold/20 text-gold px-1.5 py-0.5 rounded-full font-bold">
                    VIP
                  </span>
                )}
              </Link>
              <button
                onClick={() => logout()}
                className="p-2 text-neutral-400 hover:text-rose-400 transition-colors rounded-lg hover:bg-white/5"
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
                className="text-sm font-medium text-neutral-300 hover:text-gold px-2.5 py-1.5 transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="text-xs font-semibold text-gold border border-gold/40 hover:bg-gold/10 px-3 py-1.5 rounded-full transition-all"
              >
                Đăng ký
              </Link>
            </div>
          )}

          <Button asChild variant="luxury" size="sm" className="px-5">
            <Link href="#ai-lab">
              Thử AI Ngay <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-white/80 p-1"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-obsidian-card border-b border-white/10 px-6 py-5 space-y-3">
          {isAuthenticated && user && (
            <div className="pb-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gold/20 text-gold flex items-center justify-center text-xs font-bold">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-white">{user.full_name || "Thành viên WEARSY"}</p>
                  <p className="text-neutral-400 text-[11px] truncate max-w-[180px]">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium px-2 py-1 rounded bg-rose-950/30 border border-rose-500/20"
              >
                Đăng xuất
              </button>
            </div>
          )}

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm text-neutral-300 hover:text-gold py-1.5"
            >
              {link.label}
            </Link>
          ))}

          {!isAuthenticated && (
            <div className="border-t border-white/10 pt-3 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-neutral-200 hover:text-gold py-1"
              >
                Đăng nhập tài khoản
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-gold font-semibold py-1"
              >
                Tạo tài khoản mới (Đăng ký)
              </Link>
            </div>
          )}

          <Button asChild variant="luxury" size="sm" className="w-full mt-3">
            <Link href="#ai-lab" onClick={() => setMobileMenuOpen(false)}>
              Thử AI Ngay <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
