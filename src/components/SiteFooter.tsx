'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'

export function SiteFooterSwitcher({
  defaultFooter,
  webshopFooter,
}: {
  defaultFooter: ReactNode
  webshopFooter: ReactNode
}) {
  const pathname = usePathname()
  return pathname?.startsWith('/webshop') ? webshopFooter : defaultFooter
}
