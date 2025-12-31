'use client';

import { useState, useEffect } from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface ActionItem {
    id: string;
    type: 'renouvellement' | 'impaye';
    client: { nom: string; prenom: string };
    produit: { nom: string };
    jours: number;
    montant: number;
    urgence: 'haute' | 'moyenne' | 'basse';
}

function getUrgenceColor(urgence: string) {
    switch (urgence) {
        case 'haute': return 'var(--color-danger)';
        case 'moyenne': return 'var(--color-warning)';
        default: return 'var(--color-info)';
    }
}

function getTypeLabel(type: string, jours: number) {
    if (type === 'impaye') return `Impayé ${Math.abs(jours)}j`;
    if (jours < 0) return `J${jours}`;
    if (jours === 0) return 'Aujourd\'hui';
    return `J+${jours}`;
}

export function ActionsATraiter() {
    const [actions, setActions] = useState<ActionItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActions = async () => {
            try {
                const response = await fetch('/api/dashboard');
                const result = await response.json();
                setActions(result.aTraiter || []);
            } catch (error) {
                console.error('Error fetching actions:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchActions();
    }, []);

    if (loading) {
        return (
            <section className="mb-6">
                <div className="section-header">
                    <h2 className="section-title">
                        <Bell size={16} />
                        À traiter
                    </h2>
                </div>
                <div className="space-y-2">
                    {[1, 2].map((i) => (
                        <div key={i} className="card-static list-item animate-pulse">
                            <div className="avatar bg-[var(--color-bg-secondary)]" />
                            <div className="list-item-content">
                                <div className="h-4 bg-[var(--color-bg-secondary)] rounded w-32 mb-2" />
                                <div className="h-3 bg-[var(--color-bg-secondary)] rounded w-24" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (actions.length === 0) {
        return (
            <section className="mb-6">
                <div className="section-header">
                    <h2 className="section-title">
                        <Bell size={16} />
                        À traiter
                    </h2>
                </div>
                <div className="card-static p-6 text-center text-[var(--color-text-muted)]">
                    <p>Aucune action urgente 🎉</p>
                </div>
            </section>
        );
    }

    return (
        <section className="mb-6">
            <div className="section-header">
                <h2 className="section-title">
                    <Bell size={16} />
                    À traiter
                </h2>
                <Link href="/relances" className="btn btn-ghost btn-sm">
                    Voir tout
                    <ChevronRight size={14} />
                </Link>
            </div>

            <div className="space-y-2">
                {actions.slice(0, 5).map((action) => (
                    <Link
                        key={action.id}
                        href={`/abonnements/${action.id}`}
                        className="card list-item"
                    >
                        <div
                            className="avatar"
                            style={{
                                background: getUrgenceColor(action.urgence),
                                opacity: 0.9
                            }}
                        >
                            {action.client?.prenom?.charAt(0) || '?'}{action.client?.nom?.charAt(0) || ''}
                        </div>
                        <div className="list-item-content">
                            <div className="list-item-title">
                                {action.client?.prenom} {action.client?.nom}
                            </div>
                            <div className="list-item-subtitle">
                                {action.produit?.nom} • {action.montant}€
                            </div>
                        </div>
                        <span
                            className={`badge ${action.urgence === 'haute' ? 'badge-danger' :
                                    action.urgence === 'moyenne' ? 'badge-warning' : 'badge-info'
                                }`}
                        >
                            {getTypeLabel(action.type, action.jours)}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
