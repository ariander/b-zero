'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowUpRight, CaretDown, List, X } from '@phosphor-icons/react'

interface NavSubItem {
    name: string
    href: string
    description: string
    section?: string
}

type NavItem =
    | {
        type: 'link'
        name: string
        href: string
        external?: boolean
    }
    | {
        type: 'dropdown'
        id: string
        name: string
        items: NavSubItem[]
    }

const NAV_ITEMS: NavItem[] = [
    { type: 'link', name: 'Nyheter', href: '/nyheter' },
    { type: 'link', name: 'Terminliste', href: '/sesonger' },
    {
        type: 'dropdown',
        id: 'kjor-b-zero',
        name: 'Kjør B-Zero',
        items: [
            {
                name: 'Kom i gang',
                href: '/kom-i-gang',
                description: 'Veien til startstreken, lisenser og utstyr',
            },
            {
                name: 'Leiebørs',
                href: '/leiebors',
                description: 'Prøv eller lei en B-Zero',
            },
            {
                name: 'Byggeguide',
                href: '/byggeguide',
                description: 'Bygg din egen løpsbil for racing og rally',
            },
            {
                name: 'Reglement & dokumenter',
                href: '/reglement',
                description: 'Teknisk og sportslig regelverk',
            },
            {
                name: 'Talentutvikling',
                href: '/talentutvikling',
                description: 'Springbrett videre i bilsport',
            },
        ],
    },
    {
        type: 'dropdown',
        id: 'klassen',
        name: 'Klassen',
        items: [
            {
                name: 'Sjåfører & Team',
                href: '/sjaforer',
                description: 'Møt førerne i feltet',
            },
            {
                name: 'Bilregister',
                href: '/bilregister',
                description: 'Oversikt over bygde B-Zero-biler vi kjenner til',
            },
            {
                name: 'Bærekraft',
                href: '/baerekraft',
                description: 'Upcycling og bærekraftig motorsport',
            },
            {
                name: 'Tiltrekkingsmomenter',
                href: '/tiltrekkingsmomenter',
                description: 'Nm-tabell for C1, 107 og Aygo',
                section: 'Verktøy',
            },
            {
                name: 'Finn årskontrollør',
                href: '/arskontrollorer',
                description: 'Tekniske kontrollører per fylke',
            },
        ],
    },
    { type: 'link', name: 'Webshop', href: 'https://rpcwebshop.no/', external: true },
    { type: 'link', name: 'Kontakt', href: '/kontakt' },
]

export function Navigation() {
    const [isOpen, setIsOpen] = useState(false)
    const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(null)
    const [openMobileGroups, setOpenMobileGroups] = useState<Record<string, boolean>>({})
    const [pendingPath, setPendingPath] = useState<string | null>(null)

    const pathname = usePathname()
    const router = useRouter()
    const desktopNavRef = useRef<HTMLElement>(null)
    const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const isPathActive = (href: string) => {
        const isCurrent = pathname === href || (href !== '/' && pathname?.startsWith(href))
        return isCurrent || pendingPath === href
    }

    const isGroupActive = (items: NavSubItem[]) => items.some((sub) => isPathActive(sub.href))

    useEffect(() => {
        const timeout = setTimeout(() => {
            setPendingPath(null)
            setOpenDesktopDropdown(null)
        }, 0)
        return () => clearTimeout(timeout)
    }, [pathname])

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpenDesktopDropdown(null)
                setIsOpen(false)
            }
        }

        const handleClickOutside = (e: MouseEvent) => {
            if (desktopNavRef.current && !desktopNavRef.current.contains(e.target as Node)) {
                setOpenDesktopDropdown(null)
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
        }
    }, [])

    const clearHoverTimeout = () => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current)
            hoverTimeoutRef.current = null
        }
    }

    const handleDesktopMouseEnter = (id: string) => {
        clearHoverTimeout()
        setOpenDesktopDropdown(id)
    }

    const handleDesktopMouseLeave = () => {
        clearHoverTimeout()
        hoverTimeoutRef.current = setTimeout(() => {
            setOpenDesktopDropdown(null)
        }, 120)
    }

    const toggleMobileMenu = () => {
        setIsOpen((prev) => {
            const next = !prev
            if (next) {
                // Åpne aktiv gruppe automatisk når mobilmenyen åpnes
                const activeGroup = NAV_ITEMS.find(
                    (item): item is Extract<NavItem, { type: 'dropdown' }> =>
                        item.type === 'dropdown' && isGroupActive(item.items)
                )
                if (activeGroup) {
                    setOpenMobileGroups((groups) => ({ ...groups, [activeGroup.id]: true }))
                }
            }
            return next
        })
    }

    const closeAllMenus = () => {
        setIsOpen(false)
        setOpenDesktopDropdown(null)
    }

    const toggleMobileGroup = (id: string) => {
        setOpenMobileGroups((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    const handleNavigation = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return

        if (pathname === href) {
            closeAllMenus()
            return
        }

        e.preventDefault()
        setPendingPath(href)
        closeAllMenus()
        router.push(href)
    }

    return (
        <>
            {/* Desktop Menu */}
            <nav
                ref={desktopNavRef}
                aria-label="Hovedmeny"
                className="hidden md:flex gap-6 lg:gap-7 text-sm tracking-wider items-center"
            >
                {NAV_ITEMS.map((item) => {
                    if (item.type === 'dropdown') {
                        const isDropdownOpen = openDesktopDropdown === item.id
                        const hasActiveChild = isGroupActive(item.items)

                        return (
                            <div
                                key={item.id}
                                className="relative"
                                onMouseEnter={() => handleDesktopMouseEnter(item.id)}
                                onMouseLeave={handleDesktopMouseLeave}
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenDesktopDropdown(isDropdownOpen ? null : item.id)}
                                    aria-expanded={isDropdownOpen}
                                    aria-haspopup="true"
                                    aria-controls={`desktop-dropdown-${item.id}`}
                                    className={`group relative py-1 inline-flex items-center gap-1.5 transition-colors duration-200 cursor-pointer ${
                                        hasActiveChild || isDropdownOpen
                                            ? 'text-white'
                                            : 'text-neutral-300 hover:text-white'
                                    }`}
                                >
                                    <span>{item.name}</span>
                                    <CaretDown
                                        size={13}
                                        weight="bold"
                                        className={`transition-transform duration-200 ${
                                            isDropdownOpen ? 'rotate-180 text-brand-red' : 'text-neutral-400 group-hover:text-white'
                                        }`}
                                    />
                                    <span
                                        className={`absolute left-0 bottom-0 h-[2px] w-full bg-brand-red transition-opacity ease-in-out ${
                                            hasActiveChild || isDropdownOpen
                                                ? 'opacity-100 duration-200'
                                                : 'opacity-0 duration-300 group-hover:duration-200 group-hover:opacity-100'
                                        }`}
                                    />
                                </button>

                                {/* Hover bridge + Dropdown panel */}
                                <div
                                    id={`desktop-dropdown-${item.id}`}
                                    className={`absolute top-full left-1/2 -translate-x-1/2 pt-4 w-80 z-50 ${
                                        isDropdownOpen ? 'pointer-events-auto' : 'pointer-events-none'
                                    }`}
                                >
                                    <div
                                        className={`bg-neutral-950/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl p-2 ring-1 ring-black/50 origin-top transition-[opacity,translate,scale] duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                                            isDropdownOpen
                                                ? 'opacity-100 translate-y-0 scale-100'
                                                : 'opacity-0 -translate-y-3 scale-[0.98]'
                                        }`}
                                    >
                                        {item.items.map((sub) => {
                                            const isActive = isPathActive(sub.href)
                                            return (
                                                <div key={sub.href}>
                                                    {sub.section && (
                                                        <div className="mt-2 pt-2.5 pb-1 px-3 border-t border-white/10 text-[10px] font-conthrax uppercase tracking-widest text-neutral-500">
                                                            {sub.section}
                                                        </div>
                                                    )}
                                                    <Link
                                                        href={sub.href}
                                                        onClick={(e) => handleNavigation(e, sub.href)}
                                                        className={`group/item block rounded-xl px-3.5 py-2.5 transition-colors duration-150 ${
                                                            isActive
                                                                ? 'bg-white/10 text-white'
                                                                : 'text-neutral-200 hover:bg-white/[0.06] hover:text-white'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span
                                                                className={`text-sm font-semibold tracking-normal ${
                                                                    isActive
                                                                        ? 'text-white'
                                                                        : 'text-neutral-100 group-hover/item:text-white'
                                                                }`}
                                                            >
                                                                {sub.name}
                                                            </span>
                                                            {isActive && (
                                                                <span className="h-1.5 w-1.5 rounded-full bg-brand-red shrink-0" />
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-neutral-400 group-hover/item:text-neutral-300 tracking-normal mt-0.5 leading-snug">
                                                            {sub.description}
                                                        </p>
                                                    </Link>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    if (item.external) {
                        return (
                            <a
                                key={item.href}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative py-1 inline-flex items-center gap-1 transition-colors duration-200 text-neutral-300 hover:text-white"
                            >
                                <span>{item.name}</span>
                                <ArrowUpRight
                                    size={13}
                                    weight="bold"
                                    className="text-neutral-500 group-hover:text-brand-red transition-colors"
                                />
                                <span className="absolute left-0 bottom-0 h-[2px] w-full bg-brand-red transition-opacity ease-in-out opacity-0 duration-300 group-hover:duration-200 group-hover:opacity-100" />
                            </a>
                        )
                    }

                    const isActive = isPathActive(item.href)

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={(e) => handleNavigation(e, item.href)}
                            className={`group relative py-1 transition-colors duration-200 ${
                                isActive ? 'text-white' : 'text-neutral-300 hover:text-white'
                            }`}
                        >
                            {item.name}
                            <span
                                className={`absolute left-0 bottom-0 h-[2px] w-full bg-brand-red transition-opacity ease-in-out ${
                                    isActive
                                        ? 'opacity-100 duration-200'
                                        : 'opacity-0 duration-300 group-hover:duration-200 group-hover:opacity-100'
                                }`}
                            />
                        </Link>
                    )
                })}
            </nav>

            {/* Mobile Menu Button */}
            <button
                type="button"
                className="md:hidden text-white hover:text-brand-red active:scale-95 transition-[color,transform] duration-150 p-2 -mr-2"
                onClick={toggleMobileMenu}
                aria-label={isOpen ? 'Lukk meny' : 'Åpne meny'}
                aria-expanded={isOpen}
            >
                {isOpen ? <X size={28} /> : <List size={28} />}
            </button>

            {/* Mobile Menu Overlay */}
            <div
                className={`absolute top-full left-0 right-0 bg-neutral-950/95 backdrop-blur-xl border-b-[10px] border-brand-red shadow-2xl md:hidden max-h-[calc(100dvh-66px)] overflow-y-auto overscroll-contain transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none origin-top ${
                    isOpen
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 -translate-y-3 pointer-events-none'
                }`}
            >
                <nav aria-label="Mobilmeny" className="flex flex-col divide-y divide-white/10">
                    {NAV_ITEMS.map((item) => {
                        if (item.type === 'dropdown') {
                            const isGroupOpen = Boolean(openMobileGroups[item.id])
                            const hasActiveChild = isGroupActive(item.items)

                            return (
                                <div key={item.id} className="relative">
                                    <button
                                        type="button"
                                        onClick={() => toggleMobileGroup(item.id)}
                                        aria-expanded={isGroupOpen}
                                        aria-controls={`mobile-group-${item.id}`}
                                        className={`relative w-full py-4 px-6 flex items-center justify-between text-left uppercase font-conthrax text-base tracking-wider transition-colors duration-200 ${
                                            hasActiveChild || isGroupOpen
                                                ? 'text-white bg-white/[0.04]'
                                                : 'text-neutral-300 hover:text-white hover:bg-white/[0.03]'
                                        }`}
                                    >
                                        {hasActiveChild && (
                                            <span className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red" />
                                        )}
                                        <span>{item.name}</span>
                                        <CaretDown
                                            size={18}
                                            weight="bold"
                                            className={`transition-transform duration-200 ${
                                                isGroupOpen ? 'rotate-180 text-brand-red' : 'text-neutral-400'
                                            }`}
                                        />
                                    </button>

                                    <div
                                        id={`mobile-group-${item.id}`}
                                        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                                            isGroupOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <div className="bg-black/60 border-t border-white/5 py-1.5">
                                                {item.items.map((sub) => {
                                                    const isActive = isPathActive(sub.href)
                                                    return (
                                                        <div key={sub.href}>
                                                            {sub.section && (
                                                                <div className="mt-2 pt-2.5 pb-1 px-8 border-t border-white/10 text-[10px] font-conthrax uppercase tracking-widest text-neutral-500">
                                                                    {sub.section}
                                                                </div>
                                                            )}
                                                            <Link
                                                                href={sub.href}
                                                                onClick={(e) => handleNavigation(e, sub.href)}
                                                                className={`relative block py-3 pl-8 pr-6 transition-colors duration-150 ${
                                                                    isActive
                                                                        ? 'bg-white/[0.07] text-white'
                                                                        : 'text-neutral-300 hover:text-white hover:bg-white/[0.04]'
                                                                }`}
                                                            >
                                                                {isActive && (
                                                                    <span className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red" />
                                                                )}
                                                                <div className="text-sm font-semibold">
                                                                    {sub.name}
                                                                </div>
                                                                <div className="text-xs text-neutral-400 mt-0.5">
                                                                    {sub.description}
                                                                </div>
                                                            </Link>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        }

                        if (item.external) {
                            return (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={closeAllMenus}
                                    className="relative py-4 px-6 flex items-center justify-between uppercase font-conthrax text-base tracking-wider transition-colors duration-200 text-neutral-300 hover:text-white hover:bg-white/[0.04]"
                                >
                                    <span>{item.name}</span>
                                    <ArrowUpRight size={18} weight="bold" className="text-neutral-400" />
                                </a>
                            )
                        }

                        const isActive = isPathActive(item.href)

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={(e) => handleNavigation(e, item.href)}
                                className={`relative py-4 px-6 block uppercase font-conthrax text-base tracking-wider transition-colors duration-200 ${
                                    isActive
                                        ? 'text-white bg-white/[0.05]'
                                        : 'text-neutral-300 hover:text-white hover:bg-white/[0.04]'
                                }`}
                            >
                                {isActive && (
                                    <span className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red" />
                                )}
                                <span>{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>
            </div>
        </>
    )
}
