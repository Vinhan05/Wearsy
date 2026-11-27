/**
 * Card Component
 * 
 * Manual implementation - no AI slop
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { animationTokens, shadowTokens, borderRadiusTokens } from '@/lib/design-tokens';

interface CardProps {
  variant?: 'default' | 'elevated';
  children: React.ReactNode;
}

const cardVariants = {
  default: '',
  elevated: 'bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900',
};

export function Card({ variant = 'default', children }: CardProps) {
  return (
    <div 
      className={cn(
        'rounded-xl transition-all duration-normal',
        cardVariants[variant],
        shadowTokens.md,
        borderRadiusTokens.lg,
        // Hover animation for elevated variant
        variant === 'elevated' ? 
          'hover:shadow-lg hover:-translate-y-1 cursor-pointer' : ''
      )}
    >
      {children}
    </div>
  );
}
