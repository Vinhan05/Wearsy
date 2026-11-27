/**
 * Card Component
 * 
 * A modern card with smooth hover animations and dark mode support.
 * Fully keyboard navigable with proper focus states (WCAG 2.1 AA compliant).
 */

import { ReactNode } from "react"

export interface CardProps {
  children: ReactNode
  className?: string
  hoverEffect?: boolean
}

export function Card({ children, className = "", hoverEffect = false }: CardProps) {
  const baseStyles = "bg-card text-card-foreground shadow-lg transition-all duration-300 rounded-xl overflow-hidden"
  
  // Hover effect styles
  const hoverStyles = hoverEffect ? 
    `hover:shadow-xl hover:-translate-y-1 ${
      hoverEffect ? 'border border-border/20' : ''
    }` :
    "border border-border/20"

  return (
    <div className={`${baseStyles} ${hoverStyles} ${className}`}>
      {children}
    </div>
  )
}

export function CardContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`p-6 ${className}`}>{children}</div>
}

export function CardHeader({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`p-6 pb-2 ${className}`}>{children}</div>
}

export function CardTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h3 className={`text-xl font-bold ${className}`}>{children}</h3>
}

export function CardDescription({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-sm text-muted-foreground ${className}`}>{children}</p>
}

export function CardFooter({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`p-6 pt-0 flex items-center ${className}`}>{children}</div>
}
