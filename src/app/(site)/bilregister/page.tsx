import Image from 'next/image';
import Link from 'next/link';
import { Car, ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { getCars } from '@/sanity/lib/client';
import CarRegistry, { type CarEntry } from './CarRegistry';

export async function generateMetadata() {
    const cars: CarEntry[] = await getCars();
    const builtCarsCount = cars.filter((car) => !car.reserved).length;

    return {
        title: 'Bilregister | B-Zero Racing',
        description: `Oversikt over de ${builtCarsCount} bygde B-Zero-bilene vi kjenner til i Norge for racing og rally — startnummer, registreringsnummer, eiere og biltype.`,
    };
}

function sortCars(cars: CarEntry[]): CarEntry[] {
    return [...cars].sort((a, b) => {
        if (a.startNumber && b.startNumber) {
            const numA = parseInt(a.startNumber, 10);
            const numB = parseInt(b.startNumber, 10);
            if (!isNaN(numA) && !isNaN(numB) && numA !== numB) return numA - numB;
            return a.startNumber.localeCompare(b.startNumber, 'nb');
        }
        if (a.startNumber) return -1;
        if (b.startNumber) return 1;

        const ownerA = a.owner ?? a.driver?.name ?? '';
        const ownerB = b.owner ?? b.driver?.name ?? '';
        const ownerCompare = ownerA.localeCompare(ownerB, 'nb');
        if (ownerCompare !== 0) return ownerCompare;
        return (a.regNumber ?? '').localeCompare(b.regNumber ?? '', 'nb');
    });
}

export default async function BilregisterPage() {
    const cars: CarEntry[] = await getCars();
    const sortedCars = sortCars(cars);
    const builtCarsCount = sortedCars.filter((car) => !car.reserved).length;
    return (
        <div className="bg-slate-100 min-h-screen">
            {/* Hero Section */}
            <section className="bg-slate-900 text-white py-20 relative overflow-hidden">
                <Image
                    src="/teknisk-c1.avif"
                    alt="B-Zero Bilregister"
                    fill
                    className="object-cover object-center z-0 opacity-20 mix-blend-luminosity"
                    priority
                />
                <div className="absolute inset-0 bg-linear-to-b from-slate-900/50 via-slate-900/80 to-slate-900 z-0" />

                <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
                    <Car size={64} className="text-brand-red mx-auto mb-6" />
                    <h1 className="text-2xl md:text-4xl font-conthrax uppercase tracking-wider mb-6">
                        Bilregister
                    </h1>
                    <p className="text-xl text-slate-300 font-light leading-relaxed">
                        Oversikt over de <strong className="font-bold text-white">{builtCarsCount}</strong> bygde B-Zero-bilene vi kjenner til i Norge for racing og rally — med startnummer, reg.nr., eier og biltype.
                    </p>
                </div>
            </section>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 space-y-12">
                <CarRegistry cars={sortedCars} />

                {/* Update CTA */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-lg font-conthrax uppercase tracking-wider text-slate-900 mb-2">
                            Mangler det info om din bil?
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base max-w-2xl">
                            Har du bygget en ny racing- eller rallybil, fått startnummer/reg.nr., ønsker å reservere et startnummer, eller byttet eier? Ta kontakt med oss så oppdaterer vi registeret.
                        </p>
                    </div>
                    <Link
                        href="/kontakt"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 hover:bg-brand-red text-white font-conthrax text-xs uppercase tracking-wider transition-colors shrink-0"
                    >
                        Meld fra om endring
                        <ArrowRight size={16} weight="bold" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
