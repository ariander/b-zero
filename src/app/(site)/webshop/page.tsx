import type { Metadata } from 'next'
import { getProducts } from '@/sanity/lib/client'
import { WebshopClient } from '@/components/WebshopClient'
import { WEBSHOP_PASSWORD_PROTECTED } from '@/lib/webshop-config'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Webshop - B-Zero Racing',
  description: 'Deler, dekk, racing kit, rally kit og utstyr til B-Zero.',
  ...(WEBSHOP_PASSWORD_PROTECTED
    ? {
        robots: {
          index: false,
          follow: false,
        },
      }
    : {}),
}

export default async function WebshopPage() {
  const products = await getProducts()
  return <WebshopClient products={products} />
}
