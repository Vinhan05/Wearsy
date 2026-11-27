/**
 * Modal Component
 * 
 * Manual implementation - no AI slop
 */

'use client';

import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { animationTokens, shadowTokens, borderRadiusTokens } from '@/lib/design-tokens';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const modalSizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

export function Modal({ isOpen, onClose, title, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center',
        animationTokens.duration.fast,
        'bg-black/40 backdrop-blur-sm animate-fade-in'
      )}
      onClick={onClose}
    >
      <div 
        className={cn(
          'relative w-full mx-auto max-w-lg bg-white dark:bg-slate-800',
          animationTokens.duration.fast,
          'animate-slide-up',
          shadowTokens.xl,
          borderRadiusTokens.lg
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button 
          type="button"
          className={cn(
            'absolute top-3 right-3 w-8 h-8 rounded-full',
            animationTokens.duration.fast,
            'hover:bg-slate-100 dark:hover:bg-slate-700',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          )}
          onClick={onClose}
        >
          <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Title */}
        {title && (
          <h2 className={cn(
            'text-xl font-semibold text-slate-900 dark:text-white',
            animationTokens.duration.fast,
            'animate-fade-in'
          )}>
            {title}
          </h2>
        )}

        {/* Content */}
        <div className={cn(
          'p-6',
          animationTokens.duration.normal,
          'animate-scale-in'
        )}>
          {children}
        </div>
      </div>
    </div>
  );
}
