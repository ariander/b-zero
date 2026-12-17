import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/webshop', '/webshop/'],
    },
    sitemap: 'https://www.bzero.no/sitemap.xml',
  }
}
