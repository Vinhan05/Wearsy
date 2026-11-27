/**
 * Home Page (App Router)
 *
 * Main landing page with navigation to demo.
 */

import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <section className="container mx-auto px-6 py-24 text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
          UI Components
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Modern, accessible components built with Tailwind CSS and smooth animations.
        </p>
        <Link href="/demo" className="inline-flex items-center px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-opacity-90 transition-all duration-³00">
          View Demo
        </Link>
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

function CardContent({ children }: { children: ReactNode }) {
  return <div className="p-6">{children}</div>
}
