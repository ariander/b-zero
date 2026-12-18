import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import { getProductBySlug } from '@/sanity/lib/client'
import { WebshopProductDetail } from '@/components/WebshopProductDetail'
import { WEBSHOP_PASSWORD_PROTECTED } from '@/lib/webshop-config'

export const revalidate = 3600

// Merk: generateStaticParams kan ikke være eksportert så lenge WebshopLayout bruker cookies()
// for passordbeskyttelse (det utløser DYNAMIC_SERVER_USAGE på Next.js 16).
// Når WEBSHOP_PASSWORD_PROTECTED settes til false, caches produktsidene automatisk via ISR (revalidate = 3600).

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
      ...(WEBSHOP_PASSWORD_PROTECTED ? { robots: { index: false, follow: false } } : {}),
    }
  }

  return {
    title: `${product.title} (${product.productCode}) - B-Zero Webshop`,
    description: product.description || `${product.title} til B-Zero.`,
    ...(WEBSHOP_PASSWORD_PROTECTED
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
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

  const descriptionContent = product.description ? (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
      {product.description}
    </ReactMarkdown>
  ) : null

  return <WebshopProductDetail product={product} descriptionContent={descriptionContent} />
}
