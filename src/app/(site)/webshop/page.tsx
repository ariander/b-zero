import type { Metadata } from 'next'
import { getProducts } from '@/sanity/lib/client'
import { WebshopClient } from '@/components/WebshopClient'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Webshop - B-Zero Racing',
  description: 'Deler, dekk, racing kit, rally kit og utstyr til B-Zero.',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function WebshopPage() {
  const products = await getProducts()
  return <WebshopClient products={products} />
}
