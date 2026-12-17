'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

export interface UpcomingRace {
    _id: string;
    title: string;
    slug: { current: string };
    date?: string;
    endDate?: string;
    dateTbd?: boolean;
    dateLabel?: string;
    raceCategory: 'racing' | 'endurance' | 'rally';
    trackName?: string;
    links?: { title: string, url: string, fileUrl?: string }[];
}

const kenBurnsAnimations = [
    'animate-slow-zoom-in',
    'animate-slow-pan-left',
    'animate-slow-zoom-in',
    'animate-slow-zoom-out',
    'animate-slow-pan-right',
    'animate-slow-zoom-in'
];

const heroImages = [
    '/hero-images/optimized/hero-1.webp',
    '/hero-images/optimized/hero-2.webp',
    '/hero-images/optimized/hero-3.webp',
    '/hero-images/optimized/hero-4.webp',
    '/hero-images/optimized/hero-5.webp',
    '/hero-images/optimized/hero-6.webp',
    '/hero-images/optimized/hero-7.webp',
    '/hero-images/optimized/hero-8.webp'
]

function calculateDaysRemaining(dateString: string) {
    const targetDate = new Date(dateString);
    const today = new Date();
    targetDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffTime = targetDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

const RaceCard = ({ race, label, badgeClass }: { race: UpcomingRace | null, label: string, badgeClass: string }) => {
    if (!race) {
        const lower = label.toLowerCase();
        const isEndurance = lower.includes('langløp');
        const isRace = lower.includes('race') || lower.includes('racing');
        return (
            <Link
                href="/sesonger"
                className="bg-black/60 backdrop-blur-sm border border-white/20 hover:border-white/40 active:scale-[0.98] p-5 rounded-2xl text-left transition-[border-color,transform] duration-200 group flex-1 flex flex-col justify-between"
            >
                <div className="flex justify-between items-center mb-3 gap-2">
                    <span className={`text-[10px] font-conthrax uppercase tracking-wider px-3 py-1 rounded-full shrink-0 ${badgeClass}`}>
                        Neste {label}
                    </span>
                    <span className="text-[11px] font-conthrax uppercase tracking-wider text-slate-400">
                        {isEndurance ? 'Nyhet' : 'Kommer snart'}
                    </span>
                </div>
                <div>
                    <h3 className="text-white font-conthrax group-hover:text-brand-red transition-colors text-base md:text-lg mb-1">
                        {isEndurance
                            ? 'NM Langløp (4 timer)'
                            : isRace
                                ? 'Vi jobber med neste års program'
                                : 'Nye løp planlegges'}
                    </h3>
                    <p className="text-slate-400 text-xs md:text-sm font-normal">
                        {isEndurance
                            ? '3 løp for team (min. 2 sjåfører). Datoer kommer snart.'
                            : isRace
                                ? 'Terminlisten publiseres så fort datoene er klare.'
                                : 'Publiseres fortløpende så snart datoer er bekreftet.'}
                    </p>
                </div>
            </Link>
        );
    }

    const isDateTbd = !race.date || Boolean(race.dateTbd);

    let isOngoing = false;
    let countdownText = "DATO KOMMER";

    if (!isDateTbd && race.date) {
        const start = new Date(race.date);
        start.setHours(0, 0, 0, 0);
        const end = race.endDate ? new Date(race.endDate) : new Date(race.date);
        end.setHours(23, 59, 59, 999);
        const today = new Date();
        isOngoing = today >= start && today <= end;

        const daysLeft = calculateDaysRemaining(race.date);
        countdownText = `${daysLeft} DAGER`;
        if (daysLeft === 0) countdownText = "I DAG!";
        if (daysLeft === 1) countdownText = "I MORGEN!";
        if (isOngoing) countdownText = "PÅGÅR NÅ!";
    }

    return (
        <Link href={`/sesonger/${race.slug.current}`} className={`bg-black/60 backdrop-blur-sm border p-5 rounded-2xl text-left hover:bg-black/60 active:scale-[0.98] transition-[border-color,transform] duration-200 group flex-1 ${isOngoing ? 'border-emerald-500/50 hover:border-emerald-500' : 'border-white/20 hover:border-brand-red'}`}>
            <div className="flex justify-between items-start mb-3 gap-2">
                <span className={`text-[10px] font-conthrax uppercase tracking-wider px-3 py-1 rounded-full shrink-0 ${isOngoing ? 'bg-emerald-500 text-white animate-pulse' : badgeClass}`}>
                    {isOngoing ? 'Løp pågår' : `Neste ${label}`}
                </span>
                <span className={`font-conthrax font-black drop-shadow-md flex items-center gap-2 tabular-nums ${isOngoing ? 'text-lg text-emerald-400 animate-pulse' : isDateTbd ? 'text-xs md:text-sm text-amber-400 pt-0.5' : 'text-lg text-brand-red'}`}>
                    {isOngoing && <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>}
                    {countdownText}
                </span>
            </div>
            <h3 className="text-white font-conthrax group-hover:text-brand-red transition-colors text-base md:text-lg line-clamp-1 mb-0.5">{race.title}</h3>
            {race.trackName && (
                <div className="text-slate-300 text-xs md:text-sm font-semibold uppercase tracking-wider line-clamp-1 mb-1">
                    {race.trackName}
                </div>
            )}
            <div className="text-slate-400 text-sm font-medium">
                {isDateTbd || !race.date
                    ? (race.dateLabel || 'Dato kommer')
                    : new Date(race.date).toLocaleDateString('no-NB', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
        </Link>
    )
}

interface HomeHeroProps {
    upcomingRacing: UpcomingRace | null;
    upcomingEndurance: UpcomingRace | null;
    upcomingRally: UpcomingRace | null;
}

export function HomeHero({ upcomingRacing, upcomingEndurance, upcomingRally }: HomeHeroProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isFirstImageLoaded, setIsFirstImageLoaded] = useState(false)
    const [loadedSlides, setLoadedSlides] = useState<number[]>([0])
    const [isInView, setIsInView] = useState(true)
    const [isTabVisible, setIsTabVisible] = useState(true)

    useEffect(() => {
        const handleVisibility = () => setIsTabVisible(!document.hidden)
        handleVisibility()
        document.addEventListener('visibilitychange', handleVisibility)

        const el = containerRef.current
        let observer: IntersectionObserver | null = null
        if (el && typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                ([entry]) => setIsInView(entry.isIntersecting),
                { threshold: 0.05 }
            )
            observer.observe(el)
        }

        return () => {
            document.removeEventListener('visibilitychange', handleVisibility)
            observer?.disconnect()
        }
    }, [])

    const isHeroActive = isInView && isTabVisible

    useEffect(() => {
        if (!isHeroActive) return
        const timer = setInterval(() => {
            setCurrentIndex((prev) => {
                const next = (prev + 1) % heroImages.length
                const upcoming = (next + 1) % heroImages.length
                setLoadedSlides((loaded) => {
                    if (loaded.includes(next) && loaded.includes(upcoming)) return loaded
                    const updated = [...loaded]
                    if (!updated.includes(next)) updated.push(next)
                    if (!updated.includes(upcoming)) updated.push(upcoming)
                    return updated
                })
                return next
            })
        }, 5000) // Change image every 5 seconds
        return () => clearInterval(timer)
    }, [isHeroActive])

    return (
        <div ref={containerRef} className="relative w-full py-6 md:h-[82vh] md:min-h-[650px] flex items-center justify-center overflow-hidden bg-black">
            {/* Background Images */}
            {heroImages.map((src, index) => {
                if (!loadedSlides.includes(index)) return null;
                const isActive = index === currentIndex;
                const isPrevious = index === (currentIndex - 1 + heroImages.length) % heroImages.length;
                const shouldAnimateZoom = isActive || isPrevious;
                const isReady = index !== 0 || isFirstImageLoaded;
                const animClass = kenBurnsAnimations[index % kenBurnsAnimations.length];

                return (
                    <Image
                        key={src}
                        src={src}
                        alt={`Racing moment ${index + 1}`}
                        fill
                        priority={index === 0}
                        onLoad={() => {
                            if (index === 0) {
                                setIsFirstImageLoaded(true);
                                setLoadedSlides((prev) => (prev.includes(1) ? prev : [...prev, 1]));
                            }
                        }}
                        className={`object-cover transition-opacity duration-2000 ease-in-out ${isActive && isReady ? 'opacity-100' : 'opacity-0'} ${shouldAnimateZoom ? animClass : ''} ${shouldAnimateZoom && !isHeroActive ? '[animation-play-state:paused]' : ''}`}
                    />
                );
            })}

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/60 z-10" />

            {/* Hero Content */}
            <div className="relative z-20 text-center px-6 py-6 max-w-6xl mx-auto w-full translate-y-2">
                <h1 className="mb-8 flex justify-center animate-fade-in-up-scale">
                    <span className="sr-only">B-Zero Racing / Rally</span>
                    <Image
                        src="/b-zero racing rally hero heading.svg"
                        alt="B-Zero Racing / Rally"
                        width={800}
                        height={212}
                        className="w-[90%] max-w-3xl h-auto drop-shadow-lg"
                        priority
                    />
                </h1>
                <p className="opacity-0 text-md md:text-2xl text-slate-200 mb-8 font-extralight max-w-4xl mx-auto drop-shadow-md animate-fade-in-up-scale [animation-delay:var(--delay-100)]">
                    Mestringsfølelse, adrenalin og tett racing. Norges råeste racing- og rallyklasse for Citroën C1, Peugeot 107 og Toyota Aygo.
                </p>
                <div className="flex flex-col sm:flex-row mb-12 md:mb-16 gap-6 justify-center">
                    <Link href="/kom-i-gang" className="bg-brand-red hover:brightness-120 hover:scale-105 active:scale-98 text-white font-conthrax font-bold px-8 py-4 pb-3 uppercase rounded-xl transition shadow-lg text-lg tracking-wide">
                        Bli Sjåfør
                    </Link>
                    <Link href="/reglement" className="bg-white/10 hover:bg-white/15 hover:scale-105 active:scale-98 backdrop-blur-lg border border-white/30 text-white font-conthrax uppercase font-bold px-8 py-4 pb-3 rounded-xl transition shadow-lg text-lg tracking-wide">
                        Les Reglement
                    </Link>
                </div>

                {/* Upcoming Races Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 max-w-5xl mx-auto w-full mt-8">
                    <RaceCard race={upcomingRacing} label="Racing" badgeClass="bg-slate-200 text-slate-900" />
                    <RaceCard race={upcomingEndurance} label="Langløp" badgeClass="bg-violet-500 text-white" />
                    <RaceCard race={upcomingRally} label="Rally" badgeClass="bg-amber-500 text-slate-900" />
                </div>
            </div>
        </div>
    )
}
