import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  const sig = (req.headers as any).get('stripe-signature') as string | null
  const body = await req.text()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 })

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-06-20' })
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig!, secret)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id
      const user = await prisma.user.findFirst({ where: { stripeCustomerId: customerId } })
      if (user) {
        const price = sub.items.data[0]?.price
        const tier = price?.lookup_key || price?.nickname || price?.id || 'unknown'
        await prisma.subscription.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            stripeSubscriptionId: sub.id,
            tier: String(tier),
            unitLimit: parseTierUnits(tier),
            pricePerUnitCents: price?.unit_amount || 0,
            active: sub.status === 'active' || sub.status === 'trialing',
            currentPeriodStart: new Date(sub.current_period_start * 1000),
            currentPeriodEnd: new Date(sub.current_period_end * 1000)
          },
          update: {
            stripeSubscriptionId: sub.id,
            tier: String(tier),
            unitLimit: parseTierUnits(tier),
            pricePerUnitCents: price?.unit_amount || 0,
            active: sub.status === 'active' || sub.status === 'trialing',
            currentPeriodStart: new Date(sub.current_period_start * 1000),
            currentPeriodEnd: new Date(sub.current_period_end * 1000)
          }
        })
      }
      break
    }
    case 'invoice.created':
    case 'invoice.finalized': {
      const inv = event.data.object as Stripe.Invoice
      const customerId = typeof inv.customer === 'string' ? inv.customer : inv.customer?.id
      if (!customerId) break
      const user = await prisma.user.findFirst({ where: { stripeCustomerId: customerId } })
      if (user) {
        await prisma.invoice.upsert({
          where: { stripeInvoiceId: inv.id },
          create: {
            userId: user.id,
            stripeInvoiceId: inv.id,
            amountDueCents: inv.amount_due ?? 0,
            status: inv.status ?? 'open'
          },
          update: {
            amountDueCents: inv.amount_due ?? 0,
            status: inv.status ?? 'open'
          }
        })
      }
      break
    }
  }

  return new NextResponse(null, { status: 200 })
}

function parseTierUnits(tier: string | null | undefined): number {
  const s = String(tier || '')
  if (s.includes('150')) return 150
  if (s.includes('200')) return 200
  if (s.includes('300')) return 300
  return 0
}