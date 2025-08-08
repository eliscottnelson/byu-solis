export { default } from 'next-auth/middleware'

export const config = {
  matcher: ['/dashboard/:path*', '/cases/:path*', '/orders/:path*', '/subscriptions/:path*', '/billing/:path*', '/settings/:path*']
}