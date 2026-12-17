'use client'

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  MagnifyingGlass,
  Basket,
  SlidersHorizontal,
  X,
  Plus,
  Check,
} from '@phosphor-icons/react'
import {
  CATEGORY_OPTIONS,
  formatNok,
  getPartPrefix,
  type Product,
} from '@/lib/webshop'
import { optimizeSanityUrl } from '@/sanity/lib/image'
import { useWebshopCart } from './WebshopCartProvider'

interface WebshopClientProps {
  products: Product[]
}

type DisciplineFilter = 'all' | 'racing' | 'rally'
type SortOption = 'code-asc' | 'popular' | 'price-asc' | 'price-desc' | 'name-asc'

const DISCIPLINE_OPTIONS: { key: DisciplineFilter; label: string }[] = [
  { key: 'all', label: 'Alle' },
  { key: 'racing', label: 'Racing' },
  { key: 'rally', label: 'Rally' },
]

const DISCIPLINE_SUBTITLES: Record<DisciplineFilter, string> = {
  all: 'Viser deler relevant uansett gren.',
  racing: 'Viser deler relevant for Racing og asfalt.',
  rally: 'Viser deler for Rally.',
}

function DisciplineSegmentedControl({
  value,
  onChange,
}: {
  value: DisciplineFilter
  onChange: (val: DisciplineFilter) => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const tabRefs = useRef<Record<DisciplineFilter, HTMLButtonElement | null>>({
    all: null,
    racing: null,
    rally: null,
  })
  const pillRef = useRef<HTMLSpanElement | null>(null)
  const pillInitialized = useRef(false)

  useLayoutEffect(() => {
    const syncPill = (instant: boolean) => {
      const btn = tabRefs.current[value]
      const pill = pillRef.current
      if (!btn || !pill || btn.offsetWidth === 0) return

      if (instant) {
        pill.style.transition = 'none'
      }
      pill.style.width = `${btn.offsetWidth}px`
      pill.style.transform = `translateX(${btn.offsetLeft}px)`
      pill.style.opacity = '1'
      if (instant) {
        void pill.offsetWidth
        pill.style.transition = ''
      }
    }

    syncPill(!pillInitialized.current)
    pillInitialized.current = true

    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => syncPill(true))
    ro.observe(container)
    return () => ro.disconnect()
  }, [value])

  return (
    <div
      ref={containerRef}
      className="relative grid grid-cols-3 bg-neutral-100 p-1 rounded-xl border border-neutral-200"
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-0 rounded-lg bg-neutral-950 opacity-0 transition-[transform,width] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
      />
      {DISCIPLINE_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          ref={(el) => {
            tabRefs.current[opt.key] = el
          }}
          type="button"
          aria-pressed={value === opt.key}
          onClick={() => onChange(opt.key)}
          className={`relative z-10 px-2 py-2 rounded-lg text-xs font-semibold text-center transition-[color,transform] duration-150 active:scale-[0.97] ${
            value === opt.key
              ? 'text-white'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export function WebshopClient({ products }: WebshopClientProps) {
  const { totalItems, openCart, addItem } = useWebshopCart()
  const [discipline, setDiscipline] = useState<DisciplineFilter>('all')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [onlyInStock, setOnlyInStock] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('code-asc')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [justAddedId, setJustAddedId] = useState<string | null>(null)

  const toggleCategory = (val: string) => {
    setSelectedCategories((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    )
  }

  const clearAllFilters = () => {
    setDiscipline('all')
    setSelectedCategories([])
    setOnlyInStock(false)
    setSearchQuery('')
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const list = products.filter((p) => {
      if (discipline === 'racing' && p.discipline === 'rally') return false
      if (discipline === 'rally' && p.discipline === 'racing') return false

      if (selectedCategories.length > 0) {
        const hasCat = (p.categories || []).some((c) => selectedCategories.includes(c))
        if (!hasCat) return false
      }

      if (onlyInStock && !p.inStock) return false

      if (q) {
        const haystack = `${p.productCode} ${p.title} ${p.description || ''}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }

      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        const diff = (b.salesCount ?? 0) - (a.salesCount ?? 0)
        if (diff !== 0) return diff
        return a.productCode.localeCompare(b.productCode, 'nb')
      }
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      if (sortBy === 'name-asc') return a.title.localeCompare(b.title, 'nb')
      return a.productCode.localeCompare(b.productCode, 'nb')
    })
  }, [products, discipline, selectedCategories, onlyInStock, searchQuery, sortBy])

  const hasActiveFilters =
    discipline !== 'all' ||
    selectedCategories.length > 0 ||
    onlyInStock ||
    searchQuery.trim().length > 0

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, Math.max(1, product.defaultQuantity ?? 1))
    setJustAddedId(product._id)
    setTimeout(() => setJustAddedId(null), 1200)
  }

  const filterSidebarContent = (
    <div className="space-y-7">
      {/* Discipline */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-900 mb-3">
          Velg gren
        </h3>
        <DisciplineSegmentedControl value={discipline} onChange={setDiscipline} />
      </div>

      {/* Categories */}
      <div className="pt-5 border-t border-neutral-200">
        <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-900 mb-3">
          Kategorier
        </h3>
        <div className="space-y-2">
          {CATEGORY_OPTIONS.map((cat) => {
            const count = products.filter((p) => (p.categories || []).includes(cat.value)).length
            if (count === 0) return null
            const checked = selectedCategories.includes(cat.value)
            return (
              <label key={cat.value} className="flex items-center justify-between gap-2 cursor-pointer group">
                <span className="flex items-center gap-2.5 text-sm text-neutral-700 group-hover:text-neutral-950">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.value)}
                    className="w-4 h-4 rounded border-neutral-300 accent-brand-red cursor-pointer"
                  />
                  <span>{cat.label}</span>
                </span>
                <span className="text-xs text-neutral-400">{count}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Stock toggle */}
      <div className="pt-5 border-t border-neutral-200">
        <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="w-4 h-4 rounded border-neutral-300 accent-brand-red cursor-pointer"
          />
          <span>Kun varer på lager</span>
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-bold uppercase tracking-wider text-brand-red hover:underline"
        >
          Nullstill alle filtre
        </button>
      )}
    </div>
  )

  return (
    <div className="bg-white min-h-screen text-neutral-900">
      {/* Top Shop Header (F1 Store + Porsche inspired) */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-6 md:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-red mb-1">
              <span>Testversjon</span>
              <span className="text-neutral-300">•</span>
              <span className="text-neutral-500">Alle priser inkl. 25 % MVA</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-conthrax uppercase tracking-wider text-neutral-950">
              B-Zero Webshop
            </h1>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Search input */}
            <div className="relative flex-1 md:w-80">
              <MagnifyingGlass
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Søk etter produkt eller delenummer..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-100 border border-neutral-200 rounded-full focus:outline-none focus:border-neutral-400 focus:bg-white transition"
              />
            </div>

            {/* Cart button */}
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex items-center gap-2 bg-neutral-950 hover:bg-brand-red text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-colors shrink-0"
            >
              <Basket size={18} weight="bold" />
              <span className="hidden sm:inline">Handlekurv</span>
              {totalItems > 0 && (
                <span className="bg-brand-red text-white text-xs font-bold px-2 py-0.5 rounded-full border border-white/20">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Left Filter Sidebar + Product Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8 pb-24">
        <div className="flex gap-10">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-60 shrink-0 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto">
            {filterSidebarContent}
          </aside>

          {/* Right Product Area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar: mobile filter btn + count + sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-neutral-200">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 bg-neutral-950 text-white text-xs font-semibold px-4 py-2 rounded-full"
                >
                  <SlidersHorizontal size={16} weight="bold" />
                  Filter
                </button>
                <span className="text-sm text-neutral-500 font-medium tabular-nums">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'produkt' : 'produkter'}
                  <span className="hidden sm:inline text-neutral-400"> · {DISCIPLINE_SUBTITLES[discipline]}</span>
                </span>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sorter produkter"
                className="text-sm bg-white border border-neutral-200 rounded-lg px-3 py-2 text-neutral-700 focus:outline-none focus:border-neutral-400"
              >
                <option value="code-asc">Sorter: Produktkode</option>
                <option value="popular">Mest populære</option>
                <option value="price-asc">Pris: Lav til høy</option>
                <option value="price-desc">Pris: Høy til lav</option>
                <option value="name-asc">Navn: A–Å</option>
              </select>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-12 text-center">
                <p className="text-neutral-700 font-semibold text-lg">
                  Ingen produkter matcher valgte filtre.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 inline-flex items-center gap-2 bg-neutral-950 text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-brand-red transition"
                >
                  Nullstill filtre
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {filteredProducts.map((product) => {
                  const firstImg = product.images?.[0]
                  const imgUrl = firstImg?.asset?.url
                    ? optimizeSanityUrl(firstImg.asset.url, 600, 80)
                    : null
                  const prefix = getPartPrefix(product.productCode)
                  const isSpecialOrder = prefix === '40' || prefix === '50'
                  const isAdded = justAddedId === product._id

                  return (
                    <Link
                      key={product._id}
                      href={`/webshop/${product.slug.current}`}
                      className="group flex flex-col bg-white rounded-2xl border border-neutral-200/80 hover:border-neutral-400 hover:shadow-lg transition-[border-color,box-shadow] duration-300 overflow-hidden"
                    >
                      {/* Clean Porsche-inspired Image Frame */}
                      <div className="relative aspect-square bg-neutral-100 overflow-hidden flex items-center justify-center p-4">
                        {imgUrl ? (
                          <Image
                            src={imgUrl}
                            alt={firstImg?.alt || product.title}
                            fill
                            sizes="(min-width: 1280px) 240px, (min-width: 768px) 30vw, 45vw"
                            className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-neutral-300">
                            <Image
                              src="/B-ZERO-logo.svg"
                              alt="B-Zero"
                              width={110}
                              height={32}
                              className="opacity-15 invert"
                              unoptimized
                            />
                          </div>
                        )}

                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-neutral-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border border-neutral-200">
                          {product.productCode}
                        </span>

                        {!product.inStock && (
                          <span className="absolute top-3 right-3 bg-neutral-900 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                            Utsolgt
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                        <div>
                          <h2 className="text-sm font-semibold text-neutral-900 group-hover:text-brand-red transition-colors line-clamp-2 leading-snug">
                            {product.title}
                          </h2>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-sm md:text-base font-bold text-neutral-950 tabular-nums">
                            {formatNok(product.price)}
                          </span>

                          {!isSpecialOrder && product.inStock && (
                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(e, product)}
                              aria-label={`Legg ${product.title} i handlekurv`}
                              className={`p-2 rounded-full border transition-colors ${
                                isAdded
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-950 hover:border-neutral-950 hover:text-white'
                              }`}
                            >
                              {isAdded ? <Check size={15} weight="bold" /> : <Plus size={15} weight="bold" />}
                            </button>
                          )}
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex transition-visibility duration-300 ${
          mobileFiltersOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileFiltersOpen}
        aria-label="Filter"
      >
        <div
          className={`fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ease-out ${
            mobileFiltersOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileFiltersOpen(false)}
        />
        <div
          className={`relative z-10 w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            mobileFiltersOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-200">
            <h2 className="font-conthrax text-base uppercase">Filter</h2>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Lukk filter"
              className="p-1.5 rounded-full hover:bg-neutral-100 active:scale-95 transition-[background-color,transform] duration-150"
            >
              <X size={20} weight="bold" />
            </button>
          </div>
          {filterSidebarContent}
        </div>
      </div>
    </div>
  )
}
