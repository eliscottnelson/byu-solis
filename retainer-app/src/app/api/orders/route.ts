import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') as any | null
  const from = searchParams.get('from')
  const to = searchParams.get('to')

  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const createdAt: any = {}
  if (from) createdAt.gte = new Date(from)
  if (to) {
    const d = new Date(to)
    d.setDate(d.getDate() + 1)
    createdAt.lt = d
  }

  const orders = await prisma.order.findMany({
    where: {
      case: { userId: user.id },
      ...(status ? { status } : {}),
      ...(from || to ? { createdAt } : {})
    },
    orderBy: { createdAt: 'desc' },
    include: { case: true }
  })
  return NextResponse.json(orders)
}