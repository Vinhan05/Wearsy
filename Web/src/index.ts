/**
 * WEARSY Components & Types
 * 
 * Manual implementation - no AI slop
 */

// ============================================
 * TYPES
 * ============================================

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated';
  className?: string;
}

// ============================================
 * COMPONENTS
 * ============================================

import { Button } from './components/Button';
import { Modal } from './components/Modal';
import { Card } from './components/Card';

export { Button, Modal, Card };
