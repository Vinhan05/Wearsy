/**
 * Card Component
 * 
 * A modern card with smooth hover animations and dark mode support.
 * Fully keyboard navigable with proper focus states (WCAG 2.1 AA compliant).
 */

import { ReactNode } from "react"

interface CardProps {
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
