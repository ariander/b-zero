import { defineField, defineType } from 'sanity'

const currentYear = new Date().getFullYear();
const seasonList = Array.from(
    { length: Math.max(2032, currentYear + 4) - 2019 + 1 },
    (_, i) => Math.max(2032, currentYear + 4) - i
);

export const raceType = defineType({
    name: 'race',
    title: 'Løp & Trening',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Tittel (F.eks. NM Vålerbanen eller Vårtrening Rudskogen)',
            type: 'string',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: {
                source: 'title',
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'eventType',
            title: 'Arrangementstype',
            description: 'Velg om dette er et tellende løp eller en treningsdag / trackday.',
            type: 'string',
            options: {
                list: [
                    { title: 'Løp', value: 'race' },
                    { title: 'Treningsdag / Trackday', value: 'practice' }
                ],
                layout: 'radio'
            },
            validation: (rule) => rule.required(),
            initialValue: 'race'
        }),
        defineField({
            name: 'raceCategory',
            title: 'Kategori',
            type: 'string',
            options: {
                list: [
                    { title: 'Racing (Ordinær / Sprint)', value: 'racing' },
                    { title: 'Langløp (4 timer / Team)', value: 'endurance' },
                    { title: 'Rally', value: 'rally' }
                ],
                layout: 'radio'
            },
            validation: (rule) => rule.required(),
            initialValue: 'racing'
        }),
        defineField({
            name: 'isNM',
            title: 'Er dette et NM-løp?',
            description: 'Kryss av her for å vise NM-logoen på dette løpet (gjelder både ordinær NM Racing og NM Langløp).',
            type: 'boolean',
            initialValue: false,
            hidden: ({ document }) => document?.eventType === 'practice',
        }),
        defineField({
            name: 'season',
            title: 'Sesong (Årstall)',
            type: 'number',
            description: 'Året dette løpet ble kjørt.',
            options: {
                list: seasonList,
                layout: 'dropdown'
            },
            initialValue: currentYear,
            validation: (rule) => rule.required().min(2000).max(2100),
        }),
        defineField({
            name: 'track',
            title: 'Bane',
            description: 'Velg hvilken bane løpet kjøres på.',
            type: 'reference',
            to: [{ type: 'track' }],
        }),
        defineField({
            name: 'date',
            title: 'Startdato',
            description: 'Valgfritt hvis dato ikke er klar ennå. Tips: Legg gjerne inn en ca.-dato for å plassere løpet på riktig sted i terminlisten, og kryss av for "Dato er ikke endelig fastsatt" under.',
            type: 'date',
        }),
        defineField({
            name: 'endDate',
            title: 'Sluttdato',
            description: 'Valgfritt. La stå tom om arrangementet kun er én dag.',
            type: 'date',
        }),
        defineField({
            name: 'dateTbd',
            title: 'Dato er ikke endelig fastsatt (vis "Dato kommer")',
            description: 'Skjuler selve datoen utad og viser "Dato kommer" (eller valgfri tekst under), men bruker fortsatt eventuell ca.-startdato til å sortere løpet riktig.',
            type: 'boolean',
            initialValue: false,
        }),
        defineField({
            name: 'dateLabel',
            title: 'Valgfri datotekst (f.eks. "Juni – dato kommer")',
            description: 'La stå tom for å vise "Dato kommer", eller skriv f.eks. "Juni – dato kommer" / "Høst – dato kommer".',
            type: 'string',
            hidden: ({ document }) => Boolean(document?.date) && !document?.dateTbd,
        }),
        defineField({
            name: 'shortInfo',
            title: 'Kort info / Tidspunkt (Valgfritt)',
            description: 'F.eks. "Kl. 09:00–16:00 • Arrangør: KNA" eller "4 timers løp • Min. 2 sjåfører". Vises på kortet i terminlisten og på detaljsiden.',
            type: 'string',
        }),
        defineField({
            name: 'relatedRace',
            title: 'Kjøres samme helg som (Valgfritt)',
            description: 'Hvis f.eks. NM Langløp og ordinær NM Racing kjøres samme helg på samme bane, kan du koble til det andre løpet her (du trenger kun å legge koblingen på ett av dem).',
            type: 'reference',
            to: [{ type: 'race' }],
            options: {
                disableNew: true,
            },
        }),
        defineField({
            name: 'mainImage',
            title: 'Hovedbilde (Cover)',
            description: 'Valgfritt. Hvis tomt, brukes banens thumbnail-bilde.',
            type: 'image',
            options: {
                hotspot: true,
            },
        }),
        defineField({
            name: 'report',
            title: 'Løpsrapport / Praktisk informasjon',
            type: 'array',
            of: [{ type: 'block' }, { type: 'image' }],
        }),
        defineField({
            name: 'gallery',
            title: 'Bildegalleri',
            description: 'Last opp alle bildefilene fra løpet her.',
            type: 'array',
            of: [
                {
                    type: 'image',
                    options: {
                        hotspot: true,
                    }
                }
            ],
            options: {
                layout: 'grid',
            }
        }),
        defineField({
            name: 'sportityCode',
            title: 'Sportity-kode (Oppslagstavle)',
            description: 'Koden til løpets oppslagstavle i Sportity (f.eks. "Racing27"). Vises med kode på løpssiden og lenker direkte til https://webapp.sportity.com/channel/[kode].',
            type: 'string',
        }),
        defineField({
            name: 'eventSupportRaceId',
            title: 'EventSupport Race ID',
            description: 'Race ID fra eventsupport.se (f.eks. "3788" fra url https://www.eventsupport.se/entre/public/registrations.php?race=3788). Gir "Påmeldte B-Zero"- og "Alle påmeldte"-lenker på løpssiden.',
            type: 'string',
        }),
        defineField({
            name: 'speedhiveEventId',
            title: 'Speedhive (MYLAPS) Event ID',
            description: 'Event ID fra speedhive.mylaps.com. Gir en "Se resultater"-lenke på løpssiden.',
            type: 'string',
        }),
        defineField({
            name: 'links',
            title: 'Nyttige lenker & Filer',
            description: 'Legg til lenker eller last opp filer (f.eks PDF) for tilleggsregler, innbydelser, resultatlister etc.',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'title', title: 'Tittel (knappetekst)', type: 'string', validation: rule => rule.required() },
                        { name: 'url', title: 'URL (hvis du bare skal lenke til en nettside)', type: 'url' },
                        { name: 'file', title: 'Filopplasting (hvis du vil laste opp et dokument/PDF)', type: 'file' }
                    ]
                }
            ]
        }),
        defineField({
            name: 'relatedPosts',
            title: 'Relaterte Nyheter (Valgfritt)',
            description: 'Nyhetsartikler som handler om dette løpet.',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'post' }] }],
        }),
    ],
    preview: {
        select: {
            title: 'title',
            season: 'season',
            eventType: 'eventType',
            raceCategory: 'raceCategory',
            media: 'mainImage',
        },
        prepare(selection) {
            const { title, season, eventType, raceCategory, media } = selection
            const typeLabel = eventType === 'practice' ? 'Trening' : 'Løp'
            const catLabel = raceCategory === 'rally' ? 'Rally' : raceCategory === 'endurance' ? 'Langløp' : 'Racing'
            return {
                title: title,
                subtitle: `${season} • ${typeLabel} (${catLabel})`,
                media: media,
            }
        },
    },
})
