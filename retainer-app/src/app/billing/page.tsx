'use client'

import { Nav } from '@/components/Nav'
import { useEffect, useState } from 'react'

type Invoice = { id: string; stripeInvoiceId: string; amountDueCents: number; status: string; createdAt: string }

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  useEffect(() => { fetch('/api/billing/invoices').then(r => r.json()).then(setInvoices) }, [])
  return (
    <div>
      <Nav />
      <main className="container py-8">
        <h1 className="text-2xl font-semibold">Billing history</h1>
        <div className="mt-6 overflow-hidden rounded-md border">
          <table className="min-w-full divide-y">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium">Date</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Invoice</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Amount</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {invoices.map(i => (
                <tr key={i.id}>
                  <td className="px-4 py-2 text-sm">{new Date(i.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-2 text-sm">{i.stripeInvoiceId}</td>
                  <td className="px-4 py-2 text-sm">${(i.amountDueCents / 100).toFixed(2)}</td>
                  <td className="px-4 py-2 text-sm">{i.status}</td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-600">No invoices found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}