import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr";

export interface Race {
    _id: string;
    title: string;
    slug: { current: string };
    season: number;
    date?: string;
    endDate?: string;
    dateTbd?: boolean;
    dateLabel?: string;
    eventType?: 'race' | 'practice';
    shortInfo?: string;
    raceCategory?: 'racing' | 'endurance' | 'rally';
    trackName?: string;
    mainImage: {
        asset: {
            url: string;
        }
    } | null;
}

export default function YearTimeline({ races, year, title, hideSubheadings, compact }: { races: Race[], year: number, title?: string, hideSubheadings?: boolean, compact?: boolean }) {
    if (!races || races.length === 0) {
        if (!title) return null;
        const lowerTitle = title.toLowerCase();
        const isRally = lowerTitle.includes('rally');
        const isEndurance = lowerTitle.includes('langløp');
        return (
            <div className={`bg-slate-900 border border-slate-700 rounded-3xl ${compact ? 'p-5' : 'p-6'} shadow-xl relative overflow-hidden flex flex-col justify-between`}>
                <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-slate-800 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
                <div>
                    <h2 className={`${compact ? 'text-lg mb-4 pb-2' : 'text-xl mb-6 pb-3'} font-conthrax text-white border-b border-slate-700 relative z-10 flex items-center justify-between gap-2`}>
                        <span>{title}</span>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-conthrax shrink-0 ${isEndurance ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
                            {isEndurance ? 'Nyhet' : 'Planlegges'}
                        </span>
                    </h2>
                    <div className={`${compact ? 'py-6' : 'py-12'} px-6 text-center rounded-2xl bg-slate-800/40 border border-slate-700/50 relative z-10 ${compact ? 'my-2' : 'my-4'}`}>
                        <p className="text-white font-conthrax text-base mb-2">
                            {isEndurance
                                ? '4 timers lagløp'
                                : isRally
                                    ? 'Nye løp planlegges'
                                    : 'Vi jobber med neste års program'}
                        </p>
                        <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
                            {isEndurance
                                ? `3 løp i NM Langløp ${year} for team med minimum 2 sjåfører. Datoer publiseres så snart de er klare.`
                                : isRally
                                    ? `Terminlisten for B-Zero Rally ${year} publiseres så snart løpsdatoene er bekreftet.`
                                    : `Terminlisten for B-Zero Racing ${year} publiseres så snart løpsdatoene er klare.`}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const racingRaces = races.filter(r => r.raceCategory === 'racing' || !r.raceCategory);
    const enduranceRaces = races.filter(r => r.raceCategory === 'endurance');
    const rallyRaces = races.filter(r => r.raceCategory === 'rally');

    const renderTrack = (title: string, trackRaces: Race[], category: 'racing' | 'endurance' | 'rally') => {
        if (trackRaces.length === 0) return null;

        const raceCount = trackRaces.filter(r => r.eventType !== 'practice').length;
        const practiceCount = trackRaces.filter(r => r.eventType === 'practice').length;
        const countLabel = raceCount > 0 && practiceCount > 0
            ? `${raceCount} LØP • ${practiceCount} TRENING`
            : practiceCount > 0
                ? `${practiceCount} TRENING`
                : `${raceCount} LØP`;

        const pillStyle = category === 'rally'
            ? 'bg-amber-500 text-slate-900'
            : category === 'endurance'
                ? 'bg-violet-500 text-white'
                : 'bg-slate-300 text-slate-600';

        return (
            <div className="mb-8 last:mb-0">
                {!hideSubheadings && (
                    <h3 className="text-sm font-conthrax text-slate-300 mb-4 uppercase flex items-center justify-between gap-3">
                        {title}
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${pillStyle}`}>
                            {countLabel}
                        </span>
                    </h3>
                )}
                <div className={`relative border-l-2 border-slate-700 ml-2 pl-6 ${compact ? 'space-y-2.5 pb-1' : 'space-y-5 pb-2'}`}>
                    {trackRaces.map((race) => {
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

                        const dotColor = isOngoing 
                            ? 'bg-emerald-400 border-emerald-950 animate-pulse'
                            : isPractice
                                ? 'bg-sky-400 border-sky-950'
                                : category === 'rally'
                                    ? 'bg-amber-400 border-amber-900'
                                    : category === 'endurance'
                                        ? 'bg-violet-400 border-violet-950'
                                        : 'bg-brand-red border-red-950';
                        const textColor = isPast ? 'text-slate-500' : isDateTbd ? 'text-amber-400/90' : 'text-slate-200';

                        return (
                            <div key={race._id} className="relative group">
                                <Link href={`/sesonger/${race.slug.current}`} className={compact ? 'flex items-baseline gap-3' : 'block'}>
                                    {/* Dot / Checkmark */}
                                    {isPast ? (
                                        <div className={`absolute -left-[35px] ${compact ? 'top-0' : 'top-[2px]'} bg-slate-900 z-10 text-emerald-500 transition-transform group-hover:scale-125 rounded-full`}>
                                            <CheckCircle size={20} weight="fill" />
                                        </div>
                                    ) : isOngoing ? (
                                        <div className="absolute -left-[35px] top-[2px] bg-slate-900 z-10 text-emerald-400 transition-transform group-hover:scale-125 rounded-full p-0.5 flex items-center justify-center">
                                            <span className="relative flex h-3.5 w-3.5">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                                            </span>
                                        </div>
                                    ) : (
                                        <div className={`absolute -left-[33px] top-1 w-4 h-4 rounded-full border-2 z-10 transition-transform group-hover:scale-125 ${dotColor}`}></div>
                                    )}

                                    <div className={`text-xs font-bold uppercase tracking-wider ${compact ? 'min-w-24 shrink-0' : 'mb-1'} ${textColor}`}>
                                        {(() => {
                                            if (isDateTbd || !race.date) {
                                                return race.dateLabel || 'Dato kommer';
                                            }
                                            const startVal = new Date(race.date);
                                            const startStr = `${startVal.getDate()}. ${startVal.toLocaleDateString('no-NB', { month: 'short' })}`;
                                            if (race.endDate && race.endDate !== race.date) {
                                                const endVal = new Date(race.endDate);
                                                if (startVal.getMonth() === endVal.getMonth()) {
                                                    return `${startVal.getDate()}.-${endVal.getDate()}. ${endVal.toLocaleDateString('no-NB', { month: 'short' })}`;
                                                }
                                                return `${startVal.getDate()}. ${startVal.toLocaleDateString('no-NB', { month: 'short' })} - ${endVal.getDate()}. ${endVal.toLocaleDateString('no-NB', { month: 'short' })}`;
                                            }
                                            return startStr;
                                        })()}
                                    </div>
                                    <div className={`text-sm font-conthrax ${compact ? 'min-w-0' : 'line-clamp-2'} ${isPast ? 'text-slate-600' : 'text-slate-400 group-hover:text-white'} transition-colors flex items-center gap-1.5 flex-wrap`}>
                                        <span>{race.title}</span>
                                        {isPractice && (
                                            <span className={`text-[10px] font-bold font-sans shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md border uppercase tracking-wider ${isPast ? 'bg-slate-800/70 text-slate-500 border-slate-700/70' : 'bg-sky-500/15 text-sky-300 border-sky-500/30'}`}>
                                                Trening
                                            </span>
                                        )}
                                        {compact && race.trackName && (
                                            <span className={`font-sans text-xs font-normal ${isPast ? 'text-slate-600' : 'text-slate-500'}`}>
                                                {race.trackName}
                                            </span>
                                        )}
                                        {isOngoing && (
                                            <span className="text-emerald-400 text-[10px] font-bold font-sans animate-pulse shrink-0 whitespace-nowrap bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800 uppercase tracking-wider">
                                                Pågår nå
                                            </span>
                                        )}
                                    </div>
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className={`bg-slate-900 border border-slate-700 rounded-3xl ${compact ? 'p-5' : 'p-6'} shadow-xl relative overflow-hidden`}>
            <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-slate-800 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
            <h2 className={`${compact ? 'text-lg mb-4 pb-2' : 'text-xl mb-6 pb-3'} font-conthrax text-white border-b border-slate-700 relative z-10`}>
                {title || `Løpskalender ${year}`}
            </h2>
            <div className="relative z-10">
                {renderTrack("Racing", racingRaces, 'racing')}
                {renderTrack("NM Langløp", enduranceRaces, 'endurance')}
                {renderTrack("Rally", rallyRaces, 'rally')}
            </div>
        </div>
    );
}
