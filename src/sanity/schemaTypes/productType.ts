import { defineField, defineType } from 'sanity'

export const productType = defineType({
    name: 'product',
    title: 'Webshop',
    type: 'document',
    fields: [
        defineField({
            name: 'productCode',
            title: 'Produktkode (Fiken)',
            type: 'string',
            description: 'F.eks. BZ-1001. Brukes også som URL-slug. (10xx=deler, 20xx=spesial, 30xx=brukt, 40xx=ECU, 50xx=biler)',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'slug',
            title: 'Slug (URL)',
            type: 'slug',
            options: {
                source: 'productCode',
                maxLength: 64,
                slugify: (input: string) =>
                    input
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9-]+/g, '-')
                        .replace(/^-|-$/g, ''),
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'title',
            title: 'Produktnavn',
            type: 'string',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'price',
            title: 'Pris inkl. 25 % MVA (NOK)',
            type: 'number',
            validation: (rule) => rule.required().min(0),
        }),
        defineField({
            name: 'discipline',
            title: 'Gren',
            type: 'string',
            options: {
                list: [
                    { title: 'Racing og rally', value: 'both' },
                    { title: 'Racing', value: 'racing' },
                    { title: 'Rally', value: 'rally' },
                ],
                layout: 'radio',
            },
            initialValue: 'both',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'categories',
            title: 'Kategorier',
            type: 'array',
            of: [{ type: 'string' }],
            options: {
                list: [
                    { title: 'Dekk', value: 'dekk' },
                    { title: 'Motor', value: 'motor-drivverk' },
                    { title: 'Understell', value: 'understell-bremser' },
                    { title: 'Racing kit', value: 'racing-kit' },
                    { title: 'Rally kit', value: 'rally-kit' },
                    { title: 'Brukte deler', value: 'brukte-deler' },
                    { title: 'ECU', value: 'ecu-map' },
                    { title: 'Biler', value: 'biler' },
                ],
            },
            validation: (rule) => rule.required().min(1),
        }),
        defineField({
            name: 'inStock',
            title: 'På lager',
            type: 'boolean',
            initialValue: true,
        }),
        defineField({
            name: 'stockCount',
            title: 'Antall på lager',
            type: 'number',
            description: 'Valgfritt',
        }),
        defineField({
            name: 'defaultQuantity',
            title: 'Standardantall ved kjøp',
            type: 'number',
            description: 'Hvis feltet står tomt, er standardantallet 1. Fyll inn f.eks. 3 for tennplugger eller 2 for par-deler.',
            initialValue: 1,
            validation: (rule) => rule.min(1).integer(),
        }),
        defineField({
            name: 'salesCount',
            title: 'Antall solgt',
            type: 'number',
            description: 'Brukes for sortering etter popularitet. Oppdateres automatisk ved kjøp.',
            initialValue: 0,
            validation: (rule) => rule.min(0).integer(),
        }),
        defineField({
            name: 'images',
            title: 'Produktbilder',
            type: 'array',
            of: [
                {
                    type: 'image',
                    options: { hotspot: true },
                    fields: [
                        {
                            name: 'alt',
                            type: 'string',
                            title: 'Alternativ tekst',
                        },
                    ],
                },
            ],
        }),
        defineField({
            name: 'description',
            title: 'Beskrivelse',
            type: 'text',
            description: 'Støtter kulelister (- Punkt) og **fet tekst**.',
            rows: 10,
        }),
        defineField({
            name: 'isActive',
            title: 'Vis i nettbutikken',
            type: 'boolean',
            initialValue: true,
        }),
    ],
    orderings: [
        {
            title: 'Produktkode (BZ-1001...)',
            name: 'productCodeAsc',
            by: [{ field: 'productCode', direction: 'asc' }],
        },
        {
            title: 'Navn (A–Å)',
            name: 'titleAsc',
            by: [{ field: 'title', direction: 'asc' }],
        },
        {
            title: 'Pris (Lav til høy)',
            name: 'priceAsc',
            by: [{ field: 'price', direction: 'asc' }],
        },
    ],
    preview: {
        select: {
            title: 'title',
            code: 'productCode',
            price: 'price',
            media: 'images.0.asset',
        },
        prepare({ title, code, price, media }) {
            return {
                title: title || code,
                subtitle: `${code || 'Mangler kode'} — ${price != null ? `${price} kr` : 'Ingen pris'}`,
                media,
            }
        },
    },
})
