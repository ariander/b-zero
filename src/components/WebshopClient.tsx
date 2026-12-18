'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  MagnifyingGlass,
  Basket,
  SlidersHorizontal,
  X,
  Plus,
  Check,
  ArrowCounterClockwise,
  Tire,
  Wrench,
  FlagCheckered,
  Mountains,
  Recycle,
  Cpu,
  Car,
  Engine,
} from '@phosphor-icons/react'
import {
  CATEGORY_OPTIONS,
  formatNok,
  getPartPrefix,
  type Product,
} from '@/lib/webshop'
import { WEBSHOP_PASSWORD_PROTECTED } from '@/lib/webshop-config'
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

const CATEGORY_ICONS: Record<string, React.ComponentType<{ size?: number; weight?: 'regular' | 'bold' | 'fill'; className?: string }>> = {
  dekk: Tire,
  'motor-drivverk': Engine,
  'understell-bremser': Wrench,
  'racing-kit': FlagCheckered,
  'rally-kit': Mountains,
  'brukte-deler': Recycle,
  'ecu-map': Cpu,
  biler: Car,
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
      if (!btn || !pill || btn.offsetWidth === 0) return false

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
      return true
    }

    const didSync = syncPill(!pillInitialized.current)
    if (didSync) {
      pillInitialized.current = true
    }

    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      if (syncPill(!pillInitialized.current)) {
        pillInitialized.current = true
      }
    })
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
        className="absolute top-1 bottom-1 left-0 rounded-lg bg-neutral-950 opacity-0 transition-[transform,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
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

const FILTER_STORAGE_KEY = 'bzero-webshop-filters-v1'

export function WebshopClient({ products }: WebshopClientProps) {
  const pathname = usePathname()
  const { totalItems, openCart, addItem } = useWebshopCart()
  const [discipline, setDiscipline] = useState<DisciplineFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('code-asc')
  const [filtersRestored, setFiltersRestored] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [mobileDrawerMounted, setMobileDrawerMounted] = useState(false)
  const [justAddedId, setJustAddedId] = useState<string | null>(null)

  // Restore filters from URL params (priority) or sessionStorage on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const urlParams = new URLSearchParams(window.location.search)
      const gren = urlParams.get('gren')
      const sok = urlParams.get('sok')
      const sort = urlParams.get('sort')
      const hasUrlFilters = Boolean(gren || sok || sort)

      if (hasUrlFilters) {
        if (gren === 'racing' || gren === 'rally' || gren === 'all') setDiscipline(gren)
        if (sok) setSearchQuery(sok)
        if (sort === 'code-asc' || sort === 'popular' || sort === 'price-asc' || sort === 'price-desc' || sort === 'name-asc') {
          setSortBy(sort)
        }
      } else {
        try {
          const saved = sessionStorage.getItem(FILTER_STORAGE_KEY)
          if (saved) {
            const parsed = JSON.parse(saved)
            if (parsed.discipline === 'racing' || parsed.discipline === 'rally' || parsed.discipline === 'all') {
              setDiscipline(parsed.discipline)
            }
            if (typeof parsed.searchQuery === 'string') {
              setSearchQuery(parsed.searchQuery)
            }
            if (
              parsed.sortBy === 'code-asc' ||
              parsed.sortBy === 'popular' ||
              parsed.sortBy === 'price-asc' ||
              parsed.sortBy === 'price-desc' ||
              parsed.sortBy === 'name-asc'
            ) {
              setSortBy(parsed.sortBy)
            }
          }
        } catch {
          // Ignore storage errors
        }
      }
      setFiltersRestored(true)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  // Persist filters to sessionStorage and URL query params without triggering Next.js server navigation
  useEffect(() => {
    if (!filtersRestored) return

    try {
      sessionStorage.setItem(
        FILTER_STORAGE_KEY,
        JSON.stringify({ discipline, searchQuery, sortBy })
      )
    } catch {
      // Ignore storage errors
    }

    const params = new URLSearchParams()
    if (discipline !== 'all') params.set('gren', discipline)
    if (searchQuery.trim()) params.set('sok', searchQuery.trim())
    if (sortBy !== 'code-asc') params.set('sort', sortBy)

    const qs = params.toString()
    const targetUrl = qs ? `${pathname}?${qs}` : pathname
    const currentUrl = `${window.location.pathname}${window.location.search}`
    if (targetUrl !== currentUrl) {
      window.history.replaceState(null, '', targetUrl)
    }
  }, [filtersRestored, discipline, searchQuery, sortBy, pathname])

  useEffect(() => {
    if (mobileFiltersOpen || !mobileDrawerMounted) return
    const timer = window.setTimeout(() => setMobileDrawerMounted(false), 320)
    return () => window.clearTimeout(timer)
  }, [mobileFiltersOpen, mobileDrawerMounted])

  const clearAllFilters = () => {
    setDiscipline('all')
    setSearchQuery('')
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const list = products.filter((p) => {
      if (discipline === 'racing' && p.discipline === 'rally') return false
      if (discipline === 'rally' && p.discipline === 'racing') return false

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
  }, [products, discipline, searchQuery, sortBy])

  const categorySections = useMemo(() => {
    return CATEGORY_OPTIONS.map((cat) => ({
      value: cat.value,
      label: cat.label,
      items: filteredProducts.filter((p) => (p.categories || []).includes(cat.value)),
    })).filter((section) => section.items.length > 0)
  }, [filteredProducts])

  const scrollToCategory = (value: string) => {
    const el = document.getElementById(`kat-${value}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const hasActiveFilters =
    discipline !== 'all' ||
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

        <button
          type="button"
          onClick={clearAllFilters}
          aria-hidden={!hasActiveFilters}
          tabIndex={hasActiveFilters ? 0 : -1}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-100 active:scale-[0.98] text-xs font-semibold text-neutral-800 transition-[opacity,transform,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            hasActiveFilters
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-95 pointer-events-none'
          }`}
        >
          <ArrowCounterClockwise size={15} weight="bold" />
          Nullstill filtre
        </button>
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
              Webshop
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
                <span className="bg-brand-red text-white text-xs font-bold px-2 py-0.5 rounded-full border border-white/20 animate-ui-pop-in">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Category Shortcuts Bar */}
      <div className="sticky top-[86px] md:top-[66px] z-30 border-b border-neutral-200 bg-neutral-50/90 backdrop-blur-md shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-3.5">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            {CATEGORY_OPTIONS.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.value] ?? Wrench
              const count = categorySections.find((s) => s.value === cat.value)?.items.length ?? 0
              const isEmpty = count === 0

              return (
                <button
                  key={cat.value}
                  type="button"
                  disabled={isEmpty}
                  onClick={() => scrollToCategory(cat.value)}
                  className={`group inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition-all min-w-0 ${
                    isEmpty
                      ? 'bg-neutral-100/80 border-neutral-200/80 text-neutral-400 opacity-50 cursor-not-allowed'
                      : 'bg-white hover:border-brand-red/60 hover:shadow-xs active:scale-[0.98] border-neutral-200 text-neutral-800 cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                      isEmpty
                        ? 'bg-neutral-200/60 text-neutral-400'
                        : 'bg-neutral-100 group-hover:bg-brand-red/10 text-neutral-700 group-hover:text-brand-red'
                    }`}
                  >
                    <Icon size={15} weight="bold" />
                  </span>
                  <span className="truncate">{cat.label}</span>
                  <span className="font-mono text-xs text-neutral-400 font-normal tabular-nums min-w-[2ch] text-right ml-auto sm:ml-0 shrink-0">
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Main Content: Full-Width Toolbar + Product Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8 pb-24">
        {/* Toolbar: inline filters on desktop, mobile filter btn on small screens */}
        <div className="mb-8 pb-5 border-b border-neutral-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Mobile Filter + Reset */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerMounted(true)
                  setMobileFiltersOpen(true)
                }}
                className="inline-flex items-center gap-2 bg-neutral-950 text-white text-xs font-semibold px-4 py-2 rounded-full"
              >
                <SlidersHorizontal size={16} weight="bold" />
                Filter
              </button>
              <button
                type="button"
                onClick={clearAllFilters}
                aria-hidden={!hasActiveFilters}
                tabIndex={hasActiveFilters ? 0 : -1}
                className={`inline-flex items-center gap-1.5 border border-neutral-300 bg-white hover:bg-neutral-100 active:scale-[0.97] text-neutral-700 text-xs font-semibold px-3 py-2 rounded-full transition-[opacity,transform,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  hasActiveFilters
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <ArrowCounterClockwise size={14} weight="bold" />
                Nullstill
              </button>
            </div>

            {/* Desktop Inline Filters */}
            <div className="hidden lg:flex items-center gap-5">
              <div className="w-56">
                <DisciplineSegmentedControl value={discipline} onChange={setDiscipline} />
              </div>

              <button
                type="button"
                onClick={clearAllFilters}
                aria-hidden={!hasActiveFilters}
                tabIndex={hasActiveFilters ? 0 : -1}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-100 active:scale-[0.98] text-xs font-semibold text-neutral-800 transition-[opacity,transform,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  hasActiveFilters
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <ArrowCounterClockwise size={14} weight="bold" />
                Nullstill filtre
              </button>
            </div>

            {/* Sort + Desktop Count */}
            <div className="flex items-center gap-4 ml-auto">
              <span className="hidden xl:inline text-sm text-neutral-500 font-medium tabular-nums">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'produkt' : 'produkter'}
              </span>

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
          </div>

          <p className="xl:hidden text-sm text-neutral-500 font-medium tabular-nums">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'produkt' : 'produkter'}
            <span className="text-neutral-400"> · {DISCIPLINE_SUBTITLES[discipline]}</span>
          </p>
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
              <div className="space-y-16 md:space-y-20">
                {categorySections.map((section, sectionIdx) => {
                  const Icon = CATEGORY_ICONS[section.value] ?? Wrench
                  return (
                    <section
                      key={section.value}
                      id={`kat-${section.value}`}
                      className="scroll-mt-56 sm:scroll-mt-44 md:scroll-mt-40"
                    >
                      <div className="mb-6">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-xl bg-neutral-100 border border-neutral-200/80 text-neutral-800 flex items-center justify-center shrink-0">
                            <Icon size={18} weight="bold" />
                          </span>
                          <h2 className="text-lg md:text-xl font-conthrax uppercase tracking-wider text-neutral-950">
                            {section.label}
                          </h2>
                          <span className="text-xs font-semibold text-neutral-500 bg-neutral-100 px-2.5 py-0.5 rounded-full tabular-nums">
                            {section.items.length}
                          </span>
                        </div>
                        <div className="w-full h-1 bg-brand-red rounded-full mt-2.5" />
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                        {section.items.map((product, index) => {
                          const firstImg = product.images?.[0]
                          const imgUrl = firstImg?.asset?.url
                            ? optimizeSanityUrl(firstImg.asset.url, 600, 80)
                            : null
                          const prefix = getPartPrefix(product.productCode)
                          const isSpecialOrder = prefix === '40' || prefix === '50'
                          const isAdded = justAddedId === product._id

                          return (
                            <Link
                              key={`${section.value}-${product._id}`}
                              href={`/webshop/${product.slug.current}`}
                              prefetch={!WEBSHOP_PASSWORD_PROTECTED}
                              className="group flex flex-col bg-white rounded-2xl border border-neutral-200/80 hover:border-neutral-400 hover:shadow-lg transition-[border-color,box-shadow] duration-300 overflow-hidden"
                            >
                              {/* Clean Porsche-inspired Image Frame */}
                              <div className="relative aspect-square bg-neutral-100 overflow-hidden flex items-center justify-center p-4">
                                {imgUrl ? (
                                  <Image
                                    src={imgUrl}
                                    alt={firstImg?.alt || product.title}
                                    fill
                                    priority={sectionIdx === 0 && index < 4}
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
                                  <h3 className="text-sm font-semibold text-neutral-900 group-hover:text-brand-red transition-colors line-clamp-2 leading-snug">
                                    {product.title}
                                  </h3>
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
                    </section>
                  )
                })}
              </div>
            )}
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
          {(mobileFiltersOpen || mobileDrawerMounted) && filterSidebarContent}
        </div>
      </div>
    </div>
  )
}
