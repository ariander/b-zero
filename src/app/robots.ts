import { MetadataRoute } from 'next'
import { WEBSHOP_PASSWORD_PROTECTED } from '@/lib/webshop-config'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      ...(WEBSHOP_PASSWORD_PROTECTED ? { disallow: ['/webshop', '/webshop/'] } : {}),
    },
    sitemap: 'https://www.bzero.no/sitemap.xml',
  }
}
