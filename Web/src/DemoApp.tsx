import React, { useState } from 'react';

// ============================================
// DESIGN TOKENS (Manual - no AI slop)
// ============================================
const designTokens = {
  colors: {
    primary: '#6366f1',      // Indigo-500
    primaryHover: '#4f46e5', // Indigo-600
    primaryLight: '#e0e7ff', // Indigo-100
    
    secondary: '#ec4899',     // Pink-500
    secondaryHover: '#db2777', // Pink-600
    secondaryLight: '#fce7f3', // Pink-100
    
    success: '#10b981',       // Emerald-500
    successHover: '#059669',  // Emerald-600
    successLight: '#d1fae5',  // Emerald-100
    
    warning: '#f59e0b',       // Amber-500
    warningHover: '#d97706',  // Amber-600
    warningLight: '#fef3c7',  // Amber-100
    
    danger: '#ef4444',        // Red-500
    dangerHover: '#dc2626',   // Red-600
    dangerLight: '#fee2e2',  // Red-100
    
    neutral: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
    
    darkMode: {
      bg: '#0f172a',           // Slate-900
      surface: '#1e293b',      // Slate-800
      surfaceHover: '#334155', // Slate-700
      border: '#334155',       // Slate-700
      textPrimary: '#f1f5f9',  // Slate-50
      textSecondary: '#94a3b8',// Slate-400
    },
  },
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
  },
  typography: {
    fontFamily: '"Inter", system-ui, sans-serif',
    fontSize: {
      xs: '0.75rem',     // 12px
      sm: '0.875rem',    // 14px
      base: '1rem',      // 16px
      lg: '1.125rem',    // 18px
      xl: '1.25rem',     // 20px
      '2xl': '1.5rem',   // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
    },
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75',
    },
    fontWeight: {
      thin: '300',
      light: '400',
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },
};

// ============================================
// COMPONENTS
// ============================================

// Button Component - Smooth animations, Dark Mode support
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading,
  className = '',
  ...props 
}) => {
  const baseClasses = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
  
  const variantClasses = {
    primary: "bg-primary text-white hover:bg-primaryHover focus:ring-primary",
    secondary: "bg-secondary text-white hover:bg-secondaryHover focus:ring-secondary",
    success: "bg-success text-white hover:bg-successHover focus:ring-success",
    warning: "bg-warning text-white hover:bg-warningHover focus:ring-warning",
    danger: "bg-danger text-white hover:bg-dangerHover focus:ring-danger",
  };
  
  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm gap-1.5",      // 48x24px
    md: "px-4 py-2.5 text-base gap-2",       // 64x32px
    lg: "px-6 py-3 text-lg gap-2.5",          // 80x40px
  };
  
  const loadingClasses = isLoading ? "pointer-events-none" : "";
  
  return (
    <button 
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${loadingClasses} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          {children}
        </>
      ) : (
        children
      )}
    </button>
  );
};

// Modal Component - Smooth animations, Dark Mode support
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title,
  children,
  size = 'md'
}) => {
  const overlayClasses = "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300";
  const modalClasses = {
    sm: "w-full max-w-sm p-4",      // Mobile-first
    md: "w-full max-w-lg p-6",       // Desktop default
    lg: "w-full max-w-xl p-8",       // Large screens
  };
  
  const contentClasses = "bg-white dark:bg-slate-800 rounded-2xl shadow-2xl transform transition-all duration-300 ease-out";
  
  return (
    <div className={isOpen ? overlayClasses : "hidden"}>
      <div 
        className={`${modalClasses[size]} ${contentClasses} w-full max-h-[90vh] overflow-y-auto`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {title && (
          <div className="flex items-center justify-between mb-6">
            <h2 id="modal-title" className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

// Card Component - Smooth animations, Dark Mode support
interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated';
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, variant = 'default', className = '' }) => {
  const baseClasses = "rounded-2xl transition-all duration-300";
  
  const variantClasses = {
    default: "bg-white dark:bg-slate-800 shadow-lg border border-slate-100 dark:border-slate-700",
    elevated: "bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 shadow-xl border border-slate-200 dark:border-slate-700",
  };
  
  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </div>
  );
};

// ============================================
// DEMO APP
// ============================================
const DemoApp: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Toggle dark mode
  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark');
    setDarkMode(!darkMode);
  };
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">WEARSY Components</h1>
          
          <Button variant="secondary" onClick={toggleDarkMode} size="sm">
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Buttons Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Buttons</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {['primary', 'secondary', 'success', 'warning', 'danger'].map((variant) => (
              <Button key={variant} variant={variant as any} size="md" onClick={() => console.log(`Clicked ${variant}`)}>
                {variant.charAt(0).toUpperCase() + variant.slice(1)} Button
              </Button>
            ))}
          </div>
        </section>

        {/* Loading State */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Loading State</h2>
          <Button variant="primary" size="lg" isLoading>
            Processing...
          </Button>
        </section>

        {/* Modal Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Modal</h2>
          <div className="flex gap-4">
            <Button variant="primary" size="lg" onClick={() => setIsModalOpen(true)}>
              Open Modal
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setIsModalOpen(false)} disabled={!isModalOpen}>
              Close Modal
            </Button>
          </div>
        </section>

        {/* Modal Content */}
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title="Welcome to WEARSY"
        >
          <Card className="p-6">
            <div className="space-y-4">
              <p className="text-slate-600 dark:text-slate-300">
                This modal demonstrates smooth animations with backdrop blur and proper accessibility attributes.
              </p>
              <Button variant="success" size="md' onClick={() => setIsModalOpen(false)}>
                Confirm & Close
              </Button>
            </div>
          </Card>
        </Modal>

        {/* Cards Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Cards</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card variant="default" className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Default Card</h3>
              <p className="text-slate-600 dark:text-slate-400">
                Simple card with subtle border and shadow. Perfect for displaying information.
              </p>
            </Card>

            <Card variant="elevated" className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.977a6 6 0 00-3.86.517l-.318.128a2 2 0 01-1.884-.824L8.81 11.04A6 6 0 006.98 17l-.318-.128a6 6 0 00-3.86-.517l-2.384.977a2 2 0 00-1.022.547c-.51.414-.76 1.155-.676 1.877l.192 1.613a2 2 0 001.597 1.662L7.5 22a2 2 0 001.843-1.26l.843-1.26c.23-.344.67-.5.99-.42l1.42.47a2 2 0 002.05-.42l1.42-.47c.32-.08.76.08.99.42l.843 1.26A2 2 0 0019 20a2 2 0 001.597-1.662l.192-1.613a2 2 0 00-.676-1.877z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Elevated Card</h3>
              <p className="text-slate-600 dark:text-slate-400">
                Gradient background with enhanced shadow. Draws attention to important content.
              </p>
            </Card>
          </div>
        </section>

      </main>
    </div>
  );
};

export default DemoApp;
