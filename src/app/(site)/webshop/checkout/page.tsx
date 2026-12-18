'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  Basket,
  CheckCircle,
  EnvelopeSimple,
  Package,
  Truck,
  WarningCircle,
} from '@phosphor-icons/react'
import { useWebshopCart, type CartItem } from '@/components/WebshopCartProvider'
import { formatNok, POSTEN_SHIPPING_NOK } from '@/lib/webshop'

type ShippingMethod = 'pickup' | 'posten'

interface OrderResult {
  orderId: string
  total: number
  shippingCost: number
  shippingLabel: string
  mvaAmount: number
  emailSent: boolean
  emailError?: string
  email: string
  items: CartItem[]
}

export default function WebshopCheckoutPage() {
  const { items, subtotal, clearCart } = useWebshopCart()

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('posten')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [city, setCity] = useState('')
  const [note, setNote] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null)

  const shippingCost = shippingMethod === 'posten' ? POSTEN_SHIPPING_NOK : 0
  const total = subtotal + shippingCost
  const mvaAmount = Math.round(total - total / 1.25)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSubmitting(true)

    try {
      const snapshotItems = [...items]
      const res = await fetch('/api/webshop/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: snapshotItems,
          shippingMethod,
          customer: {
            name,
            email,
            phone,
            address,
            postalCode,
            city,
            note,
          },
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || 'Noe gikk galt under testbetalingen')
        return
      }

      setOrderResult({
        orderId: data.orderId,
        total: data.total,
        shippingCost: data.shippingCost,
        shippingLabel: data.shippingLabel,
        mvaAmount: data.mvaAmount,
        emailSent: data.emailSent,
        emailError: data.emailError,
        email,
        items: snapshotItems,
      })
      clearCart()
    } catch {
      setErrorMsg('Nettverksfeil — klarte ikke å sende testordren')
    } finally {
      setSubmitting(false)
    }
  }

  if (orderResult) {
    return (
      <div className="bg-neutral-50 min-h-screen text-neutral-900 py-12 px-6">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-neutral-200 p-8 md:p-10 shadow-sm">
          <div className="flex items-center gap-3 text-emerald-600 mb-4">
            <CheckCircle size={32} weight="fill" />
            <span className="text-xs font-bold uppercase tracking-widest">
              Testbetaling fullført
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-conthrax uppercase tracking-wider text-neutral-950">
            Takk for ordren!
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            Ordrenummer: <span className="font-mono font-bold text-neutral-950">{orderResult.orderId}</span>
          </p>

          {orderResult.emailSent ? (
            <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-sm text-emerald-950">
              <EnvelopeSimple size={22} weight="fill" className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Kvittering sendt via Resend</p>
                <p className="text-emerald-800 mt-0.5">
                  Ordrebekreftelse er sendt til <strong>{orderResult.email}</strong> fra{' '}
                  <span className="font-mono">webshop@bzero.no</span>.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
              <WarningCircle size={22} weight="fill" className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Testordre opprettet, men e-post ble ikke sendt</p>
                <p className="text-amber-900 mt-0.5">
                  Årsak: <span className="font-mono">{orderResult.emailError || 'Ukjent feil'}</span>
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 border-t border-neutral-200 pt-6 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              Ordresammendrag
            </h2>
            <ul className="divide-y divide-neutral-100">
              {orderResult.items.map((item) => (
                <li key={item.productId} className="py-2.5 flex justify-between text-sm gap-4">
                  <span className="text-neutral-800 min-w-0 break-words">
                    <span className="font-mono text-xs text-neutral-400 mr-2">{item.productCode}</span>
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatNok(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-neutral-200 space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-neutral-600">
                <span>Frakt ({orderResult.shippingLabel})</span>
                <span>{formatNok(orderResult.shippingCost)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Herav 25 % MVA</span>
                <span>{formatNok(orderResult.mvaAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-neutral-950 pt-1">
                <span>Totalt</span>
                <span>{formatNok(orderResult.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/webshop"
              className="inline-flex items-center gap-2 bg-neutral-950 hover:bg-brand-red text-white font-semibold text-sm px-6 py-3 rounded-full transition-colors"
            >
              <ArrowLeft size={16} weight="bold" />
              Tilbake til Webshop
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-neutral-50 min-h-screen text-neutral-900">
      {/* Top Bar */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href="/webshop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-brand-red transition"
          >
            <ArrowLeft size={16} weight="bold" />
            Tilbake til Webshop
          </Link>

          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-[#FF5B24]/10 text-[#FF5B24] px-3 py-1 rounded-full">
            Testmodus · Simulerer Vipps Checkout
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 pb-24">
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center max-w-lg mx-auto">
            <Basket size={48} className="mx-auto text-neutral-300 mb-4" />
            <h1 className="font-conthrax text-xl uppercase text-neutral-900">Handlekurven er tom</h1>
            <p className="text-sm text-neutral-500 mt-2">
              Legg til varer i webshopen før du tester kassen.
            </p>
            <Link
              href="/webshop"
              className="mt-6 inline-flex items-center gap-2 bg-neutral-950 hover:bg-brand-red text-white text-sm font-semibold px-6 py-3 rounded-full transition-colors"
            >
              Gå til Webshop
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Simulated Vipps Checkout Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 min-w-0 space-y-6">
              <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-100">
                  <div>
                    <h1 className="font-conthrax text-xl uppercase tracking-wider text-neutral-950">
                      Kasse
                    </h1>
                    <p className="text-xs text-neutral-500 mt-1">
                      I produksjon hentes disse feltene automatisk fra Vipps Checkout.
                    </p>
                  </div>
                  <div className="bg-[#FF5B24] text-white font-bold text-xs px-3 py-1.5 rounded-lg shrink-0">
                    Vipps (Test)
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Fullt navn *
                    </label>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ola Nordmann"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      E-post for kvittering *
                    </label>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ola@eksempel.no"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Telefon
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="900 00 000"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Leveringsadresse
                    </label>
                    <input
                      type="text"
                      name="address"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Gateadresse 1"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Postnummer
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      autoComplete="postal-code"
                      inputMode="numeric"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="0150"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Poststed
                    </label>
                    <input
                      type="text"
                      name="city"
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Oslo"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                      Kommentar til ordre (valgfritt)
                    </label>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="F.eks. bilmodell, startnummer eller ønsket levering..."
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping selector */}
              <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 shadow-xs space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900">
                  Leveringsmåte
                </h2>

                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setShippingMethod('posten')}
                    className={`p-4 rounded-2xl border text-left transition-colors flex items-start gap-3 ${
                      shippingMethod === 'posten'
                        ? 'border-neutral-950 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <Truck size={20} className="text-neutral-700 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-semibold text-sm">Posten / Bring</span>
                        <span className="text-sm font-bold tabular-nums">{formatNok(POSTEN_SHIPPING_NOK)}</span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">Pakke med sporing</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShippingMethod('pickup')}
                    className={`p-4 rounded-2xl border text-left transition-colors flex items-start gap-3 ${
                      shippingMethod === 'pickup'
                        ? 'border-neutral-950 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <Package size={20} className="text-neutral-700 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-semibold text-sm">Henting</span>
                        <span className="text-sm font-bold tabular-nums">{formatNok(0)}</span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">På løp eller hos B-Zero</p>
                    </div>
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 rounded-2xl bg-[#FF5B24] hover:bg-[#e64d19] disabled:opacity-60 text-white font-bold text-base shadow-sm transition-colors tabular-nums"
              >
                {submitting
                  ? 'Behandler testordre...'
                  : `Betal ${formatNok(total)} med Vipps (Test)`}
              </button>
            </form>

            {/* Right: Order Summary */}
            <aside className="lg:col-span-5 min-w-0 bg-white rounded-3xl border border-neutral-200 p-5 sm:p-6 md:p-8 shadow-xs lg:sticky lg:top-24">
              <h2 className="font-conthrax text-sm uppercase tracking-wider text-neutral-900 pb-4 border-b border-neutral-100">
                Din ordre
              </h2>

              <ul className="divide-y divide-neutral-100 my-2">
                {items.map((item) => (
                  <li key={item.productId} className="py-3.5 flex items-center gap-3 min-w-0">
                    <div className="relative w-14 h-14 rounded-xl bg-neutral-100 border border-neutral-200 shrink-0 overflow-hidden flex items-center justify-center">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <span className="text-[9px] font-mono text-neutral-400">
                          {item.productCode}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 break-words leading-snug">
                        {item.title}
                      </p>
                      <p className="text-xs text-neutral-500 tabular-nums">
                        {item.quantity} × {formatNok(item.price)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-neutral-950 tabular-nums shrink-0">
                      {formatNok(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-neutral-200 space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-neutral-600">
                  <span>Varer</span>
                  <span>{formatNok(subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Frakt</span>
                  <span>{formatNok(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-neutral-500 text-xs">
                  <span>Herav 25 % MVA</span>
                  <span>{formatNok(mvaAmount)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-neutral-950 pt-2 border-t border-neutral-100">
                  <span>Totalt</span>
                  <span>{formatNok(total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
