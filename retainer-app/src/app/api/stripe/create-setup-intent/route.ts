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
  const customerId = await getOrCreateCustomer(user.id, user.email)
  const si = await stripe.setupIntents.create({
    customer: customerId,
    payment_method_types: ['card', 'us_bank_account'],
    payment_method_options: {
      us_bank_account: { verification_method: 'microdeposits' }
    }
  })
  return NextResponse.json(si)
}

async function getOrCreateCustomer(userId: string, email: string) : Promise<string> {
  const existing = await prisma.user.findUnique({ where: { id: userId } })
  if (existing?.stripeCustomerId) return existing.stripeCustomerId
  const cust = await stripe.customers.create({ email })
  await prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: cust.id } })
  return cust.id
}