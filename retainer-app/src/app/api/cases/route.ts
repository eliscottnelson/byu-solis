import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { retainerType, notes, stlS3Key } = await req.json()
  if (!retainerType || !stlS3Key) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const c = await prisma.case.create({
    data: {
      userId: user.id,
      retainerType,
      notes,
      stlS3Key,
      orders: { create: [{}] } // initial order record in SUBMITTED
    },
    include: { orders: true }
  })

  return NextResponse.json(c)
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const cases = await prisma.case.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, include: { orders: true } })
  return NextResponse.json(cases)
}