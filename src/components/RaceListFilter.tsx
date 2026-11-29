'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FlagCheckered, Gauge, FilePdf, CheckCircle, MapPin, MagnifyingGlass, XCircle, Info, CalendarBlank } from "@phosphor-icons/react";
import type { Race } from '@/app/(site)/sesonger/page';

interface SeasonDoc {
    _id: string;
    year: number;
    documents?: {
        title: string;
        fileUrl: string;
    }[];
}

interface RaceListFilterProps {
    initialRaces: Race[];
    seasonDocs: SeasonDoc[];
}

export default function RaceListFilter({ initialRaces, seasonDocs }: RaceListFilterProps) {
    // State for filters
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<'all' | 'racing' | 'endurance' | 'rally'>('all');
    const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'race' | 'practice'>('all');
    const [hidePastRaces, setHidePastRaces] = useState(false);

    // Track if component has mounted to avoid hydration mismatch with localStorage
    const [isMounted, setIsMounted] = useState(false);

    // Map for easy lookup of season documents
    const seasonDocMap = seasonDocs.reduce((acc, doc) => {
        acc[doc.year] = doc;
        return acc;
    }, {} as Record<number, SeasonDoc>);

    // Load saved preferences from localStorage on mount
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsMounted(true);
        const savedCategory = localStorage.getItem('bzero-race-category');
        const savedEventType = localStorage.getItem('bzero-event-type');
        const savedHidePast = localStorage.getItem('bzero-hide-past');


        if (savedCategory === 'all' || savedCategory === 'racing' || savedCategory === 'endurance' || savedCategory === 'rally') {
            setCategoryFilter(savedCategory);
        }
        if (savedEventType === 'all' || savedEventType === 'race' || savedEventType === 'practice') {
            setEventTypeFilter(savedEventType);
        }
        if (savedHidePast === 'true') {
            setHidePastRaces(true);
        }
    }, []);

    // Save preferences to localStorage when they change
    useEffect(() => {
        if (!isMounted) return;
        localStorage.setItem('bzero-race-category', categoryFilter);
        localStorage.setItem('bzero-event-type', eventTypeFilter);
        localStorage.setItem('bzero-hide-past', hidePastRaces.toString());
    }, [categoryFilter, eventTypeFilter, hidePastRaces, isMounted]);

    // Apply filters
    const filteredRaces = initialRaces.filter(race => {
        const isDateTbd = !race.date || Boolean(race.dateTbd);

        // 1. Hide Past Races Filter
        if (hidePastRaces && !isDateTbd && race.date) {
            const end = race.endDate ? new Date(race.endDate) : new Date(race.date);
            end.setHours(23, 59, 59, 999);
            const isPast = new Date() > end;
            if (isPast) return false;
        }

        // 2. Category Filter
        if (categoryFilter !== 'all') {
            const raceCat = race.raceCategory || 'racing'; // Default to racing if not set
            if (raceCat !== categoryFilter) return false;
        }

        // 3. Event Type Filter (Løp vs Trening)
        if (eventTypeFilter !== 'all') {
            const evType = race.eventType || 'race';
            if (evType !== eventTypeFilter) return false;
        }

        // 4. Search Query Filter
        if (searchQuery.trim() !== '') {
            const query = searchQuery.toLowerCase();
            const matchTitle = race.title.toLowerCase().includes(query);
            const matchTrack = race.track?.name.toLowerCase().includes(query) || false;
            const matchYear = race.season.toString().includes(query);
            const matchInfo = race.shortInfo?.toLowerCase().includes(query) || false;
            const matchDateLabel = race.dateLabel?.toLowerCase().includes(query) || false;
            const matchTbdKeyword = isDateTbd && 'dato kommer'.includes(query);
            const matchSportity = race.sportityCode?.toLowerCase().includes(query) || false;
            const matchPracticeKeyword = race.eventType === 'practice' && ('treningsdag'.includes(query) || 'trackday'.includes(query));
            const matchEnduranceKeyword = race.raceCategory === 'endurance' && ('langløp'.includes(query) || 'langlop'.includes(query) || '4 timer'.includes(query));

            if (!matchTitle && !matchTrack && !matchYear && !matchInfo && !matchDateLabel && !matchTbdKeyword && !matchSportity && !matchPracticeKeyword && !matchEnduranceKeyword) return false;
        }

        return true;
    });

    // Group the *filtered* races by season
    const groupedRaces = filteredRaces.reduce((acc, race) => {
        if (!acc[race.season]) {
            acc[race.season] = [];
        }
        acc[race.season].push(race);
        return acc;
    }, {} as Record<number, Race[]>);

    // Sort races WITHIN each season chronologically (with stable order for overlapping weekends and dateless events at end)
    const categoryOrder: Record<string, number> = { racing: 0, endurance: 1, rally: 2 };
    Object.keys(groupedRaces).forEach((seasonStr) => {
        const season = Number(seasonStr);
        groupedRaces[season].sort((a, b) => {
            const aTime = a.date ? new Date(a.date).getTime() : Number.MAX_SAFE_INTEGER;
            const bTime = b.date ? new Date(b.date).getTime() : Number.MAX_SAFE_INTEGER;
            const timeDiff = aTime - bTime;
            if (timeDiff !== 0) return timeDiff;
            const catDiff = (categoryOrder[a.raceCategory || 'racing'] ?? 0) - (categoryOrder[b.raceCategory || 'racing'] ?? 0);
            if (catDiff !== 0) return catDiff;
            return (a.eventType === 'practice' ? 1 : 0) - (b.eventType === 'practice' ? 1 : 0);
        });
    });

    // Sort seasons descending (2026, 2025, etc.)
    const sortedSeasons = Object.keys(groupedRaces)
        .map(Number)
        .sort((a, b) => b - a);

    // Don't render until mounted to avoid hydration errors if localStorage diffs from server SSR
    if (!isMounted) {
        return <div className="animate-pulse space-y-8">
            <div className="h-36 bg-slate-900 -mx-4 rounded-3xl"></div>
            <div className="h-[500px] bg-slate-900 rounded-2xl w-full"></div>
        </div>;
    }

    return (
        <div className="space-y-8">

            {/* Filter Controls */}
            <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 p-3 md:p-4 -mx-4 rounded-3xl shadow-xl flex flex-col gap-3 md:gap-3.5 z-40">

                {/* Search */}
                <div className="relative w-full">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <MagnifyingGlass size={20} className="text-slate-400" />
                    </div>
                    <input
                        type="text"
                        aria-label="Søk på tittel, bane eller år"
                        placeholder="Søk på tittel, bane eller år..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950/50 border border-slate-700 text-slate-100 rounded-2xl pl-12 pr-11 py-3 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent placeholder-slate-500 transition-all font-light text-base"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Tøm søk"
                            className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        >
                            <XCircle size={20} weight="fill" />
                        </button>
                    )}
                </div>

                <div className="flex flex-col md:flex-row flex-wrap gap-3 md:items-center">
                    {/* Category Tabs (Racing / Langløp / Rally) */}
                    <div className="grid grid-cols-4 bg-slate-950/50 p-1.5 rounded-2xl border border-slate-700/50 relative">
                        <button
                            onClick={() => setCategoryFilter('all')}
                            className={`flex items-center justify-center px-2 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${categoryFilter === 'all' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            Alle
                        </button>
                        <button
                            onClick={() => setCategoryFilter('racing')}
                            className={`flex items-center justify-center px-2 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${categoryFilter === 'racing' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            Racing
                        </button>
                        <button
                            onClick={() => setCategoryFilter('endurance')}
                            className={`flex items-center justify-center px-2 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${categoryFilter === 'endurance' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            Langløp
                        </button>
                        <button
                            onClick={() => setCategoryFilter('rally')}
                            className={`flex items-center justify-center px-2 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${categoryFilter === 'rally' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            Rally
                        </button>

                        {/* Animated background pill component */}
                        <div
                            className={`absolute inset-y-1.5 left-1.5 w-[calc(25%-3px)] rounded-xl shadow-md transition-all duration-300 ease-out z-0 ${
                                categoryFilter === 'endurance' ? 'bg-violet-600' : 'bg-brand-red'
                            }`}
                            style={{
                                transform: `translateX(${categoryFilter === 'all' ? '0' :
                                    categoryFilter === 'racing' ? '100%' :
                                        categoryFilter === 'endurance' ? '200%' :
                                            '300%'
                                    })`
                            }}
                        />
                    </div>

                    {/* Event Type Tabs (Løp / Trening) */}
                    <div className="grid grid-cols-3 bg-slate-950/50 p-1.5 rounded-2xl border border-slate-700/50 relative">
                        <button
                            onClick={() => setEventTypeFilter('all')}
                            className={`flex items-center justify-center px-2 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${eventTypeFilter === 'all' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            Alle
                        </button>
                        <button
                            onClick={() => setEventTypeFilter('race')}
                            className={`flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${eventTypeFilter === 'race' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            <FlagCheckered size={14} weight="fill" className="shrink-0" />
                            <span>Løp</span>
                        </button>
                        <button
                            onClick={() => setEventTypeFilter('practice')}
                            className={`flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-conthrax transition-all duration-300 relative z-10 ${eventTypeFilter === 'practice' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            <Gauge size={14} weight="fill" className="shrink-0" />
                            <span>Trening</span>
                        </button>

                        {/* Animated background pill component */}
                        <div
                            className={`absolute inset-y-1.5 left-1.5 w-[calc(33.333%-4px)] rounded-xl shadow-md transition-all duration-300 ease-out z-0 ${
                                eventTypeFilter === 'practice' ? 'bg-sky-600' : 'bg-slate-700'
                            }`}
                            style={{
                                transform: `translateX(${eventTypeFilter === 'all' ? '0' :
                                    eventTypeFilter === 'race' ? '100%' :
                                        '200%'
                                    })`
                            }}
                        />
                    </div>

                    {/* Past Events Toggle */}
                    <label className="flex items-center gap-2.5 cursor-pointer group select-none md:ml-auto">
                        <div className="relative">
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={hidePastRaces}
                                onChange={(e) => setHidePastRaces(e.target.checked)}
                            />
                            <div className={`block w-12 h-7 rounded-full transition-colors duration-300 ${hidePastRaces ? 'bg-emerald-500' : 'bg-slate-700'}`}></div>
                            <div className={`absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform duration-300 ease-in-out shadow-sm ${hidePastRaces ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </div>
                        <span className={`text-sm font-medium transition-colors whitespace-nowrap ${hidePastRaces ? 'text-emerald-400' : 'text-slate-300 group-hover:text-slate-100'}`}>
                            Skjul gjennomførte
                        </span>
                    </label>
                </div>
            </div>

            {/* Results */}
            {sortedSeasons.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 p-12 rounded-3xl text-center">
                    <FlagCheckered size={56} className="mx-auto text-slate-600 mb-6" />
                    <h3 className="text-2xl font-conthrax text-white mb-2">Ingen treff</h3>
                    <p className="text-slate-400 text-lg">
                        Prøv å justere filtrene eller søkeordet ditt.
                    </p>
                    {/* Clear filters button */}
                    {(searchQuery || categoryFilter !== 'all' || eventTypeFilter !== 'all' || hidePastRaces) && (
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setCategoryFilter('all');
                                setEventTypeFilter('all');
                                setHidePastRaces(false);
                            }}
                            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full transition-colors font-medium border border-slate-700 hover:border-slate-600"
                        >
                            Nullstill filtre
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-16">
                    {sortedSeasons.map(season => (
                        <section key={season} className="relative w-full">
                            <h2 className="text-3xl md:my-6 md:-mx-4 bg-slate-900/90 backdrop-blur border border-slate-600 mb-6 flex flex-col md:flex-row md:items-center rounded-2xl justify-between gap-8 relative xl:sticky xl:top-[80px] z-30 p-4 shadow-lg isolate">
                                <span className="text-white font-conthrax w-fit">{season}</span>
                                {seasonDocMap[season]?.documents && seasonDocMap[season].documents.length > 0 ? (
                                    <div className="flex justify-end flex-wrap gap-4">
                                        {seasonDocMap[season].documents.map((doc: { title: string, fileUrl: string }) => (
                                            <a key={doc.fileUrl} href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-white hover:text-slate-200 bg-slate-600 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2">
                                                <FilePdf size={20} weight="fill" />
                                                {doc.title}
                                            </a>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-sm text-slate-400 italic mt-2 md:mt-0 md:pr-4">
                                        {season < new Date().getFullYear()
                                            ? "Beklager, vi mangler poengtabell for denne sesongen."
                                            : "Poengberegning kommer."}
                                    </div>
                                )}
                            </h2>

                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {groupedRaces[season].map(race => {
                                    const isDateTbd = !race.date || Boolean(race.dateTbd);
                                    let isPast = false;
                                    let isOngoing = false;

                                    if (!isDateTbd && race.date) {
                                        const start = new Date(race.date);
                                        start.setHours(0, 0, 0, 0);
                                        const end = race.endDate ? new Date(race.endDate) : new Date(race.date);
                                        end.setHours(23, 59, 59, 999);
                                        const now = new Date();
                                        isPast = now > end;
                                        isOngoing = now >= start && now <= end;
                                    }
                                    const isPractice = race.eventType === 'practice';
                                    const cardBorderClass = isPast
                                        ? `opacity-85 border-slate-200 hover:shadow-md ${isPractice ? 'hover:border-sky-500/50' : 'hover:border-brand-red/50'}`
                                        : isOngoing
                                            ? 'border-emerald-500/50 hover:border-emerald-500 hover:shadow-lg'
                                            : isPractice
                                                ? 'border-sky-300 ring-1 ring-sky-500/20 hover:shadow-md hover:border-sky-500'
                                                : 'border-slate-200 hover:shadow-md hover:border-brand-red/50';
                                    return (
                                        <div key={race._id} className="relative">
                                            {/* Anchor for linking from timeline */}
                                            <div id={race.slug.current} className="absolute -top-32" />
                                            <Link href={`/sesonger/${race.slug.current}`} className={`group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm border transition-all duration-300 h-full ${cardBorderClass}`}>
                                                <div className={`relative w-full aspect-4/3 bg-slate-100 overflow-hidden ${isPast ? 'grayscale-50' : ''}`}>
                                                    {isOngoing ? (
                                                        <div className="absolute top-4 left-4 z-20 bg-emerald-950/95 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-md shadow-md border border-emerald-500/50 animate-pulse">
                                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                                                            Pågår nå
                                                        </div>
                                                    ) : isPast ? (
                                                        <div className="absolute top-4 left-4 z-20 bg-slate-900/95 text-slate-400 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-md shadow-md border border-slate-700">
                                                            <CheckCircle size={14} weight="fill" className="text-emerald-500" /> Avsluttet
                                                        </div>
                                                    ) : isPractice ? (
                                                        <div className="absolute top-4 left-4 z-20 bg-sky-950/90 text-sky-200 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-md shadow-md border border-sky-400/50">
                                                            <Gauge size={14} weight="fill" className="text-sky-400" /> Treningsdag
                                                        </div>
                                                    ) : null}

                                                    {/* Track Logo Overlay */}
                                                    {race.track?.logo?.asset?.url && (
                                                        <div className="absolute top-3 right-3 z-20 w-24 h-12 bg-white shadow-xl rounded-xl p-2 flex items-center justify-center border border-slate-100">
                                                            <Image src={race.track.logo.asset.url} alt={race.track.name} fill className="object-contain p-1.5" />
                                                        </div>
                                                    )}

                                                    {/* Main Image or Track Thumbnail Fallback */}
                                                    {race.mainImage?.asset?.url ? (
                                                        <Image
                                                            src={race.mainImage.asset.url}
                                                            alt={race.title}
                                                            fill
                                                            className="object-cover group-hover:scale-105 transition duration-700"
                                                        />
                                                    ) : race.track?.thumbnail?.asset?.url ? (
                                                        <Image
                                                            src={race.track.thumbnail.asset.url}
                                                            alt={race.track.name}
                                                            fill
                                                            className="object-cover group-hover:scale-105 transition duration-700"
                                                        />
                                                    ) : isPractice ? (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-sky-50 text-sky-400">
                                                            <Gauge size={48} />
                                                        </div>
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-slate-200 text-slate-400">
                                                            <FlagCheckered size={48} />
                                                        </div>
                                                    )}

                                                    {/* Racing NM Logo */}
                                                    {!isPractice && race.isNM && (
                                                        <div className="absolute bottom-3 left-3 z-20 w-14 h-16 bg-white/20 backdrop-blur shadow-lg rounded p-0.5 flex items-center justify-center border border-white/50">
                                                            <Image src="/LOGONM.avif" alt="Racing NM" fill className="object-contain" unoptimized />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-6 relative overflow-hidden bg-white flex-1 flex flex-col justify-between">
                                                    {/* Background Track Map Watermark */}
                                                    {race.track?.trackMap?.asset?.url && (
                                                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none z-0">
                                                            <div className="relative w-[150%] h-[150%]">
                                                                <Image
                                                                    src={race.track.trackMap.asset.url}
                                                                    alt={race.track.name}
                                                                    fill
                                                                    className="object-contain"
                                                                />
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div className="relative z-10 flex flex-col h-full">
                                                        <div className="flex justify-between items-start mb-3 gap-2">

                                                            <div className="flex flex-col gap-1">
                                                                {isDateTbd || !race.date ? (
                                                                    <span className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-200 tracking-wider uppercase block w-fit px-2 py-1 rounded-md">
                                                                        {race.dateLabel || 'Dato kommer'}
                                                                    </span>
                                                                ) : (
                                                                    <time className="text-xs font-bold text-slate-500 tracking-wider uppercase block bg-slate-100 w-fit px-2 py-1 rounded-md">
                                                                        {(() => {
                                                                            const start = new Date(race.date);
                                                                            const end = race.endDate ? new Date(race.endDate) : null;
                                                                            const monthStr = start.toLocaleDateString('no-NB', { month: 'short' });

                                                                            if (end && start.getTime() !== end.getTime()) {
                                                                                if (start.getMonth() === end.getMonth()) {
                                                                                    return `${start.getDate()}.–${end.getDate()}. ${monthStr}`;
                                                                                } else {
                                                                                    const endMonthStr = end.toLocaleDateString('no-NB', { month: 'short' });
                                                                                    return `${start.getDate()}. ${monthStr} - ${end.getDate()}. ${endMonthStr}`;
                                                                                }
                                                                            }
                                                                            return `${start.getDate()}. ${monthStr}`;
                                                                        })()}
                                                                    </time>
                                                                )}
                                                            </div>

                                                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                                                {isPractice && (
                                                                    <span className="text-[10px] font-conthrax uppercase tracking-wider bg-sky-600 text-white border border-sky-700 px-2.5 py-1 rounded-md shadow-sm">
                                                                        Trening
                                                                    </span>
                                                                )}
                                                                {race.raceCategory === 'rally' ? (
                                                                    <span className="text-[10px] font-conthrax uppercase tracking-wider bg-amber-500 text-slate-900 border border-amber-600 px-2.5 py-1 rounded-md shadow-sm">Rally</span>
                                                                ) : race.raceCategory === 'endurance' ? (
                                                                    <span className="text-[10px] font-conthrax uppercase tracking-wider bg-violet-600 text-white border border-violet-700 px-2.5 py-1 rounded-md shadow-sm">Langløp • 4t</span>
                                                                ) : (
                                                                    <span className="text-[10px] font-conthrax uppercase tracking-wider bg-slate-800 text-white border border-slate-700 px-2.5 py-1 rounded-md shadow-sm">Racing</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <h3 className={`text-xl font-conthrax text-slate-900 transition-colors mb-4 line-clamp-2 ${isPractice ? 'group-hover:text-sky-600' : race.raceCategory === 'endurance' ? 'group-hover:text-violet-600' : 'group-hover:text-brand-red'}`}>
                                                            {race.title}
                                                        </h3>
                                                        <div className="mt-auto space-y-2">
                                                            {(race.shortInfo || (!isPractice && race.raceCategory === 'endurance')) && (
                                                                <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border ${race.raceCategory === 'endurance' && !isPractice ? 'bg-violet-50 text-violet-800 border-violet-200/80' : 'bg-slate-50 text-slate-600 border-slate-200/80'}`}>
                                                                    <Info size={14} className={isPractice ? "text-sky-600 shrink-0" : race.raceCategory === 'endurance' ? "text-violet-600 shrink-0" : "text-slate-500 shrink-0"} weight="fill" />
                                                                    <span className="truncate">{race.shortInfo || '4 timers løp • Min. 2 sjåfører'}</span>
                                                                </div>
                                                            )}
                                                            {race.colocatedRace && (
                                                                <div className="flex items-center gap-1.5 text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg">
                                                                    <CalendarBlank size={14} className="text-slate-500 shrink-0" weight="fill" />
                                                                    <span className="truncate">Samme helg: {race.colocatedRace.title}</span>
                                                                </div>
                                                            )}
                                                            {race.track && (
                                                                <div className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
                                                                    <MapPin size={16} className={isPractice ? "text-sky-600 shrink-0" : race.raceCategory === 'endurance' ? "text-violet-600 shrink-0" : "text-brand-red shrink-0"} weight="fill" />
                                                                    <span className="truncate">{race.track.name}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}
