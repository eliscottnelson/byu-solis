import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-06-20' })

export async function POST() {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const customerId = user.stripeCustomerId || (await getOrCreateCustomer(user.id, user.email))
  const portal = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXTAUTH_URL}/subscriptions`
  })
  return NextResponse.json({ url: portal.url })
}

async function getOrCreateCustomer(userId: string, email: string) : Promise<string> {
  const existing = await prisma.user.findUnique({ where: { id: userId } })
  if (existing?.stripeCustomerId) return existing.stripeCustomerId
  const cust = await stripe.customers.create({ email })
  await prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: cust.id } })
  return cust.id
}