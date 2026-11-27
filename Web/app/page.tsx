/**
 * Home Page (App Router)
 *
 * Main landing page with navigation to demo.
 */

import Link from "next/link"
import { ReactNode } from "react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-foreground">
              WEARSY<span className="text-primary">.</span>
            </span>
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
              Next.js 14
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/auth?mode=login"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5"
            >
              Đăng nhập
            </Link>
            <Link
              href="/auth?mode=register"
              className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-2 rounded-xl hover:bg-opacity-90 shadow-md transition-all"
            >
              Đăng ký
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center flex-1 flex flex-col justify-center items-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
          Hệ Thống Xác Thực WEARSY
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Bảo mật đa tầng với Bcrypt (12 Rounds), JWT HttpOnly Cookie chống XSS, Rate Limiting chống Brute-Force và Zod Validation 2 lớp.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/auth?mode=login"
            className="inline-flex items-center px-8 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-opacity-90 shadow-lg hover:shadow-primary/25 transition-all duration-300"
          >
            Đăng Nhập Ngay →
          </Link>
          <Link
            href="/auth?mode=register"
            className="inline-flex items-center px-8 py-3.5 bg-card text-foreground border border-border/60 hover:border-primary rounded-xl font-semibold shadow-md transition-all duration-300"
          >
            Đăng Ký Tài Khoản
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center px-6 py-3.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            Xem UI Demo
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card hoverEffect={true}>
            <CardContent className="space-y-4">
              <h3 className="text-lg font-semibold">Smooth Animations</h3>
              <p className="text-muted-foreground">Beautiful transitions and hover effects throughout.</p>
            </CardContent>
          </Card>

          <Card hoverEffect={true}>
            <CardContent className="space-y-4">
              <h3 className="text-lg font-semibold">Dark Mode</h3>
              <p className="text-muted-foreground">Full dark mode support with automatic detection.</p>
            </CardContent>
          </Card>

          <Card hoverEffect={true}>
            <CardContent className="space-y-4">
              <h3 className="text-lg font-semibold">Accessible</h3>
              <p className="text-muted-foreground">WCAG compliant with proper ARIA attributes.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}

function Card({ children, hoverEffect = false }: { children: ReactNode; hoverEffect?: boolean }) {
  return (
    <div 
      className={`bg-card text-card-foreground shadow-lg transition-all duration-300 rounded-xl overflow-hidden ${
        hoverEffect ? "hover:shadow-xl hover:-translate-y-1" : "border border-border/20"
      }`}
    >
      {children}
    </div>
  )
}

function CardContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`p-6 ${className}`}>{children}</div>
}
