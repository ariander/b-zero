'use client';

import { useMemo, useState } from 'react';
import { MagnifyingGlass, XCircle, Car } from '@phosphor-icons/react';
import type { CarEntry } from './data';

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

function CarModelBadge({ model }: { model?: string }) {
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

export default function CarRegistry({ cars }: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [modelFilter, setModelFilter] = useState<ModelFilter>('all');

    const stats = useMemo(() => {
        let c1 = 0;
        let aygo = 0;
        let p107 = 0;

        for (const car of cars) {
            if (car.carModel === 'Citroën C1') c1++;
            else if (car.carModel === 'Toyota Aygo') aygo++;
            else if (car.carModel === 'Peugeot 107') p107++;
        }

        return {
            total: cars.length,
            c1,
            aygo,
            p107,
        };
    }, [cars]);

    const normalizedQuery = searchQuery.trim().replace(/^#/, '').toLowerCase();

    const filteredCars = useMemo(() => {
        const terms = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

        return cars.filter((car) => {
            if (modelFilter !== 'all' && car.carModel !== modelFilter) {
                return false;
            }

            if (terms.length > 0) {
                const haystack = [
                    car.startNumber,
                    `#${car.startNumber}`,
                    car.owner || '',
                    car.carModel || '',
                ]
                    .join(' ')
                    .toLowerCase();

                if (!terms.every((term) => haystack.includes(term))) {
                    return false;
                }
            }

            return true;
        });
    }, [cars, normalizedQuery, modelFilter]);

    const hasActiveFilters = searchQuery.trim() !== '' || modelFilter !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setModelFilter('all');
    };

    return (
        <div className="space-y-8">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                    <p className="text-xs font-conthrax uppercase tracking-wider text-slate-500 mb-1">
                        Bygde biler totalt
                    </p>
                    <p className="text-3xl font-conthrax text-slate-900">{stats.total}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                    <p className="text-xs font-conthrax uppercase tracking-wider text-slate-500 mb-1">
                        Citroën C1
                    </p>
                    <p className="text-3xl font-conthrax text-slate-800">{stats.c1}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                    <p className="text-xs font-conthrax uppercase tracking-wider text-slate-500 mb-1">
                        Toyota Aygo
                    </p>
                    <p className="text-3xl font-conthrax text-brand-red">{stats.aygo}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                    <p className="text-xs font-conthrax uppercase tracking-wider text-slate-500 mb-1">
                        Peugeot 107
                    </p>
                    <p className="text-3xl font-conthrax text-blue-700">{stats.p107}</p>
                </div>
            </div>

            {/* Search & Model Filter */}
            <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="relative">
                    <MagnifyingGlass
                        size={20}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Søk på startnummer, eier eller biltype..."
                        aria-label="Søk på startnummer, eier eller biltype"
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
                            Viser <strong className="text-slate-900">{filteredCars.length}</strong> av{' '}
                            <strong className="text-slate-900">{cars.length}</strong> biler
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
                                    <th scope="col" className="py-4 px-5 w-32">Startnr.</th>
                                    <th scope="col" className="py-4 px-5">Eier</th>
                                    <th scope="col" className="py-4 px-5 w-48">Biltype</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {filteredCars.map((car) => (
                                    <tr
                                        key={car.startNumber}
                                        className="hover:bg-slate-50 transition-colors"
                                    >
                                        <td className="py-4 px-5">
                                            <span className="inline-flex items-center justify-center min-w-[3.25rem] px-2.5 py-1 rounded-lg bg-slate-900 text-white font-conthrax text-sm">
                                                #{car.startNumber}
                                            </span>
                                        </td>
                                        <td className="py-4 px-5 text-base md:text-lg font-bold text-slate-900">
                                            {car.owner || (
                                                <span className="text-slate-400 font-normal italic text-sm md:text-base">
                                                    Ikke oppgitt
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-5">
                                            <CarModelBadge model={car.carModel} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="grid grid-cols-1 gap-3 sm:hidden">
                        {filteredCars.map((car) => (
                            <div
                                key={car.startNumber}
                                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="inline-flex items-center justify-center min-w-[3.25rem] px-2.5 py-1.5 rounded-xl bg-slate-900 text-white font-conthrax text-sm shrink-0">
                                        #{car.startNumber}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-base font-bold text-slate-900 truncate">
                                            {car.owner || (
                                                <span className="text-slate-400 font-normal italic text-sm">
                                                    Ikke oppgitt
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="shrink-0">
                                    <CarModelBadge model={car.carModel} />
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
