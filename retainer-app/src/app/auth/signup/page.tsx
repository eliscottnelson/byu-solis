'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [clinicName, setClinicName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, clinicName })
    })
    setLoading(false)
    if (res.ok) {
      router.push('/auth/signin')
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data?.error ?? 'Unable to sign up')
    }
  }

  return (
    <main className="container max-w-md py-16">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">Clinic name</label>
          <input value={clinicName} onChange={e => setClinicName(e.target.value)} required className="mt-1 w-full rounded-md border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" required className="mt-1 w-full rounded-md border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" required className="mt-1 w-full rounded-md border px-3 py-2" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} type="submit" className="w-full rounded-md bg-brand-500 py-2 font-medium text-white hover:bg-brand-600 disabled:opacity-50">{loading ? 'Creating...' : 'Sign up'}</button>
      </form>
      <p className="mt-4 text-sm">Already have an account? <Link href="/auth/signin" className="text-brand-600 hover:underline">Sign in</Link></p>
    </main>
  )
}