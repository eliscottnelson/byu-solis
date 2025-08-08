# Retainer Lab Portal

Full-stack Next.js app for doctors to submit retainer cases, track orders, and manage subscriptions.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS
- NextAuth (credentials) for auth
- Prisma + PostgreSQL
- Stripe (subscriptions, billing, payment methods)
- AWS S3 (direct browser uploads of STL files)

## Getting Started
1. Copy envs
```bash
cp .env.example .env
```
2. Fill `.env` with PostgreSQL, NextAuth secret, Stripe, and AWS S3.
3. Install deps
```bash
npm install
```
4. Setup DB and Prisma
```bash
npm run prisma:push
```
5. Run dev server
```bash
npm run dev
```
6. Configure Stripe webhook to `POST /api/stripe/webhook` using the CLI or Dashboard and set `STRIPE_WEBHOOK_SECRET`.

## Routes
- `/` Landing
- `/auth/signin`, `/auth/signup`
- `/dashboard`
- `/cases/new` Submit new case with STL upload
- `/orders` Track orders with filters
- `/subscriptions` Choose/Manage plan
- `/settings` Profile and payment methods

## Notes
- STL files are uploaded directly to S3 via a presigned POST form and stored private.
- Webhook syncs subscription status and invoices.