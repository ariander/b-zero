import type { Metadata } from 'next'
import { WebshopCartProvider } from '@/components/WebshopCartProvider'
import { WebshopPasswordGate } from '@/components/WebshopPasswordGate'
import { isWebshopUnlocked } from '@/lib/webshop-auth'

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

export default async function WebshopLayout({ children }: { children: React.ReactNode }) {
  const unlocked = await isWebshopUnlocked()

  if (!unlocked) {
    return <WebshopPasswordGate />
  }

  return <WebshopCartProvider>{children}</WebshopCartProvider>
}
