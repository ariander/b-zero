import { defineField, defineType } from 'sanity'

export const carType = defineType({
    name: 'car',
    title: 'Bil',
    type: 'document',
    fields: [
        defineField({
            name: 'startNumber',
            title: 'Startnummer',
            type: 'string',
            description: 'Brukes for racing- og kombibiler (valgfritt).',
        }),
        defineField({
            name: 'regNumber',
            title: 'Registreringsnummer',
            type: 'string',
            description: 'Brukes for rally- og kombibiler, f.eks. PD 27331 (valgfritt).',
        }),
        defineField({
            name: 'owner',
            title: 'Eier',
            type: 'string',
            description: 'Eiernavn i klartekst (f.eks. team, klubb eller person uten sjåførprofil).',
        }),
        defineField({
            name: 'driver',
            title: 'Sjåførprofil',
            type: 'reference',
            to: [{ type: 'driver' }],
            description: 'Valgfri kobling til sjåførprofil. Gir klikkbar lenke i bilregisteret.',
        }),
        defineField({
            name: 'carModel',
            title: 'Biltype',
            type: 'string',
            options: {
                list: [
                    { title: 'Citroën C1', value: 'Citroën C1' },
                    { title: 'Peugeot 107', value: 'Peugeot 107' },
                    { title: 'Toyota Aygo', value: 'Toyota Aygo' },
                ],
                layout: 'radio',
            },
        }),
        defineField({
            name: 'license',
            title: 'Lisens',
            type: 'string',
            options: {
                list: [
                    { title: 'Racing', value: 'racing' },
                    { title: 'Rally', value: 'rally' },
                    { title: 'Racing & Rally (kombi)', value: 'kombi' },
                ],
                layout: 'radio',
            },
            initialValue: 'racing',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'reserved',
            title: 'Reservert startnummer',
            type: 'boolean',
            description: 'Huk av hvis dette kun er et reservert startnummer og ikke en bygget bil.',
            initialValue: false,
        }),
    ],
    orderings: [
        {
            title: 'Startnummer',
            name: 'startNumberAsc',
            by: [{ field: 'startNumber', direction: 'asc' }],
        },
        {
            title: 'Registreringsnummer',
            name: 'regNumberAsc',
            by: [{ field: 'regNumber', direction: 'asc' }],
        },
        {
            title: 'Eier (A–Å)',
            name: 'ownerAsc',
            by: [{ field: 'owner', direction: 'asc' }],
        },
    ],
    preview: {
        select: {
            startNumber: 'startNumber',
            regNumber: 'regNumber',
            owner: 'owner',
            driverName: 'driver.name',
            carModel: 'carModel',
            license: 'license',
            reserved: 'reserved',
        },
        prepare(selection) {
            const { startNumber, regNumber, owner, driverName, carModel, license, reserved } = selection
            const ids = [startNumber ? `#${startNumber}` : null, regNumber || null].filter(Boolean).join(' · ')
            const name = owner || driverName || 'Ikke oppgitt'
            const title = ids ? `${ids} — ${name}` : name
            const licenseLabel =
                license === 'kombi' ? 'Racing & Rally' : license === 'rally' ? 'Rally' : 'Racing'
            const subtitle = [
                reserved ? 'Reservert' : licenseLabel,
                carModel || null,
            ]
                .filter(Boolean)
                .join(' · ')

            return { title, subtitle }
        },
    },
})
