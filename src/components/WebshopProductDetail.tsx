'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  Basket,
  Plus,
  Minus,
  Check,
  Cpu,
  Car,
  Phone,
  SpinnerGap,
} from '@phosphor-icons/react'
import {
  formatNok,
  getCategoryLabel,
  getDisciplineLabel,
  getPartPrefix,
  getPartTypeLabel,
  type Product,
} from '@/lib/webshop'
import { optimizeSanityUrl } from '@/sanity/lib/image'
import { useWebshopCart } from './WebshopCartProvider'
import { RollingNumber } from './RollingNumber'

export function WebshopProductDetail({
  product,
  descriptionContent,
}: {
  product: Product
  descriptionContent?: ReactNode
}) {
  const { totalItems, openCart, addItem } = useWebshopCart()
  const [selectedImageIdx, setSelectedImageIdx] = useState(0)
  const [quantity, setQuantity] = useState(Math.max(1, product.defaultQuantity ?? 1))
  const [added, setAdded] = useState(false)
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)

  const images = product.images || []
  const activeImg = images[selectedImageIdx]
  const activeUrl = activeImg?.asset?.url
    ? optimizeSanityUrl(activeImg.asset.url, 800, 80)
    : null
  const isImageLoading = Boolean(activeUrl && loadedUrl !== activeUrl)
  const prefix = getPartPrefix(product.productCode)
  const partTypeLabel = getPartTypeLabel(product.productCode)
  const priceExMva = Math.round(product.price / 1.25)

  const handleAdd = () => {
    addItem(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="bg-white min-h-screen text-neutral-900">
      {/* Top Breadcrumb + Cart Bar */}
      <div className="border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href="/webshop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-brand-red transition"
          >
            <ArrowLeft size={16} weight="bold" />
            Tilbake til Webshop
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 bg-neutral-950 hover:bg-brand-red active:scale-[0.97] text-white px-4 py-2 rounded-full text-sm font-semibold transition-[background-color,transform] duration-150"
          >
            <Basket size={17} weight="bold" />
            <span>Handlekurv</span>
            {totalItems > 0 && (
              <span className="bg-brand-red text-white text-xs font-bold px-2 py-0.5 rounded-full tabular-nums">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Product Grid */}
      <div className="max-w-6xl mx-auto px-6 py-10 md:py-16">
        <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* Left: Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-neutral-100 rounded-3xl border border-neutral-200 overflow-hidden flex items-center justify-center">
              {activeUrl ? (
                <>
                  {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <SpinnerGap size={28} weight="bold" className="animate-spin text-neutral-400" />
                    </div>
                  )}
                  <Image
                    key={activeUrl}
                    ref={(el) => {
                      if (el && el.complete && el.naturalWidth > 0 && loadedUrl !== activeUrl) {
                        setLoadedUrl(activeUrl)
                      }
                    }}
                    src={activeUrl}
                    alt={activeImg.alt || product.title}
                    fill
                    priority
                    sizes="(min-width: 768px) 50vw, 100vw"
                    onLoad={() => setLoadedUrl(activeUrl)}
                    onError={() => setLoadedUrl(activeUrl)}
                    className={`object-contain p-6 transition-opacity duration-200 ${
                      isImageLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                </>
              ) : (
                <Image
                  src="/B-ZERO-logo.svg"
                  alt="B-Zero"
                  width={180}
                  height={52}
                  className="opacity-15 invert"
                  unoptimized
                />
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) =>
                  img.asset?.url ? (
                    <button
                      key={img.asset._id || idx}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`relative w-20 h-20 rounded-xl bg-neutral-100 border-2 overflow-hidden shrink-0 transition ${
                        idx === selectedImageIdx ? 'border-brand-red' : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <Image
                        src={optimizeSanityUrl(img.asset.url, 200, 75)}
                        alt={img.alt || product.title}
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    </button>
                  ) : null
                )}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="font-mono text-xs font-bold bg-neutral-100 border border-neutral-200 text-neutral-700 px-2.5 py-1 rounded-md">
                  {product.productCode}
                </span>
                <span className="text-xs font-semibold bg-neutral-950 text-white px-2.5 py-1 rounded-md">
                  {getDisciplineLabel(product.discipline)}
                </span>
                {(product.categories || []).map((cat) => (
                  <span
                    key={cat}
                    className="text-xs font-semibold bg-neutral-100 text-neutral-700 px-2.5 py-1 rounded-md"
                  >
                    {getCategoryLabel(cat)}
                  </span>
                ))}
              </div>

              <h1 className="text-2xl md:text-3xl font-conthrax uppercase tracking-wide text-neutral-950">
                {product.title}
              </h1>
              {partTypeLabel && (
                <p className="text-xs text-neutral-500 mt-1.5">{partTypeLabel}</p>
              )}
            </div>

            <div className="py-4 border-y border-neutral-200">
              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-bold text-neutral-950">
                  {formatNok(product.price)}
                </span>
                <span className="text-xs text-neutral-500">
                  inkl. 25 % MVA ({formatNok(priceExMva)} eks. MVA)
                </span>
              </div>
              <p className={`text-sm font-semibold mt-2 ${product.inStock ? 'text-emerald-700' : 'text-brand-red'}`}>
                {product.inStock ? 'På lager' : 'Midlertidig utsolgt'}
              </p>
            </div>

            {descriptionContent && (
              <div className="text-neutral-700 text-sm md:text-base leading-relaxed [&_p]:mb-3 last:[&_p]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_ol]:space-y-1.5 [&_li::marker]:text-brand-red [&_strong]:font-semibold [&_strong]:text-neutral-950 [&_a]:text-brand-red [&_a]:underline">
                {descriptionContent}
              </div>
            )}

            {/* Special notices based on productCode prefix */}
            {prefix === '40' && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-sm text-amber-950">
                <Cpu size={22} weight="fill" className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Krever innsending av bilens ECU</p>
                  <p className="mt-1 text-amber-900">
                    Bilens motorstyreenhet må sendes til RPC v/ Jon Renstrøm, Myrveien 10, 1793 Tistedal med startnummer, chassisnummer, biltype, årsmodell og opplysning om gasswire eller elektronisk spjeld.
                  </p>
                </div>
              </div>
            )}

            {prefix === '30' && (
              <div className="bg-neutral-100 border border-neutral-200 rounded-2xl p-4 flex gap-3 text-sm text-neutral-800">
                <Phone size={20} weight="fill" className="text-neutral-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Brukt del — flere varianter på lager</p>
                  <p className="mt-1 text-neutral-600">
                    Ring +47 930 48 706 eller legg igjen kommentar om bilmodell, side og ønsket farge før/ved bestilling.
                  </p>
                </div>
              </div>
            )}

            {prefix === '50' ? (
              <div className="bg-neutral-950 text-white rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-brand-red font-bold text-sm uppercase tracking-wider">
                  <Car size={20} weight="fill" />
                  <span>Løpsklar bil</span>
                </div>
                <p className="text-sm text-neutral-300">
                  Biler selges etter avtale og gjennomgang. Ta kontakt med oss for visning, spesifikasjoner og kjøp.
                </p>
                <Link
                  href="/kontakt"
                  className="inline-flex items-center gap-2 bg-brand-red hover:bg-white text-white hover:text-neutral-950 font-conthrax uppercase text-xs px-5 py-3 rounded-full transition-colors"
                >
                  Ta kontakt
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="inline-flex items-center border border-neutral-300 rounded-xl bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Reduser antall"
                    className="p-3 text-neutral-700 hover:text-neutral-950 active:scale-90 transition-transform duration-100"
                  >
                    <Minus size={16} weight="bold" />
                  </button>
                  <RollingNumber value={quantity} className="px-4 font-bold text-base min-w-[2.75rem]" />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Øk antall"
                    className="p-3 text-neutral-700 hover:text-neutral-950 active:scale-90 transition-transform duration-100"
                  >
                    <Plus size={16} weight="bold" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-conthrax uppercase text-sm tracking-wider transition-[background-color,transform] duration-150 ${
                    !product.inStock
                      ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                      : added
                        ? 'bg-emerald-600 text-white active:scale-[0.98]'
                        : 'bg-brand-red hover:bg-neutral-950 text-white active:scale-[0.98]'
                  }`}
                >
                  {added ? (
                    <>
                      <Check size={18} weight="bold" />
                      Lagt i handlekurv
                    </>
                  ) : (
                    <>
                      <Basket size={18} weight="bold" />
                      {product.inStock ? 'Legg i handlekurv' : 'Utsolgt'}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
