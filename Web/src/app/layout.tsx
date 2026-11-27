/**
 * Root Layout
 * 
 * Manual implementation - no AI slop
 */

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WEARSY Components',
  description: 'UI component library with Tailwind CSS, animations, and Dark Mode support.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
