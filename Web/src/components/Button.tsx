/**
 * Button Component
 * 
 * Manual implementation - no AI slop
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { animationTokens, shadowTokens, borderRadiusTokens } from '@/lib/design-tokens';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const buttonVariants = {
  primary: 'bg-primary hover:bg-primary-hover text-white',
  secondary: 'bg-secondary hover:bg-secondary-hover text-white',
  success: 'bg-success hover:bg-success-hover text-white',
  warning: 'bg-warning hover:bg-warning-hover text-white',
  danger: 'bg-danger hover:bg-danger-hover text-white',
};

const buttonSizes = {
  xs: 'px-2.5 py-1.5 text-xs',
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-base',
  lg: 'px-6 py-3 text-lg',
};

const buttonRadius = {
  xs: borderRadiusTokens.sm,
  sm: borderRadiusTokens.md,
  md: borderRadiusTokens.md,
  lg: borderRadiusTokens.lg,
};

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading = false, 
  className, 
  disabled,
  ...props 
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      className={cn(
        // Base styles
        'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-normal',
        buttonVariants[variant],
        buttonSizes[size],
        buttonRadius[size],
        shadowTokens.md,
        disabled || isLoading ? 'opacity-60 cursor-not-allowed' : '',
        // Focus states for accessibility
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring',
        className
      )}
      {...props}
    >
      {isLoading && (
        <svg 
          className="w-4 h-4 animate-spin" 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24"
        >
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
