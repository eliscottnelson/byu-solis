'use client'

import { Nav } from '@/components/Nav'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewCasePage() {
  const [file, setFile] = useState<File | null>(null)
  const [type, setType] = useState<'CLEAR' | 'BRUX' | 'MIXED'>('CLEAR')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setSubmitting(true)
    // Get presigned URL
    const presignRes = await fetch('/api/upload/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, contentType: file.type || 'application/octet-stream' })
    })
    const { url, fields, key } = await presignRes.json()

    // Direct upload via formData (S3 POST policy)
    const formData = new FormData()
    Object.entries(fields).forEach(([k, v]) => formData.append(k, v as string))
    formData.append('file', file)

    const uploadRes = await fetch(url, { method: 'POST', body: formData })
    if (!uploadRes.ok) {
      setSubmitting(false)
      alert('Upload failed')
      return
    }

    const createRes = await fetch('/api/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ retainerType: type, notes, stlS3Key: key })
    })

    setSubmitting(false)
    if (createRes.ok) router.push('/orders')
    else alert('Failed to submit case')
  }

  return (
    <div>
      <Nav />
      <main className="container max-w-2xl py-8">
        <h1 className="text-2xl font-semibold">Submit a new case</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium">STL file</label>
            <input type="file" accept=".stl" onChange={e => setFile(e.target.files?.[0] ?? null)} required className="mt-1 w-full rounded-md border px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Retainer type</label>
            <select value={type} onChange={e => setType(e.target.value as any)} className="mt-1 w-full rounded-md border px-3 py-2">
              <option value="CLEAR">Clear</option>
              <option value="BRUX">Brux</option>
              <option value="MIXED">Mixed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Notes (optional)</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" rows={4} />
          </div>
          <button disabled={submitting} className="rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600 disabled:opacity-50">{submitting ? 'Submitting...' : 'Submit case'}</button>
        </form>
      </main>
    </div>
  )
}