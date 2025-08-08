'use client'

import { Nav } from '@/components/Nav'
import { useEffect, useState } from 'react'

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>({ clinicName: '', phoneNumber: '' })

  useEffect(() => {
    fetch('/api/profile').then(r => r.json()).then(setProfile)
  }, [])

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) })
    alert('Saved')
  }

  async function addPaymentMethod() {
    const res = await fetch('/api/stripe/create-setup-intent', { method: 'POST' })
    const data = await res.json()
    alert('Use client-side Stripe Elements to complete setup. Client secret: ' + data.client_secret)
  }

  return (
    <div>
      <Nav />
      <main className="container max-w-2xl py-8">
        <h1 className="text-2xl font-semibold">Account settings</h1>
        <form onSubmit={saveProfile} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium">Clinic name</label>
            <input value={profile.clinicName || ''} onChange={e => setProfile({ ...profile, clinicName: e.target.value })} className="mt-1 w-full rounded-md border px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Phone number</label>
            <input value={profile.phoneNumber || ''} onChange={e => setProfile({ ...profile, phoneNumber: e.target.value })} className="mt-1 w-full rounded-md border px-3 py-2" />
          </div>
          <button className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600">Save</button>
        </form>

        <div className="mt-10">
          <h2 className="text-lg font-semibold">Payment methods</h2>
          <p className="mt-2 text-sm text-gray-600">Add a card or bank account via Stripe</p>
          <button onClick={addPaymentMethod} className="mt-4 rounded-md border px-4 py-2 hover:bg-gray-50">Add payment method</button>
        </div>
      </main>
    </div>
  )
}