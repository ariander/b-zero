export interface ProductImage {
  asset?: {
    _id: string
    url: string
  }
  hotspot?: { x: number; y: number }
  crop?: { top: number; bottom: number; left: number; right: number }
  alt?: string
}

export interface Product {
  _id: string
  productCode: string
  slug: { current: string }
  title: string
  price: number
  discipline: 'both' | 'racing' | 'rally'
  categories: string[]
  inStock: boolean
  stockCount?: number | null
  defaultQuantity?: number | null
  salesCount?: number | null
  description?: string
  images?: ProductImage[]
}

export const CATEGORY_OPTIONS = [
  { value: 'dekk', label: 'Dekk' },
  { value: 'motor-drivverk', label: 'Motor' },
  { value: 'understell-bremser', label: 'Understell' },
  { value: 'racing-kit', label: 'Racing kit' },
  { value: 'rally-kit', label: 'Rally kit' },
  { value: 'brukte-deler', label: 'Brukte deler' },
  { value: 'ecu-map', label: 'ECU' },
  { value: 'biler', label: 'Biler' },
] as const

export const PART_TYPE_OPTIONS = [
  { prefix: '10', label: 'Standarddeler' },
  { prefix: '20', label: 'Spesialdeler' },
  { prefix: '30', label: 'Brukte deler' },
  { prefix: '40', label: 'ECU-omprogrammering' },
  { prefix: '50', label: 'Løpsklare biler' },
] as const

export function getPartPrefix(productCode: string): string {
  const match = productCode.match(/(\d{2})\d{2}/)
  return match ? match[1] : ''
}

export function getPartTypeLabel(productCode: string): string | null {
  const prefix = getPartPrefix(productCode)
  const found = PART_TYPE_OPTIONS.find((p) => p.prefix === prefix)
  return found ? found.label : null
}

export function getCategoryLabel(value: string): string {
  return CATEGORY_OPTIONS.find((c) => c.value === value)?.label ?? value
}

export function getDisciplineLabel(discipline: Product['discipline']): string {
  if (discipline === 'racing') return 'Racing'
  if (discipline === 'rally') return 'Rally'
  return 'Racing og rally'
}

export const POSTEN_SHIPPING_NOK = 250

const nokFormatter = new Intl.NumberFormat('nb-NO', {
  style: 'currency',
  currency: 'NOK',
  maximumFractionDigits: 0,
})

export function formatNok(amount: number): string {
  return nokFormatter.format(amount)
}
