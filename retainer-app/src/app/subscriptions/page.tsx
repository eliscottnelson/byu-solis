'use client'

import { Nav } from '@/components/Nav'
import { useEffect, useState } from 'react'

const PLANS = [
  { code: '150', units: 150, price: 35, priceIdEnv: 'STRIPE_PRICE_150' },
  { code: '200', units: 200, price: 30, priceIdEnv: 'STRIPE_PRICE_200' },
  { code: '300', units: 300, price: 28, priceIdEnv: 'STRIPE_PRICE_300' },
]

export default function SubscriptionsPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [managing, setManaging] = useState(false)

  async function startCheckout(priceCode: string) {
    setLoading(priceCode)
    const res = await fetch('/api/stripe/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceCode })
    })
    const data = await res.json()
    setLoading(null)
    if (data?.url) window.location.href = data.url
  }

  async function openPortal() {
    setManaging(true)
    const res = await fetch('/api/stripe/portal', { method: 'POST' })
    const data = await res.json()
    setManaging(false)
    if (data?.url) window.location.href = data.url
  }

  return (
    <div>
      <Nav />
      <main className="container py-8">
        <h1 className="text-2xl font-semibold">Subscription plans</h1>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PLANS.map(plan => (
            <div key={plan.code} className="rounded-lg border p-6">
              <h2 className="text-lg font-semibold">{plan.units} units / month</h2>
              <p className="mt-1 text-3xl font-bold">${plan.price}<span className="text-base font-normal text-gray-600">/unit</span></p>
              <p className="mt-2 text-sm text-gray-600">Unit limit: {plan.units}</p>
              <button onClick={() => startCheckout(plan.code)} disabled={loading === plan.code} className="mt-4 w-full rounded-md bg-brand-500 py-2 text-white hover:bg-brand-600 disabled:opacity-50">{loading === plan.code ? 'Redirecting...' : 'Choose plan'}</button>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <button onClick={openPortal} disabled={managing} className="rounded-md border px-4 py-2 hover:bg-gray-50 disabled:opacity-50">Manage subscription</button>
        </div>
      </main>
    </div>
  )
}