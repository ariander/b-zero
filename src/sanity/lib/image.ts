import createImageUrlBuilder from '@sanity/image-url'
import type { Image } from 'sanity'

import { dataset, projectId } from '../env'

const imageBuilder = createImageUrlBuilder({
    projectId: projectId || '',
    dataset: dataset || '',
})

export const urlFor = (source: Image) => {
    return imageBuilder.image(source)
}

/** Appends Sanity image CDN width, format, and quality params to raw asset URLs (skipping SVGs). */
export function optimizeSanityUrl(url: string, width: number, quality = 80): string {
    if (!url || !url.includes('cdn.sanity.io')) return url
    try {
        const parsed = new URL(url)
        if (parsed.pathname.toLowerCase().endsWith('.svg')) return url
        parsed.searchParams.set('w', String(width))
        parsed.searchParams.set('auto', 'format')
        parsed.searchParams.set('q', String(quality))
        if (!parsed.searchParams.has('fit')) {
            parsed.searchParams.set('fit', 'max')
        }
        return parsed.toString()
    } catch {
        return url
    }
}
