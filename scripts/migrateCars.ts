import { createClient } from '@sanity/client';
import dotenv from 'dotenv';
import { cars, type CarEntry } from '../src/app/(site)/bilregister/data';

dotenv.config({ path: '.env.local' });

const token = process.env.SANITY_API_WRITE_TOKEN;
if (!token) {
    console.error('Mangler SANITY_API_WRITE_TOKEN i .env.local');
    process.exit(1);
}

const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '27g9u6ol',
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    token,
    apiVersion: '2024-01-01',
    useCdn: false,
});

function normalizeName(name?: string): string {
    return (name ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function makeDocId(car: CarEntry, idx: number): string {
    const slugify = (s: string) =>
        s
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

    if (car.startNumber) {
        return `car-start-${slugify(car.startNumber)}`;
    }
    if (car.regNumber) {
        return `car-reg-${slugify(car.regNumber)}`;
    }
    return `car-entry-${idx + 1}`;
}

async function migrateCars() {
    const drivers: { _id: string; name: string }[] = await client.fetch(
        `*[_type == "driver" && !(_id in path("drafts.**"))]{ _id, name }`
    );

    const driverByName = new Map<string, { _id: string; name: string }>();
    for (const d of drivers) {
        const key = normalizeName(d.name);
        if (key) driverByName.set(key, d);
    }

    console.log(`Fant ${drivers.length} sjåfører i Sanity.`);
    console.log(`Importerer ${cars.length} biler...`);

    let matchedDrivers = 0;
    const tx = client.transaction();

    cars.forEach((car, idx) => {
        const _id = makeDocId(car, idx);
        const matched = driverByName.get(normalizeName(car.owner));
        if (matched) matchedDrivers++;

        const doc = {
            _id,
            _type: 'car',
            ...(car.startNumber ? { startNumber: car.startNumber } : {}),
            ...(car.regNumber ? { regNumber: car.regNumber } : {}),
            ...(car.carModel ? { carModel: car.carModel } : {}),
            ...(car.owner ? { owner: car.owner } : {}),
            license: car.license,
            reserved: Boolean(car.reserved),
            ...(matched
                ? { driver: { _type: 'reference', _ref: matched._id } }
                : {}),
        };

        tx.createOrReplace(doc);
    });

    const isDryRun = process.argv.includes('--dry-run');
    if (isDryRun) {
        console.log(`[DRY RUN] Ville ha opprettet/oppdatert ${cars.length} biler (${matchedDrivers} koblet til sjåførprofil).`);
        return;
    }

    await tx.commit();
    console.log(`Ferdig! Opprettet/oppdatert ${cars.length} biler i Sanity (${matchedDrivers} koblet til sjåførprofil).`);
}

migrateCars().catch((err) => {
    console.error('Feil under import av bilregister:', err);
    process.exit(1);
});
