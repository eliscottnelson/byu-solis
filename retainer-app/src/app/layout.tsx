import './globals.css'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { Providers } from '@/components/Providers'

export const metadata: Metadata = {
  title: 'Retainer Lab Portal',
  description: 'Submit cases, track orders, and manage subscriptions',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}