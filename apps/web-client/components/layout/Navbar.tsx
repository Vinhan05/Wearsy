"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Sparkles, Menu, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";
import { useStylistStore } from "@/lib/store/useStylistStore";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const { setBackendStatus } = useStylistStore();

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

    return () => window.removeEventListener("scroll", handleScroll);
  }, [setBackendStatus]);

  const navLinks = [
    { href: "/", label: "Trang chủ" },
    { href: "/wardrobe", label: "Tủ Đồ Số" },
    { href: "/stylist", label: "AI Stylist" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-black/85 backdrop-blur-md border-b border-white/10 py-3.5 shadow-lg"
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

        {/* CTA - Simple & Focused */}
        <div className="hidden md:flex items-center gap-3">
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
