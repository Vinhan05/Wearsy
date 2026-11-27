/**
 * Root Layout
 * 
 * Main layout with dark mode support and metadata.
 */

import { ReactNode } from "react"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>UI Components - Modern Tailwind CSS Library</title>
        <meta name="description" content="Modern, accessible UI components built with Tailwind CSS and smooth animations." />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}
