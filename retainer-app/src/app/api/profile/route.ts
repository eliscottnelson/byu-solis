import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { profile: true } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  return NextResponse.json(user.profile)
}

export async function PUT(req: Request) {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { profile: true } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  const updated = await prisma.doctorProfile.upsert({
    where: { userId: user.id },
    update: body,
    create: { userId: user.id, clinicName: body.clinicName || user.profile?.clinicName || 'Clinic' }
  })
  return NextResponse.json(updated)
}