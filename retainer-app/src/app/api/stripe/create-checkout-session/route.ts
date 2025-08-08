import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-06-20' })

const PRICE_MAP: Record<string, string | undefined> = {
  '150': process.env.STRIPE_PRICE_150,
  '200': process.env.STRIPE_PRICE_200,
  '300': process.env.STRIPE_PRICE_300
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { priceCode } = await req.json()
  const priceId = PRICE_MAP[priceCode]
  if (!priceId) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const customerId = await getOrCreateCustomer(user.id, user.email)
  const checkout = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card', 'us_bank_account'],
    line_items: [ { price: priceId, quantity: 1 } ],
    customer: customerId,
    success_url: `${process.env.NEXTAUTH_URL}/subscriptions?success=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/subscriptions?canceled=true`,
  })

  return NextResponse.json({ url: checkout.url })
}

async function getOrCreateCustomer(userId: string, email: string) : Promise<string> {
  const existing = await prisma.user.findUnique({ where: { id: userId } })
  if (existing?.stripeCustomerId) return existing.stripeCustomerId
  const cust = await stripe.customers.create({ email })
  await prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: cust.id } })
  return cust.id
}