'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MagnifyingGlass, XCircle, Car, FlagCheckered, TreeEvergreen, BookmarkSimple, ArrowUpRight } from '@phosphor-icons/react';
import type { CarLicense, CarModel } from './data';

export interface CarDriverRef {
    name: string;
    slug: string | null;
}

export interface CarEntry {
    _id?: string;
    startNumber?: string | null;
    regNumber?: string | null;
    carModel?: CarModel | null;
    owner?: string | null;
    license: CarLicense;
    reserved?: boolean | null;
    driver?: CarDriverRef | null;
}

type LicenseFilter = 'all' | 'racing' | 'rally' | 'reserved';
type ModelFilter = 'all' | 'Citroën C1' | 'Toyota Aygo' | 'Peugeot 107';

interface Props {
    cars: CarEntry[];
}

const MODEL_FILTERS: { id: ModelFilter; label: string }[] = [
    { id: 'all', label: 'Alle' },
    { id: 'Citroën C1', label: 'Citroën C1' },
    { id: 'Toyota Aygo', label: 'Toyota Aygo' },
    { id: 'Peugeot 107', label: 'Peugeot 107' },
];

function getCarKey(car: CarEntry, idx: number): string {
    if (car._id) return car._id;
    return `${car.license}-${car.reserved ? 'reserved' : 'built'}-${car.startNumber ?? 'nostart'}-${car.regNumber ?? 'noreg'}-${idx}`;
}

function OwnerCell({ car }: { car: CarEntry }) {
    const displayName = car.owner || car.driver?.name;

    if (!displayName) {
        return (
            <span className="text-slate-400 font-normal italic text-sm md:text-base">
                Ikke oppgitt
            </span>
        );
    }

    if (car.driver?.slug) {
        return (
            <Link
                href={`/sjaforer/${car.driver.slug}`}
                className="inline-flex items-center gap-1 text-slate-900 hover:text-brand-red transition-colors group"
                title={`Se sjåførprofil for ${car.driver.name}`}
            >
                <span className="group-hover:underline underline-offset-4">{displayName}</span>
                <ArrowUpRight
                    size={15}
                    weight="bold"
                    className="text-slate-400 group-hover:text-brand-red shrink-0 transition-colors"
                />
            </Link>
        );
    }

    return <>{displayName}</>;
}

function CarModelBadge({ model, reserved }: { model?: string | null; reserved?: boolean | null }) {
    if (!model && reserved) {
        return <span className="text-slate-400 text-xs font-normal italic whitespace-nowrap">Ikke bygget</span>;
    }

    if (!model) {
        return <span className="text-slate-400 font-normal">—</span>;
    }

    const colorClass =
        model === 'Toyota Aygo'
            ? 'bg-red-50 text-red-800 border-red-200'
            : model === 'Citroën C1'
              ? 'bg-slate-100 text-slate-800 border-slate-300'
              : model === 'Peugeot 107'
                ? 'bg-blue-50 text-blue-800 border-blue-200'
                : 'bg-slate-100 text-slate-700 border-slate-200';

    return (
        <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${colorClass}`}
        >
            {model}
        </span>
    );
}

function LicenseBadge({ license, reserved }: { license: CarLicense; reserved?: boolean | null }) {
    if (reserved) {
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-dashed bg-white text-slate-700 border-slate-400 whitespace-nowrap">
                <BookmarkSimple size={13} weight="fill" className="text-slate-500 shrink-0" />
                <span>Reservert</span>
            </span>
        );
    }

    if (license === 'kombi') {
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-purple-50 text-purple-900 border-purple-200 whitespace-nowrap">
                <FlagCheckered size={13} weight="fill" className="text-brand-red shrink-0" />
                <TreeEvergreen size={13} weight="fill" className="text-amber-600 shrink-0" />
                <span>Racing &amp; Rally</span>
            </span>
        );
    }

    if (license === 'rally') {
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-900 border-amber-300 whitespace-nowrap">
                <TreeEvergreen size={13} weight="fill" className="text-amber-600 shrink-0" />
                <span>Rally</span>
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-slate-100 text-slate-800 border-slate-300 whitespace-nowrap">
            <FlagCheckered size={13} weight="fill" className="text-brand-red shrink-0" />
            <span>Racing</span>
        </span>
    );
}

function CarIdentifier({ car, licenseFilter }: { car: CarEntry; licenseFilter: LicenseFilter }) {
    const showMissingRegHint = car.license === 'kombi' && !car.regNumber && licenseFilter === 'rally';

    if (!car.startNumber && !car.regNumber) {
        return <span className="text-slate-400 font-normal">—</span>;
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {car.startNumber && (
                <span
                    className={
                        car.reserved
                            ? 'inline-flex items-center justify-center min-w-12 px-2.5 py-1 rounded-lg border-2 border-dashed border-slate-400 bg-slate-100 text-slate-700 font-sans font-extrabold tabular-nums text-base tracking-wide'
                            : 'inline-flex items-center justify-center min-w-12 px-2.5 py-1 rounded-lg bg-slate-900 text-white font-sans font-extrabold tabular-nums text-base tracking-wide'
                    }
                >
                    {car.startNumber}
                </span>
            )}
            {car.regNumber && (
                <span className="inline-flex items-center rounded-md border border-slate-300 border-l-[5px] border-l-blue-700 bg-slate-50 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-slate-900 whitespace-nowrap">
                    {car.regNumber}
                </span>
            )}
            {showMissingRegHint && (
                <span className="text-xs text-slate-400 italic whitespace-nowrap">Reg.nr. mangler</span>
            )}
        </div>
    );
}

export default function CarRegistry({ cars }: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [licenseFilter, setLicenseFilter] = useState<LicenseFilter>('all');
    const [modelFilter, setModelFilter] = useState<ModelFilter>('all');

    const builtCars = useMemo(() => cars.filter((c) => !c.reserved), [cars]);

    const licenseCounts = useMemo(
        () => ({
            all: builtCars.length,
            racing: builtCars.filter((c) => c.license === 'racing' || c.license === 'kombi').length,
            rally: builtCars.filter((c) => c.license === 'rally' || c.license === 'kombi').length,
            reserved: cars.filter((c) => c.reserved).length,
        }),
        [cars, builtCars]
    );

    const normalizedQuery = searchQuery.trim().replace(/^#/, '').toLowerCase();

    const filteredCars = useMemo(() => {
        const terms = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

        return cars.filter((car) => {
            if (licenseFilter === 'reserved' && !car.reserved) {
                return false;
            }
            if (licenseFilter === 'racing' && car.license !== 'racing' && car.license !== 'kombi') {
                return false;
            }
            if (licenseFilter === 'rally' && (car.reserved || (car.license !== 'rally' && car.license !== 'kombi'))) {
                return false;
            }

            if (modelFilter !== 'all' && car.carModel !== modelFilter) {
                return false;
            }

            if (terms.length > 0) {
                const haystack = [
                    car.startNumber || '',
                    car.startNumber ? `#${car.startNumber}` : '',
                    car.regNumber || '',
                    car.regNumber ? car.regNumber.replace(/\s+/g, '') : '',
                    car.owner || '',
                    car.driver?.name || '',
                    car.carModel || '',
                    car.license === 'kombi' ? 'racing rally kombi kombilisens' : car.license,
                    car.reserved ? 'reservert reserverte' : '',
                ]
                    .join(' ')
                    .toLowerCase();

                if (!terms.every((term) => haystack.includes(term))) {
                    return false;
                }
            }

            return true;
        });
    }, [cars, normalizedQuery, licenseFilter, modelFilter]);

    const filteredBuiltCount = filteredCars.filter((c) => !c.reserved).length;
    const filteredReservedCount = filteredCars.length - filteredBuiltCount;

    const hasActiveFilters = searchQuery.trim() !== '' || licenseFilter !== 'all' || modelFilter !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setLicenseFilter('all');
        setModelFilter('all');
    };

    return (
        <div className="space-y-8">
            {/* License, Search & Model Filter */}
            <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm space-y-4">
                {/* Discipline / License Tabs */}
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer etter gren eller status">
                    <button
                        type="button"
                        aria-pressed={licenseFilter === 'all'}
                        onClick={() => setLicenseFilter('all')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer border ${
                            licenseFilter === 'all'
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                    >
                        <span>Alle</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                                licenseFilter === 'all'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-slate-200/80 text-slate-700'
                            }`}
                        >
                            {licenseCounts.all}
                        </span>
                    </button>

                    <button
                        type="button"
                        aria-pressed={licenseFilter === 'racing'}
                        onClick={() => setLicenseFilter('racing')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer border ${
                            licenseFilter === 'racing'
                                ? 'bg-brand-red text-white border-brand-red shadow-xs'
                                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                    >
                        <FlagCheckered
                            size={16}
                            weight="fill"
                            className={licenseFilter === 'racing' ? 'text-white' : 'text-brand-red'}
                        />
                        <span>Racing</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                                licenseFilter === 'racing'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-slate-200/80 text-slate-700'
                            }`}
                        >
                            {licenseCounts.racing}
                        </span>
                    </button>

                    <button
                        type="button"
                        aria-pressed={licenseFilter === 'rally'}
                        onClick={() => setLicenseFilter('rally')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer border ${
                            licenseFilter === 'rally'
                                ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                    >
                        <TreeEvergreen
                            size={16}
                            weight="fill"
                            className={licenseFilter === 'rally' ? 'text-slate-950' : 'text-amber-600'}
                        />
                        <span>Rally</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                                licenseFilter === 'rally'
                                    ? 'bg-slate-950/15 text-slate-950'
                                    : 'bg-slate-200/80 text-slate-700'
                            }`}
                        >
                            {licenseCounts.rally}
                        </span>
                    </button>

                    {licenseCounts.reserved > 0 && (
                        <button
                            type="button"
                            aria-pressed={licenseFilter === 'reserved'}
                            onClick={() => setLicenseFilter('reserved')}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer border ${
                                licenseFilter === 'reserved'
                                    ? 'bg-slate-700 text-white border-slate-700 shadow-xs'
                                    : 'bg-white text-slate-700 border-dashed border-slate-300 hover:bg-slate-100'
                            }`}
                        >
                            <BookmarkSimple
                                size={16}
                                weight="fill"
                                className={licenseFilter === 'reserved' ? 'text-white' : 'text-slate-500'}
                            />
                            <span>Reservert</span>
                            <span
                                className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                                    licenseFilter === 'reserved'
                                        ? 'bg-white/20 text-white'
                                        : 'bg-slate-200/80 text-slate-700'
                                }`}
                            >
                                {licenseCounts.reserved}
                            </span>
                        </button>
                    )}
                </div>

                {/* Search Input */}
                <div className="relative">
                    <MagnifyingGlass
                        size={20}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Søk på startnummer, reg.nr., eier eller biltype..."
                        aria-label="Søk på startnummer, reg.nr., eier eller biltype"
                        className="w-full pl-11 pr-10 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Tøm søk"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            <XCircle size={20} weight="fill" />
                        </button>
                    )}
                </div>

                {/* Model Filter & Counter */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer etter biltype">
                        {MODEL_FILTERS.map((option) => {
                            const active = modelFilter === option.id;
                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setModelFilter(option.id)}
                                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer border ${
                                        active
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-500">
                        <span>
                            {licenseFilter === 'reserved' ? (
                                <>
                                    Viser <strong className="text-slate-900">{filteredReservedCount}</strong>{' '}
                                    {filteredReservedCount === 1 ? 'reservert startnummer' : 'reserverte startnummer'}
                                </>
                            ) : (
                                <>
                                    Viser <strong className="text-slate-900">{filteredBuiltCount}</strong> av{' '}
                                    <strong className="text-slate-900">{builtCars.length}</strong> biler
                                    {filteredReservedCount > 0 && (
                                        <span className="text-slate-400">
                                            {' '}
                                            (+ {filteredReservedCount}{' '}
                                            {filteredReservedCount === 1 ? 'reservert nr.' : 'reserverte nr.'})
                                        </span>
                                    )}
                                </>
                            )}
                        </span>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="text-brand-red hover:underline font-semibold cursor-pointer"
                            >
                                Nullstill
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Car List */}
            {filteredCars.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                    <Car size={48} className="text-slate-300 mx-auto mb-4" />
                    <h2 className="text-lg font-conthrax uppercase text-slate-800 mb-2">
                        Ingen treff i registeret
                    </h2>
                    <p className="text-slate-500 mb-6">
                        Prøv et annet søkeord eller nullstill filtrene.
                    </p>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="px-5 py-2.5 rounded-full bg-brand-red text-white font-semibold text-sm hover:bg-red-700 transition cursor-pointer"
                    >
                        Vis alle biler
                    </button>
                </div>
            ) : (
                <>
                    {/* Desktop / Tablet Table */}
                    <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-900 text-white text-xs font-conthrax uppercase tracking-wider">
                                    <th scope="col" className="py-4 px-5 w-52">Startnr. / Reg.nr.</th>
                                    <th scope="col" className="py-4 px-5">Eier</th>
                                    <th scope="col" className="py-4 px-5 w-44">Lisens / Status</th>
                                    <th scope="col" className="py-4 px-5 w-44">Biltype</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {filteredCars.map((car, idx) => (
                                    <tr
                                        key={getCarKey(car, idx)}
                                        className={
                                            car.reserved
                                                ? 'bg-slate-50/70 hover:bg-slate-100/70 transition-colors'
                                                : 'hover:bg-slate-50 transition-colors'
                                        }
                                    >
                                        <td className="py-4 px-5">
                                            <CarIdentifier car={car} licenseFilter={licenseFilter} />
                                        </td>
                                        <td className="py-4 px-5 text-base md:text-lg font-bold text-slate-900">
                                            <OwnerCell car={car} />
                                        </td>
                                        <td className="py-4 px-5">
                                            <LicenseBadge license={car.license} reserved={car.reserved} />
                                        </td>
                                        <td className="py-4 px-5">
                                            <CarModelBadge model={car.carModel} reserved={car.reserved} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="grid grid-cols-1 gap-3 sm:hidden">
                        {filteredCars.map((car, idx) => (
                            <div
                                key={getCarKey(car, idx)}
                                className={`rounded-2xl border p-4 shadow-xs space-y-2.5 ${
                                    car.reserved
                                        ? 'bg-slate-50/90 border-dashed border-slate-300'
                                        : 'bg-white border-slate-200'
                                }`}
                            >
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                    <CarIdentifier car={car} licenseFilter={licenseFilter} />
                                    <div className="text-base font-bold text-slate-900 min-w-0">
                                        <OwnerCell car={car} />
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <LicenseBadge license={car.license} reserved={car.reserved} />
                                    <CarModelBadge model={car.carModel} reserved={car.reserved} />
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
