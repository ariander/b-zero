import { getSeasons, getSeasonDocuments } from "@/sanity/lib/client";
import RaceListFilter from "@/components/RaceListFilter";
import SubscribeCalendarButton from "@/components/SubscribeCalendarButton";
import { CalendarPlus } from "@phosphor-icons/react/dist/ssr";

export const revalidate = 3600; // Safety-net; ekte oppdateringer skjer via Sanity webhook (on-demand revalidation)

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
    sportityCode?: string;
    raceCategory?: 'racing' | 'endurance' | 'rally';
    isNM?: boolean;
    colocatedRace?: {
        _id: string;
        title: string;
        slug: { current: string };
        raceCategory?: 'racing' | 'endurance' | 'rally';
        eventType?: 'race' | 'practice';
    } | null;
    mainImage: {
        asset: {
            url: string;
        }
    } | null;
    track?: {
        name: string;
        slug: { current: string };
        logo?: { asset: { url: string } };
        trackMap?: { asset: { url: string } };
        thumbnail?: { asset: { url: string } };
        mapsLink?: string;
    };
}

interface SeasonDoc {
    _id: string;
    year: number;
    documents?: {
        title: string;
        fileUrl: string;
    }[];
}

export default async function SesongerPage() {
    // Fetch data on the server
    const [races, seasonDocs]: [Race[], SeasonDoc[]] = await Promise.all([
        getSeasons(),
        getSeasonDocuments(),
    ]);

    return (
        <div className="bg-neutral-950 min-h-screen">
            <div className="max-w-6xl mx-auto px-6 py-12 pb-24">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 mb-8 items-start justify-between">
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-conthrax text-slate-100 mb-8 uppercase border-b-4 border-brand-red inline-block pb-2">
                            Terminliste
                        </h1>
                        <p className="text-xl text-neutral-300 max-w-2xl">
                            Her finner du kommende og gjennomførte løp og treningsdager, fordelt på sesong. Gjenopplev sesongenes høydepunkter, les løpsrapportene og se alle bildene fra depotet og asfalten.
                        </p>
                    </div>

                    {/* Subscribe to Calendar Box */}
                    <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5 shadow-xl w-full lg:w-72 shrink-0">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="bg-brand-red/20 text-brand-red p-2 rounded-lg">
                                <CalendarPlus size={24} weight="fill" />
                            </div>
                            <h3 className="text-white font-conthrax text-sm leading-tight">Gå aldri glipp av<br />et B-Zero løp!</h3>
                        </div>
                        <p className="text-sm text-slate-400 mb-4">
                            Synkroniser kalenderen din automatisk med fremtidige løp, treningsdager og endringer i terminlisten.
                        </p>
                        <SubscribeCalendarButton />
                    </div>
                </div>

                {/* Pass data to Client Component for filtering and rendering */}
                <RaceListFilter initialRaces={races} seasonDocs={seasonDocs} />
            </div>
        </div>
    );
}
