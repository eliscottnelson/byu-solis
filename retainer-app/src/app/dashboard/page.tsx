import { Nav } from '@/components/Nav'
import Link from 'next/link'

export default function DashboardPage() {
  return (
    <div>
      <Nav />
      <main className="container py-8">
        <h1 className="text-2xl font-semibold">Welcome</h1>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link href="/cases/new" className="rounded-lg border p-4 hover:shadow">Submit a new case</Link>
          <Link href="/orders" className="rounded-lg border p-4 hover:shadow">View orders</Link>
          <Link href="/subscriptions" className="rounded-lg border p-4 hover:shadow">Manage subscription</Link>
        </div>
      </main>
    </div>
  )
}