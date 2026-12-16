'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, UsersThree } from '@phosphor-icons/react'
import { urlFor } from '@/sanity/lib/image'

export interface DriverTeaser {
  _id: string
  name: string
  slug: { current: string }
  startNumber?: string | number
  carMake?: string
  categories?: string[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  profileImage?: any
}

interface DriversBannerProps {
  drivers: DriverTeaser[]
}

function DriverCard({ driver, isDuplicate = false }: { driver: DriverTeaser; isDuplicate?: boolean }) {
  const imageSrc = driver.profileImage
    ? urlFor(driver.profileImage).width(400).height(400).auto('format').quality(75).url()
    : '/avatar.jpg'

  return (
    <Link
      href={`/sjaforer/${driver.slug.current}`}
      tabIndex={isDuplicate ? -1 : undefined}
      draggable={false}
      className="group relative w-44 sm:w-52 md:w-56 shrink-0 aspect-square rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 hover:border-brand-red/70 transition-colors duration-300 shadow-lg select-none"
    >
      <Image
        src={imageSrc}
        alt={isDuplicate ? '' : driver.name}
        fill
        loading="lazy"
        draggable={false}
        sizes="(min-width: 768px) 224px, 176px"
        className={`object-cover transition duration-700 group-hover:scale-105 ${
          driver.profileImage ? '' : 'opacity-50 group-hover:opacity-75'
        }`}
      />
      <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/35 to-transparent" />

      {driver.startNumber && (
        <div className="absolute top-3 right-3 bg-brand-red text-white px-2.5 pt-1 pb-0.5 font-conthrax text-sm md:text-base rounded-full shadow-md border border-red-400/40 leading-none">
          {driver.startNumber}
        </div>
      )}

      {driver.categories?.includes('rally') && (
        <div className="absolute top-3 left-3 bg-amber-500/90 text-slate-900 px-2 py-0.5 rounded-sm font-conthrax text-[9px] tracking-widest uppercase shadow-md">
          Rally
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-3.5 md:p-4">
        <p className="font-conthrax text-white text-sm md:text-base leading-tight truncate group-hover:text-brand-red transition-colors">
          {driver.name}
        </p>
        <p className="text-neutral-400 text-xs truncate mt-0.5">
          {driver.carMake || 'B-Zero'}
        </p>
      </div>
    </Link>
  )
}

export function DriversBanner({ drivers }: DriversBannerProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const firstGroupRef = useRef<HTMLDivElement>(null)
  const isPausedRef = useRef(false)
  const isDraggingRef = useRef(false)
  const dragStartXRef = useRef(0)
  const dragLastXRef = useRef(0)
  const didDragRef = useRef(false)
  const offsetPxRef = useRef(0)
  const speedFactorRef = useRef(1)
  const [shouldLoadImages, setShouldLoadImages] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoadImages(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadImages(true)
          observer.disconnect()
        }
      },
      { rootMargin: '300px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!shouldLoadImages) return
    const track = trackRef.current
    const firstGroup = firstGroupRef.current
    if (!track || !firstGroup) return

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    // Rolig marsjfart i piksler per sekund
    const baseSpeedPxPerSec = 32
    let lastTime: number | null = null
    let rafId = 0

    const tick = (now: number) => {
      if (lastTime !== null) {
        const dt = Math.min((now - lastTime) / 1000, 0.1)

        if (isPausedRef.current || isDraggingRef.current) {
          speedFactorRef.current = 0
        } else {
          // Easer jevnt fra 0 opp til 1 når musen/fingeren tas bort
          speedFactorRef.current += (1 - speedFactorRef.current) * (1 - Math.exp(-dt * 2.2))
          if (speedFactorRef.current > 0.999) speedFactorRef.current = 1
        }

        const loopWidth = firstGroup.offsetWidth
        if (loopWidth > 0 && !isDraggingRef.current && speedFactorRef.current > 0) {
          const next = offsetPxRef.current + baseSpeedPxPerSec * speedFactorRef.current * dt
          offsetPxRef.current = ((next % loopWidth) + loopWidth) % loopWidth
          track.style.transform = `translate3d(${-offsetPxRef.current}px, 0, 0)`
        }
      }

      lastTime = now
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [shouldLoadImages, drivers.length])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    isDraggingRef.current = true
    didDragRef.current = false
    dragStartXRef.current = e.clientX
    dragLastXRef.current = e.clientX
    speedFactorRef.current = 0
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return
    const track = trackRef.current
    const firstGroup = firstGroupRef.current
    if (!track || !firstGroup) return

    const dx = e.clientX - dragLastXRef.current
    dragLastXRef.current = e.clientX

    if (Math.abs(e.clientX - dragStartXRef.current) > 6) {
      didDragRef.current = true
    }

    const loopWidth = firstGroup.offsetWidth
    if (loopWidth > 0) {
      const next = offsetPxRef.current - dx
      offsetPxRef.current = ((next % loopWidth) + loopWidth) % loopWidth
      track.style.transform = `translate3d(${-offsetPxRef.current}px, 0, 0)`
    }
  }

  const handlePointerEnd = () => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
  }

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault()
      e.stopPropagation()
      didDragRef.current = false
    }
  }

  if (!drivers || drivers.length === 0) {
    return null
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Sjåfører og team"
      className="bg-neutral-950 py-14 md:py-20 border-y border-neutral-800 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-brand-red font-bold uppercase tracking-widest text-xs mb-2">
            <UsersThree size={16} weight="fill" />
            <span>Møt feltet</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-conthrax uppercase tracking-wider text-white">
            Sjåfører &amp; Team
          </h2>
          <p className="text-neutral-400 text-sm md:text-base mt-1.5 max-w-xl">
            Bli kjent med førerne og kartleserne som stiller til start i Norges jevneste racing- og rallyklasse.
          </p>
        </div>

        <Link
          href="/sjaforer"
          className="group inline-flex items-center justify-center gap-2 self-start sm:self-auto bg-brand-red hover:bg-white text-white hover:text-neutral-950 font-conthrax uppercase tracking-wider text-xs md:text-sm px-6 py-3 rounded-full transition-colors duration-300 shadow-lg shrink-0"
        >
          Se alle sjåfører
          <ArrowRight size={16} weight="bold" className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Marquee track with edge fade */}
      <div className="relative marquee-viewport overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 md:w-24 bg-linear-to-r from-neutral-950 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 md:w-24 bg-linear-to-l from-neutral-950 to-transparent z-10" />

        {shouldLoadImages ? (
          <div
            ref={trackRef}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') isPausedRef.current = true
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') isPausedRef.current = false
              handlePointerEnd()
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClickCapture={handleClickCapture}
            onFocus={() => {
              isPausedRef.current = true
            }}
            onBlur={() => {
              isPausedRef.current = false
            }}
            className="flex w-max will-change-transform touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <div ref={firstGroupRef} className="flex shrink-0 gap-4 md:gap-6 pr-4 md:pr-6">
              {drivers.map((driver) => (
                <DriverCard key={driver._id} driver={driver} />
              ))}
            </div>
            <div aria-hidden="true" className="marquee-duplicate flex shrink-0 gap-4 md:gap-6 pr-4 md:pr-6">
              {drivers.map((driver) => (
                <DriverCard key={`${driver._id}-dup`} driver={driver} isDuplicate />
              ))}
            </div>
          </div>
        ) : (
          /* Placeholder height matching cards to prevent layout shift before intersection */
          <div className="flex gap-4 md:gap-6 px-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="w-44 sm:w-52 md:w-56 shrink-0 aspect-square rounded-2xl bg-neutral-900 border border-neutral-800"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
