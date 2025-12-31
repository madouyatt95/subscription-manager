'use client';

import { Calendar, ChevronRight } from 'lucide-react';
import Link from 'next/link';

// TODO: Replace with real data from API
const mockEcheances = [
    { date: '15/12', count: 2 },
    { date: '18/12', count: 1 },
    { date: '22/12', count: 3 },
];

export function EcheancesProchaines() {
    return (
        <section className="mb-6">
            <div className="section-header">
                <h2 className="section-title">
                    <Calendar size={16} />
                    Prochaines échéances
                </h2>
                <Link href="/calendrier" className="btn btn-ghost btn-sm">
                    Calendrier
                    <ChevronRight size={14} />
                </Link>
            </div>

            <div className="card-static p-4">
                <div className="flex gap-4">
                    {mockEcheances.map((e, i) => (
                        <div key={i} className="flex-1 text-center">
                            <div className="text-sm text-[var(--color-text-muted)] mb-1">
                                {e.date}
                            </div>
                            <div
                                className="w-10 h-10 mx-auto rounded-full flex items-center justify-center font-semibold"
                                style={{
                                    background: 'var(--color-accent-gradient)',
                                    boxShadow: 'var(--shadow-glow)'
                                }}
                            >
                                {e.count}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
