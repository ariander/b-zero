'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Basket, X, Plus, Minus, Trash, ArrowRight } from '@phosphor-icons/react'
import { formatNok, type Product } from '@/lib/webshop'
import { RollingNumber } from './RollingNumber'
import { optimizeSanityUrl } from '@/sanity/lib/image'

export interface CartItem {
  productId: string
  productCode: string
  slug: string
  title: string
  price: number
  imageUrl?: string
  quantity: number
}

interface CartContextValue {
  items: CartItem[]
  totalItems: number
  subtotal: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (product: Product, quantity?: number) => void
  updateQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'bzero-webshop-cart-v1'

export function WebshopCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null)
  const highlightTimerRef = useRef<number | null>(null)
  const highlightedItemRef = useRef<HTMLLIElement | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setItems(JSON.parse(saved))
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated])

  const addItem = useCallback((product: Product, quantity = 1) => {
    const firstImg = product.images?.[0]
    const imageUrl = firstImg?.asset?.url
      ? optimizeSanityUrl(firstImg.asset.url, 240, 75)
      : undefined

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product._id)
      if (existing) {
        return prev.map((i) =>
          i.productId === product._id ? { ...i, quantity: i.quantity + quantity } : i
        )
      }
      return [
        ...prev,
        {
          productId: product._id,
          productCode: product.productCode,
          slug: product.slug.current,
          title: product.title,
          price: product.price,
          imageUrl,
          quantity,
        },
      ]
    })
    setIsOpen(true)
    setHighlightedProductId(product._id)
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current)
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedProductId(null)
    }, 2200)
  }, [])

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (isOpen && highlightedProductId && highlightedItemRef.current) {
      highlightedItemRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [isOpen, highlightedProductId])

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId))
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    )
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const totalItems = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items])
  const mvaAmount = Math.round(subtotal * 0.2)

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const contextValue = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalItems, subtotal, isOpen, openCart, closeCart, addItem, updateQuantity, removeItem, clearCart]
  )

  return (
    <CartContext.Provider value={contextValue}>
      {children}

      {/* Slide-over Cart Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-visibility duration-300 ${
          isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label="Handlekurv"
      >
        <div
          className={`fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ease-out ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setIsOpen(false)}
        />
        <div
          className={`relative z-10 w-full max-w-md bg-white text-neutral-900 h-full shadow-2xl flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
            <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Basket size={22} weight="bold" className="text-brand-red" />
                <h2 className="font-conthrax text-lg uppercase tracking-wider tabular-nums">
                  Handlekurv (<RollingNumber value={totalItems} />)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Lukk handlekurv"
                className="p-2 rounded-full hover:bg-neutral-100 active:scale-95 text-neutral-600 transition-[background-color,transform] duration-150"
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <Basket size={48} className="mx-auto text-neutral-300 mb-4" />
                  <p className="text-neutral-600 font-medium">Handlekurven er tom</p>
                  <p className="text-neutral-400 text-sm mt-1">
                    Legg til deler fra B-Zero Webshop for å fortsette.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-neutral-200">
                  {items.map((item) => {
                    const isHighlighted = item.productId === highlightedProductId
                    return (
                    <li
                      key={item.productId}
                      ref={isHighlighted ? highlightedItemRef : undefined}
                      className={`py-4 px-3 -mx-3 flex gap-4 rounded-xl ring-2 transition-[background-color,box-shadow] duration-500 ${
                        isHighlighted
                          ? 'bg-brand-red/6 ring-brand-red/40'
                          : 'bg-transparent ring-transparent'
                      }`}
                    >
                      <div className="relative w-20 h-20 rounded-xl bg-neutral-100 border border-neutral-200 shrink-0 overflow-hidden flex items-center justify-center">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            sizes="80px"
                            className="object-contain p-1.5"
                          />
                        ) : (
                          <span className="text-[10px] font-conthrax text-neutral-400">
                            {item.productCode}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-mono text-neutral-400 uppercase">
                          {item.productCode}
                        </span>
                        <Link
                          href={`/webshop/${item.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="block font-semibold text-sm text-neutral-900 hover:text-brand-red transition truncate"
                        >
                          {item.title}
                        </Link>
                        <p className="text-sm font-bold text-neutral-900 mt-1 tabular-nums">
                          {formatNok(item.price)}
                        </p>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-neutral-200 rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              aria-label="Reduser antall"
                              className="p-1.5 text-neutral-600 hover:text-neutral-950 active:scale-90 transition-transform duration-100"
                            >
                              <Minus size={14} weight="bold" />
                            </button>
                            <RollingNumber value={item.quantity} className="px-3 text-sm font-semibold min-w-[2.25rem]" />
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              aria-label="Øk antall"
                              className="p-1.5 text-neutral-600 hover:text-neutral-950 active:scale-90 transition-transform duration-100"
                            >
                              <Plus size={14} weight="bold" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label="Fjern vare"
                            className="p-1.5 text-neutral-400 hover:text-brand-red active:scale-90 transition-[color,transform] duration-150"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </div>
                    </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-neutral-200 bg-neutral-50 space-y-4">
                <div className="space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-neutral-600">
                    <span>Herav 25 % MVA</span>
                    <span>{formatNok(mvaAmount)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-neutral-950 pt-1">
                    <span>Totalt (ekskl. frakt)</span>
                    <span>{formatNok(subtotal)}</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link
                    href="/webshop/checkout"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center gap-2 bg-[#FF5B24] hover:bg-[#e64d19] active:scale-[0.98] text-white font-bold py-3.5 px-6 rounded-xl transition-[background-color,transform] duration-150"
                  >
                    Gå til kasse (Test)
                    <ArrowRight size={16} weight="bold" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center py-3 px-6 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-100 active:scale-[0.98] text-neutral-800 font-semibold text-sm transition-[background-color,transform] duration-150"
                  >
                    Fortsett å handle
                  </button>
                </div>
                <p className="text-[11px] text-neutral-500 text-center">
                  Testmodus — simulerer Vipps Checkout og sender kvittering via Resend.
                </p>
              </div>
            )}
          </div>
        </div>
    </CartContext.Provider>
  )
}

export function useWebshopCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useWebshopCart must be used within WebshopCartProvider')
  }
  return ctx
}
