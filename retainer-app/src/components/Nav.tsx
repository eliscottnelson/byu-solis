'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/cases/new', label: 'Submit Case' },
  { href: '/orders', label: 'Orders' },
  { href: '/subscriptions', label: 'Subscription' },
  { href: '/billing', label: 'Billing' },
  { href: '/settings', label: 'Settings' }
]

export function Nav() {
  const pathname = usePathname()
  return (
    <nav className="border-b">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/dashboard" className="font-semibold">Retainer Lab</Link>
        <div className="flex items-center gap-6">
          {links.map(l => (
            <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? 'text-brand-600 font-medium' : 'text-gray-700 hover:text-gray-900'}>{l.label}</Link>
          ))}
          <button onClick={() => signOut({ callbackUrl: '/' })} className="rounded-md border px-3 py-1.5 hover:bg-gray-50">Sign out</button>
        </div>
      </div>
    </nav>
  )
}