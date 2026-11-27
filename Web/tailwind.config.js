/**
 * Tailwind CSS Configuration
 * 
 * Manual implementation - no AI slop
 */

module.exports = {
  content: [
    './src/**/*.tsx',
    './index.html',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        secondary: '#ec4899',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
      },
    },
  },
  plugins: [],
}
