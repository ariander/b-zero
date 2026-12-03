import { client, getRaceBySlug } from "@/sanity/lib/client";
import { optimizeSanityUrl } from "@/sanity/lib/image";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Images, Link as LinkIcon, CaretRight, CalendarBlank, MapPin, Info, Megaphone, ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { CustomPortableText } from "@/components/CustomPortableText";
import type { Metadata, ResolvingMetadata } from 'next';
import { RaceGallery } from "@/components/RaceGallery";
import { RaceImageUploader } from "@/components/RaceImageUploader";
import { WeatherWidget } from "@/components/WeatherWidget";

export const revalidate = 3600; // Safety-net; ekte oppdateringer skjer via Sanity webhook (on-demand revalidation)

export async function generateStaticParams() {
    const races = await client.fetch<{ slug: string }[]>(
        `*[_type == "race" && defined(slug.current)] { "slug": slug.current }`
    );
    return races.map((race) => ({ slug: race.slug }));
}

export async function generateMetadata(
    { params }: { params: Promise<{ slug: string }> },
    parent: ResolvingMetadata
): Promise<Metadata> {
    const resolvedParams = await params;
    const race = await getRaceBySlug(resolvedParams.slug);

    if (!race) {
        return {
            title: 'Arrangement ikke funnet | B-Zero Racing',
        }
    }

    const isPractice = race.eventType === 'practice';
    let description = isPractice
        ? 'Informasjon om treningsdag for B-Zero.'
        : 'Informasjon om løp for B-Zero Racing.';
    if (race.report) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        description = race.report?.filter((block: any) => block._type === 'block' && block.children).map((block: any) => block.children.map((child: any) => child.text).join('')).join(' ').substring(0, 160);
    } else if (race.track?.name) {
        description = `${isPractice ? 'Treningsdag' : 'Løp'} på ${race.track.name} i sesong ${race.season}.`;
    }

    const previousImages = (await parent).openGraph?.images || []
    const imageUrl = race.mainImage?.asset?.url || race.track?.thumbnail?.asset?.url

    return {
        title: `${race.title} | B-Zero Racing`,
        description: description + (description.length >= 160 ? '...' : ''),
        openGraph: {
            title: race.title,
            description: description + (description.length >= 160 ? '...' : ''),
            type: 'article',
            images: imageUrl ? [{ url: imageUrl }] : previousImages,
        },
    }
}

export default async function RacePage({ params }: { params: Promise<{ slug: string }> }) {
    const resolvedParams = await params;
    const race = await getRaceBySlug(resolvedParams.slug);

    if (!race) {
        notFound();
    }

    const isPractice = race.eventType === 'practice';
    const isDateTbd = !race.date || Boolean(race.dateTbd);
    const isUpcomingOrTbd = isDateTbd || new Date(race.date) > new Date();
    const cleanSportityCode = race.sportityCode
        ?.trim()
        .replace(/^https?:\/\/(?:webapp\.)?sportity\.com\/channel\//i, '')
        .replace(/\/+$/, '') || '';
    const sportityUrl = cleanSportityCode
        ? `https://webapp.sportity.com/channel/${encodeURIComponent(cleanSportityCode)}`
        : null;
    const hasLinks = Boolean((race.links && race.links.length > 0) || sportityUrl || race.eventSupportRaceId || race.speedhiveEventId);

    // Combine standard gallery images with approved submitted images
    const allGalleryImages = [
        ...(race.gallery || []),
        ...(race.submittedImages?.map((s: { image?: Record<string, unknown>; submitterName?: string }) => ({
            ...s.image,
            alt: s.submitterName ? `Foto: ${s.submitterName}` : 'Innsendt publikumsbilde'
        })) || [])
    ].filter(Boolean);

    return (
        <article className="bg-neutral-950 min-h-screen pb-24">
            {/* Header / Hero Section */}
            <div className="relative w-full h-[50vh] min-h-[400px] flex items-end justify-center -mb-12 z-0">
                {race.mainImage?.asset?.url ? (
                    <div className="absolute inset-0">
                        <Image
                            src={optimizeSanityUrl(race.mainImage.asset.url, 1600)}
                            alt={race.title}
                            fill
                            priority
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/65 to-transparent bg-blend-multiply" />
                    </div>
                ) : race.track?.thumbnail?.asset?.url ? (
                    <div className="absolute inset-0">
                        <Image
                            src={optimizeSanityUrl(race.track.thumbnail.asset.url, 1600)}
                            alt={race.track.name}
                            fill
                            priority
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/65 to-transparent" />
                    </div>
                ) : (
                    <div className="absolute inset-0 bg-slate-800" />
                )}

                <div className="relative z-20 w-full max-w-6xl mx-auto px-6 pb-12 mb-12">
                    <Link href="/sesonger" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-conthrax text-sm tracking-wider uppercase transition-all hover:bg-white/20 hover:border-white/40 group mb-6 relative z-30">
                        <ArrowLeft weight="bold" className="transition-transform group-hover:-translate-x-1" /> Terminliste
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 mb-4">
                        <span className="bg-brand-red text-white px-3 py-1 rounded-sm font-conthrax text-xs tracking-widest uppercase shadow-md">
                            Sesong {race.season}
                        </span>
                        {isPractice && (
                            <span className="bg-sky-500 text-slate-950 px-3 py-1 rounded-sm font-conthrax text-xs tracking-widest uppercase shadow-md">
                                Treningsdag
                            </span>
                        )}
                        {race.raceCategory === 'rally' ? (
                            <span className="bg-amber-500 text-slate-900 px-3 py-1 rounded-sm font-conthrax text-xs tracking-widest uppercase shadow-md">
                                Rally
                            </span>
                        ) : race.raceCategory === 'endurance' ? (
                            <span className="bg-violet-600 text-white px-3 py-1 rounded-sm font-conthrax text-xs tracking-widest uppercase shadow-md">
                                Langløp • 4 timer
                            </span>
                        ) : (
                            <span className="bg-slate-200 text-slate-800 px-3 py-1 rounded-sm font-conthrax text-xs tracking-widest uppercase shadow-md">
                                Racing
                            </span>
                        )}
                        {!isPractice && race.isNM && (
                            <span className="bg-white text-slate-900 px-3 py-1 rounded-sm font-conthrax text-xs tracking-widest uppercase shadow-md flex items-center gap-1.5 h-6">
                                <div className="relative w-4 h-4">
                                    <Image src="/LOGONM.avif" alt="NM" fill className="object-contain" unoptimized />
                                </div>
                                <span className="pt-0.5">{race.raceCategory === 'endurance' ? 'NM Langløp' : 'Racing NM'}</span>
                            </span>
                        )}
                    </div>

                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-conthrax text-white uppercase tracking-wider leading-tight wrap-break-word drop-shadow-lg">
                        {race.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-3">
                        <p className="flex items-center gap-2 text-lg md:text-2xl font-conthrax text-white uppercase tracking-wider drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                            <CalendarBlank size={22} weight="fill" className={isPractice ? "text-sky-400 shrink-0" : race.raceCategory === 'endurance' ? "text-violet-400 shrink-0" : "text-brand-red shrink-0"} />
                            {(() => {
                                if (isDateTbd || !race.date) {
                                    return race.dateLabel || 'Dato kommer';
                                }
                                const start = new Date(race.date);
                                const end = race.endDate ? new Date(race.endDate) : null;
                                const monthStr = start.toLocaleDateString('no-NB', { month: 'long' });
                                const year = start.getFullYear();

                                if (end && start.getTime() !== end.getTime()) {
                                    if (start.getMonth() === end.getMonth()) {
                                        return `${start.getDate()}.–${end.getDate()}. ${monthStr} ${year}`;
                                    } else {
                                        const endMonthStr = end.toLocaleDateString('no-NB', { month: 'long' });
                                        return `${start.getDate()}. ${monthStr} – ${end.getDate()}. ${endMonthStr} ${end.getFullYear()}`;
                                    }
                                }

                                return `${start.getDate()}. ${monthStr} ${year}`;
                            })()}
                        </p>
                        {race.track?.name && (
                            <p className="flex items-center gap-2 text-lg md:text-2xl font-conthrax text-neutral-200 uppercase tracking-wider drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                                <MapPin size={22} weight="fill" className={isPractice ? "text-sky-400 shrink-0" : race.raceCategory === 'endurance' ? "text-violet-400 shrink-0" : "text-brand-red shrink-0"} />
                                {race.track.name}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                        {(race.shortInfo || (!isPractice && race.raceCategory === 'endurance')) && (
                            <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900/80 backdrop-blur-md border border-slate-700/80 text-sm md:text-base text-slate-200 font-medium shadow-md">
                                <Info size={18} weight="fill" className={isPractice ? "text-sky-400 shrink-0" : "text-violet-400 shrink-0"} />
                                {race.shortInfo || '4 timers løp • Minimum 2 sjåfører pr. team'}
                            </p>
                        )}
                        {race.colocatedRace && (
                            <Link
                                href={`/sesonger/${race.colocatedRace.slug.current}`}
                                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-violet-950/80 hover:bg-violet-900/90 backdrop-blur-md border border-violet-500/50 hover:border-violet-400 text-sm md:text-base text-violet-100 font-medium shadow-md transition group"
                            >
                                <CalendarBlank size={18} weight="fill" className="text-violet-300 shrink-0" />
                                <span>Kjøres samme helg: <strong className="font-semibold text-white">{race.colocatedRace.title}</strong></span>
                                <CaretRight size={16} weight="bold" className="text-violet-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                            </Link>
                        )}
                        {sportityUrl && (
                            <a
                                href={sportityUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800/90 backdrop-blur-md border border-slate-700/80 hover:border-brand-red/70 text-sm md:text-base text-slate-200 hover:text-white font-medium shadow-md transition group"
                            >
                                <Megaphone size={18} weight="fill" className="text-brand-red shrink-0" />
                                <span>Sportity kode: <strong className="font-conthrax text-white tracking-wide">{cleanSportityCode}</strong></span>
                                <ArrowSquareOut size={16} weight="bold" className="text-slate-400 group-hover:text-white transition-colors shrink-0" />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-3 gap-12 relative z-10">
                {/* Main Content Column */}
                <div className="lg:col-span-2 space-y-16 min-w-0">
                    {/* Race Report */}
                    {race.report && (
                        <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-slate-200">
                            <div className="prose prose-slate max-w-none prose-headings:font-conthrax prose-headings:uppercase prose-p:text-lg prose-p:leading-relaxed">
                                <CustomPortableText value={race.report} />
                            </div>
                        </section>
                    )}

                    {/* Weather Section */}
                    {!isDateTbd && race.date && race.track?.latitude && race.track?.longitude && (
                        <WeatherWidget
                            latitude={race.track.latitude}
                            longitude={race.track.longitude}
                            startDate={race.date}
                            endDate={race.endDate}
                        />
                    )}

                    {/* Gallery Section */}
                    {allGalleryImages && allGalleryImages.length > 0 && (
                        <section>
                            <div className="flex items-center gap-4 mb-8 border-b-2 border-slate-800 pb-4">
                                <div className="bg-brand-red/20 text-brand-red p-3 rounded-xl">
                                    <Images size={28} weight="fill" />
                                </div>
                                <h2 className="text-3xl font-conthrax uppercase tracking-wider text-slate-300">Galleri ({allGalleryImages.length})</h2>
                            </div>
                            <RaceGallery images={allGalleryImages} />
                        </section>
                    )}

                    {/* Image Uploader */}
                    {(!isDateTbd && race.date && new Date() >= new Date(new Date(race.date).setHours(0, 0, 0, 0))) && (
                        <RaceImageUploader raceId={race._id} />
                    )}
                </div>

                {/* Sidebar Column */}
                <div className="space-y-8 self-start min-w-0 w-full">
                    {/* Track Section */}
                    {race.track && (
                        <section className="bg-slate-100 text-slate-800 p-4 rounded-2xl shadow-md">
                            <div className="flex flex-col items-center justify-center text-center">
                                {race.track.websiteUrl ? (
                                    <a href={race.track.websiteUrl} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center justify-center w-full">
                                        {(race.track.trackMap?.asset?.url || race.track.logo?.asset?.url) && (
                                            <>
                                                {race.track.trackMap?.asset?.url && (
                                                    <div className="relative w-full aspect-square mb-0 group-hover:scale-[1.02] transition-transform">
                                                        <Image src={optimizeSanityUrl(race.track.trackMap.asset.url, 800)} alt={`Banekart ${race.track.name}`} fill className="object-contain" />
                                                    </div>
                                                )}
                                                {race.track.logo?.asset?.url && (
                                                    <div className="relative w-3/4 h-24 px-16 mb-4 shrink-0 group-hover:scale-[1.02] transition-transform">
                                                        <Image src={optimizeSanityUrl(race.track.logo.asset.url, 400)} alt={race.track.name} fill className="object-contain" />
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {!race.track.logo?.asset?.url && (
                                            <h2 className="text-2xl font-conthrax uppercase tracking-wider text-brand-red mb-6 group-hover:text-red-700 transition-colors">{race.track.name}</h2>
                                        )}
                                    </a>
                                ) : (
                                    <>
                                        {(race.track.trackMap?.asset?.url || race.track.logo?.asset?.url) && (
                                            <>
                                                {race.track.trackMap?.asset?.url && (
                                                    <div className="relative w-full aspect-square mb-0">
                                                        <Image src={optimizeSanityUrl(race.track.trackMap.asset.url, 800)} alt={`Banekart ${race.track.name}`} fill className="object-contain" />
                                                    </div>
                                                )}
                                                {race.track.logo?.asset?.url && (
                                                    <div className="relative w-3/4 h-24 px-16 mb-4 shrink-0">
                                                        <Image src={optimizeSanityUrl(race.track.logo.asset.url, 400)} alt={race.track.name} fill className="object-contain" />
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {!race.track.logo?.asset?.url && (
                                            <h2 className="text-2xl font-conthrax uppercase tracking-wider text-brand-red mb-6">{race.track.name}</h2>
                                        )}
                                    </>
                                )}

                                {race.track.mapsLink && !race.track.mapsLink.includes('<iframe') && (
                                    <div className="w-full mt-2 relative z-10">
                                        <a href={race.track.mapsLink} target="_blank" rel="noopener noreferrer" className="w-full bg-white hover:bg-slate-50 text-slate-800 font-bold py-3 px-4 rounded-xl transition border border-slate-300 hover:border-slate-400 uppercase font-conthrax tracking-wider text-xs flex items-center justify-center gap-2 shadow-sm">
                                            Finn veien til banen
                                        </a>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Links Section */}
                    {(hasLinks || (race.relatedPosts && race.relatedPosts.length > 0) || isUpcomingOrTbd) && (
                        <section className="bg-slate-900 text-white p-8 rounded-2xl shadow-md">
                            <div className="flex items-center gap-4 mb-8 border-b border-slate-700 pb-4">
                                <LinkIcon size={28} weight="bold" className="text-brand-red" />
                                <h2 className="text-2xl font-conthrax uppercase tracking-wider">Lenker & Filer</h2>
                            </div>

                            {hasLinks ? (
                                <ul className="space-y-4">
                                    {sportityUrl && (
                                        <li>
                                            <a
                                                href={sportityUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-4 rounded-xl font-semibold transition group border bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-slate-500"
                                            >
                                                <div className="flex flex-col pr-4 flex-1 min-w-0">
                                                    <span className="truncate">Oppslagstavle (Sportity)</span>
                                                    <span className="text-xs text-slate-400 font-normal mt-0.5 truncate">
                                                        Sportity kode: <span className="font-conthrax text-slate-200">{cleanSportityCode}</span>
                                                    </span>
                                                </div>
                                                <CaretRight weight="bold" className="text-brand-red group-hover:translate-x-1 transition-transform shrink-0" />
                                            </a>
                                        </li>
                                    )}
                                    {race.eventSupportRaceId && (
                                        <li>
                                            <a
                                                href={`https://www.eventsupport.se/entre/public/registrations.php?race=${race.eventSupportRaceId}&heat=1920`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-4 rounded-xl font-semibold transition group border bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-slate-500"
                                            >
                                                <span className="truncate pr-4 flex-1 min-w-0">Påmeldte B-Zero</span>
                                                <CaretRight weight="bold" className="text-brand-red group-hover:translate-x-1 transition-transform shrink-0" />
                                            </a>
                                        </li>
                                    )}
                                    {race.eventSupportRaceId && (
                                        <li>
                                            <a
                                                href={`https://www.eventsupport.se/entre/public/registrations.php?race=${race.eventSupportRaceId}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-4 rounded-xl font-semibold transition group border bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-slate-500"
                                            >
                                                <span className="truncate pr-4 flex-1 min-w-0">Alle påmeldte</span>
                                                <CaretRight weight="bold" className="text-brand-red group-hover:translate-x-1 transition-transform shrink-0" />
                                            </a>
                                        </li>
                                    )}
                                    {race.speedhiveEventId && (
                                        <li>
                                            <a
                                                href={`https://speedhive.mylaps.com/events/${race.speedhiveEventId}#:~:text=B%2DZero`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-4 rounded-xl font-semibold transition group border bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-slate-500"
                                            >
                                                <span className="truncate pr-4 flex-1 min-w-0">Se resultater</span>
                                                <CaretRight weight="bold" className="text-brand-red group-hover:translate-x-1 transition-transform shrink-0" />
                                            </a>
                                        </li>
                                    )}
                                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                    {race.links?.map((link: any, idx: number) => {
                                        const url = link.fileUrl || link.url || "#";
                                        const isFacebook = url.toLowerCase().includes('facebook.com');

                                        return (
                                            <li key={idx}>
                                                <a
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`flex items-center justify-between p-4 rounded-xl font-semibold transition group border ${isFacebook
                                                        ? 'bg-blue-600 hover:bg-blue-700 border-blue-500 hover:border-blue-400 text-white shadow-md'
                                                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-slate-500'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3 overflow-hidden flex-1 min-w-0">
                                                        {isFacebook && (
                                                            <div className="bg-white text-blue-600 rounded-full p-1 shrink-0">
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256">
                                                                    <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm8,191.63V152h24a8,8,0,0,0,0-16H136V112a16,16,0,0,1,16-16h16a8,8,0,0,0,0-16H152a32,32,0,0,0-32,32v24H96a8,8,0,0,0,0,16h24v63.63a88,88,0,1,1,16,0Z"></path>
                                                                </svg>
                                                            </div>
                                                        )}
                                                        <span className="truncate pr-4 flex-1 min-w-0">{link.title}</span>
                                                    </div>
                                                    <CaretRight weight="bold" className={`${isFacebook ? 'text-white' : 'text-brand-red'} group-hover:translate-x-1 transition-transform shrink-0`} />
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : isUpcomingOrTbd ? (
                                <div className="bg-slate-800 p-6 rounded-xl text-center">
                                    <p className="text-slate-400 font-medium">Mer informasjon kommer så fort vi har det</p>
                                </div>
                            ) : null}

                            {race.relatedPosts && race.relatedPosts.length > 0 && (
                                <div className={hasLinks || isUpcomingOrTbd ? "mt-8 pt-8 border-t border-slate-700" : ""}>
                                    <h3 className="text-lg font-conthrax uppercase tracking-wider text-slate-300 mb-6">
                                        Siste nyhetsartikler for {isPractice ? 'denne treningsdagen' : 'dette løpet'}
                                    </h3>
                                    <ul className="space-y-4">
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        {race.relatedPosts.map((post: any, idx: number) => (
                                            <li key={idx}>
                                                <Link
                                                    href={`/nyheter/${post.slug.current}`}
                                                    className="flex items-center justify-between bg-slate-800 hover:bg-slate-700 p-4 rounded-xl font-semibold transition group border border-slate-700 hover:border-slate-500"
                                                >
                                                    <span className="truncate pr-4 text-sm text-slate-100 flex-1 min-w-0">{post.title}</span>
                                                    <CaretRight weight="bold" className="text-brand-red group-hover:translate-x-1 transition-transform shrink-0" />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </section>
                    )}
                </div>
            </div>

            {/* Full-width Map Section at bottom if it's an iframe */}
            {race.track?.mapsLink?.includes('<iframe') && (
                <div className="max-w-6xl mx-auto px-6 mt-16 w-full">
                    <h2 className="text-2xl font-conthrax uppercase tracking-wider text-slate-100 flex items-center gap-4 mb-6"><LinkIcon size={24} className="text-brand-red" /> Finn veien til {race.track.name}</h2>
                    <div
                        className="w-full h-[400px] md:h-[600px] rounded-2xl overflow-hidden shadow-md border border-slate-700/50 [&>iframe]:w-full [&>iframe]:h-full transition-all duration-700"
                        dangerouslySetInnerHTML={{ __html: race.track.mapsLink }}
                    />
                </div>
            )}
        </article>
    );
}
