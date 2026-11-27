/**
 * Utility Functions
 * 
 * Manual implementation - no AI slop
 */

import { type ClassValue, clsx } from 'clsx';

/**
 * Merge classes with optional values
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
