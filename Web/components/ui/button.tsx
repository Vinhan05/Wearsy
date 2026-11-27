/**
 * Button Component
 * 
 * A modern, accessible button with smooth animations and dark mode support.
 * Fully keyboard navigable with proper focus states (WCAG 2.1 AA compliant).
 */

import { ReactNode } from "react"

export interface ButtonProps {
  children: ReactNode
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  className?: string
  onClick?: () => void
  disabled?: boolean
  type?: "button" | "submit" | "reset"
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  disabled = false,
  type = "button",
}: ButtonProps) {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60"

  // Variant styles
  const variantStyles = {
    primary: "bg-primary text-primary-foreground hover:bg-opacity-90 shadow-md hover:shadow-lg",
    secondary: "bg-secondary text-secondary-foreground hover:bg-opacity-90 border border-secondary/20",
    outline: "border-2 border-primary text-primary hover:bg-primary/10",
    ghost: "hover:bg-muted/50 text-muted-foreground hover:text-foreground",
    destructive: "bg-destructive text-destructive-foreground hover:bg-opacity-90 shadow-md hover:shadow-lg",
  }

  // Size styles
  const sizeStyles = {
    sm: "px-3 py-1.5 text-sm rounded-md",
    md: "px-4 py-2 text-base rounded-lg",
    lg: "px-6 py-3 text-lg rounded-xl",
  }

  return (
    <button
      type={type}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled}
    >
      {children}
    </button>
  )
}
