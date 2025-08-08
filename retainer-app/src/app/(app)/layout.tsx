import { ReactNode } from 'react'
import { Nav } from '@/components/Nav'

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <Nav />
      {children}
    </div>
  )
}