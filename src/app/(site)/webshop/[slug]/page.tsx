import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/sanity/lib/client'
import { WebshopProductDetail } from '@/components/WebshopProductDetail'

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    return {
      title: 'Produkt ikke funnet - B-Zero Webshop',
      robots: { index: false, follow: false },
    }
  }

  return {
    title: `${product.title} (${product.productCode}) - B-Zero Webshop`,
    description: product.description || `${product.title} til B-Zero.`,
    robots: {
      index: false,
      follow: false,
    },
  }
}

export default async function WebshopProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  return <WebshopProductDetail product={product} />
}
