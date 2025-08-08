import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="container py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight">Retainer Lab Portal</h1>
        <p className="mt-4 text-gray-600">Submit cases, track orders, and manage your subscription.</p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/auth/signup" className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">Sign up</Link>
          <Link href="/auth/signin" className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50">Sign in</Link>
        </div>
      </div>
    </main>
  )
}