'use client'

import { Nav } from '@/components/Nav'
import { useEffect, useState } from 'react'

type Order = {
  id: string
  status: 'SUBMITTED' | 'IN_PRODUCTION' | 'SHIPPED'
  createdAt: string
  trackingNumber?: string | null
  case: { id: string, retainerType: 'CLEAR' | 'BRUX' | 'MIXED' }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [status, setStatus] = useState<string>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    fetch('/api/orders?' + params.toString()).then(r => r.json()).then(setOrders)
  }, [status, from, to])

  return (
    <div>
      <Nav />
      <main className="container py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h1 className="text-2xl font-semibold">Orders</h1>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-sm font-medium">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-md border px-3 py-2">
                <option value="">All</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="IN_PRODUCTION">In production</option>
                <option value="SHIPPED">Shipped</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">From</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="rounded-md border px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">To</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)} className="rounded-md border px-3 py-2" />
            </div>
          </div>
        </div>
        <ul className="mt-6 divide-y rounded-md border">
          {orders.map(o => (
            <li key={o.id} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Order {o.id.slice(0, 8)}</p>
                  <p className="text-sm text-gray-600">Type: {o.case.retainerType} • Placed {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{o.status.replace('_', ' ')}</span>
                  {o.trackingNumber && <p className="text-sm text-gray-600">Tracking: {o.trackingNumber}</p>}
                </div>
              </div>
            </li>
          ))}
          {orders.length === 0 && (
            <li className="p-6 text-center text-gray-600">No orders found</li>
          )}
        </ul>
      </main>
    </div>
  )
}