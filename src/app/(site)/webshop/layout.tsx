import type { Metadata } from 'next'
import { WebshopCartProvider } from '@/components/WebshopCartProvider'
import { WebshopPasswordGate } from '@/components/WebshopPasswordGate'
import { isWebshopUnlocked } from '@/lib/webshop-auth'
import { WEBSHOP_PASSWORD_PROTECTED } from '@/lib/webshop-config'

export const metadata: Metadata = WEBSHOP_PASSWORD_PROTECTED
  ? {
      robots: {
        index: false,
        follow: false,
      },
    }
  : {}

export default async function WebshopLayout({ children }: { children: React.ReactNode }) {
  if (WEBSHOP_PASSWORD_PROTECTED) {
    const unlocked = await isWebshopUnlocked()

    if (!unlocked) {
      return <WebshopPasswordGate />
    }
  }

  return <WebshopCartProvider>{children}</WebshopCartProvider>
}
