import { NextResponse } from 'next/server';
import { createEvents, EventAttributes } from 'ics';
import { getSeasons } from '@/sanity/lib/client';
import type { Race } from '@/app/(site)/sesonger/page';

export const revalidate = 3600; // Safety-net; ekte oppdateringer skjer via Sanity webhook (on-demand revalidation)

export async function GET() {
    try {
        // Fetch all races and include only events with a confirmed date
        const races = await getSeasons();
        const confirmedRaces = races.filter((race: Race) => Boolean(race.date) && !race.dateTbd);

        const events: EventAttributes[] = confirmedRaces.map((race: Race) => {
            const startDate = new Date(race.date!);
            // If there's no end date, we assume it's a 1-day event
            const endDate = race.endDate ? new Date(race.endDate) : startDate;

            // For ICS, date arrays are [year, month, date, hours, minutes]
            // Note: Month is 1-indexed in the `ics` library (1 = January)
            const startArray: [number, number, number, number, number] = [
                startDate.getFullYear(),
                startDate.getMonth() + 1,
                startDate.getDate(),
                8, // Starts around 08:00
                0
            ];

            const endArray: [number, number, number, number, number] = [
                endDate.getFullYear(),
                endDate.getMonth() + 1,
                endDate.getDate(),
                18, // Ends around 18:00
                0
            ];

            const isPractice = race.eventType === 'practice';
            const catLabel = race.raceCategory === 'rally'
                ? 'Rally'
                : race.raceCategory === 'endurance'
                    ? 'Langløp'
                    : 'Racing';
            const title = isPractice
                ? (race.title ? `B-Zero Trening (${catLabel}): ${race.title}` : `B-Zero ${catLabel} Treningsdag`)
                : (race.title ? `B-Zero ${catLabel}: ${race.title}` : `B-Zero ${catLabel} Løp`);

            const defaultEnduranceInfo = (!isPractice && race.raceCategory === 'endurance' && !race.shortInfo)
                ? '4 timers lagløp (minimum 2 sjåfører pr. team)'
                : null;

            const cleanSportityCode = race.sportityCode
                ?.trim()
                .replace(/^https?:\/\/(?:webapp\.)?sportity\.com\/channel\//i, '')
                .replace(/\/+$/, '') || '';

            const descParts = [
                isPractice ? `B-Zero ${catLabel} – Treningsdag` : `B-Zero ${catLabel}`,
                race.shortInfo || defaultEnduranceInfo,
                cleanSportityCode ? `Sportity kode (Oppslagstavle): ${cleanSportityCode} – https://webapp.sportity.com/channel/${encodeURIComponent(cleanSportityCode)}` : null,
                `Les mer om ${isPractice ? 'treningsdagen' : 'løpet'} på: https://bzero.no/sesonger/${race.slug.current}`
            ].filter(Boolean);

            return {
                title,
                start: startArray,
                end: endArray,
                description: descParts.join('\n\n'),
                location: race.track?.name || 'Bane ikke annonsert ennå',
                url: `https://bzero.no/sesonger/${race.slug.current}`,
                categories: isPractice ? ['B-Zero', catLabel, 'Trening'] : ['B-Zero', catLabel],
                status: 'CONFIRMED',
                busyStatus: 'BUSY',
                organizer: { name: 'B-Zero Racing', email: 'post@bzero.no' }
            };
        });

        const { error, value } = createEvents(events);

        if (error) {
            console.error('Error creating ICS schema:', error);
            return new NextResponse('Error generating calendar format', { status: 500 });
        }

        // Return the ICS feed!
        return new NextResponse(value, {
            headers: {
                'Content-Type': 'text/calendar; charset=utf-8',
                'Content-Disposition': 'attachment; filename="b-zero-terminliste.ics"',
            },
        });
    } catch (error) {
        console.error('Calendar generation failed:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
