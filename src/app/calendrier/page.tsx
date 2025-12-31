'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout';
import {
    Clock, AlertTriangle, RefreshCw, Loader2,
    ChevronRight, Calendar, CheckCircle2
} from 'lucide-react';
import { Abonnement } from '@/types/database';
import { format, differenceInDays, isPast, isToday, isTomorrow, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';

interface GroupedEcheances {
    overdue: Abonnement[];
    today: Abonnement[];
    tomorrow: Abonnement[];
    thisWeek: Abonnement[];
    nextWeek: Abonnement[];
    later: Abonnement[];
}

export default function CalendrierPage() {
    const [abonnements, setAbonnements] = useState<Abonnement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [renewingId, setRenewingId] = useState<string | null>(null);

    useEffect(() => {
        fetchEcheances();
    }, []);

    const fetchEcheances = async () => {
        try {
            const response = await fetch('/api/abonnements?statut=actif');
            const result = await response.json();

            if (!response.ok) throw new Error(result.error);

            // Sort by prochaine_echeance
            const sorted = (result.data || []).sort((a: Abonnement, b: Abonnement) => {
                const dateA = new Date(a.prochaine_echeance || a.date_fin);
                const dateB = new Date(b.prochaine_echeance || b.date_fin);
                return dateA.getTime() - dateB.getTime();
            });

            setAbonnements(sorted);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickRenew = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm('Renouveler cet abonnement ?')) return;

        setRenewingId(id);
        try {
            const response = await fetch(`/api/abonnements/${id}/renew`, { method: 'POST' });
            if (!response.ok) throw new Error('Erreur');
            await fetchEcheances();
        } catch {
            alert('Erreur lors du renouvellement');
        } finally {
            setRenewingId(null);
        }
    };

    const groupEcheances = (): GroupedEcheances => {
        const now = new Date();
        const endOfWeek = addDays(now, 7);
        const endOfNextWeek = addDays(now, 14);

        const groups: GroupedEcheances = {
            overdue: [],
            today: [],
            tomorrow: [],
            thisWeek: [],
            nextWeek: [],
            later: [],
        };

        abonnements.forEach((abo) => {
            const echeance = new Date(abo.prochaine_echeance || abo.date_fin);

            if (isPast(echeance) && !isToday(echeance)) {
                groups.overdue.push(abo);
            } else if (isToday(echeance)) {
                groups.today.push(abo);
            } else if (isTomorrow(echeance)) {
                groups.tomorrow.push(abo);
            } else if (echeance <= endOfWeek) {
                groups.thisWeek.push(abo);
            } else if (echeance <= endOfNextWeek) {
                groups.nextWeek.push(abo);
            } else {
                groups.later.push(abo);
            }
        });

        return groups;
    };

    const renderEcheanceCard = (abo: Abonnement, isUrgent: boolean = false) => {
        const echeance = new Date(abo.prochaine_echeance || abo.date_fin);
        const daysUntil = differenceInDays(echeance, new Date());
        const isOverdue = isPast(echeance) && !isToday(echeance);

        return (
            <Link
                key={abo.id}
                href={`/abonnements/${abo.id}`}
                className={`flex items-center justify-between p-4 rounded-xl transition-all ${isUrgent || isOverdue
                        ? 'bg-[rgba(239,68,68,0.1)] border border-[var(--color-danger)]'
                        : 'bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)]'
                    }`}
            >
                <div className="flex items-center gap-3 flex-1">
                    <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold"
                        style={{
                            background: isOverdue ? 'rgba(239,68,68,0.2)' : 'var(--color-accent-primary-alpha)',
                            color: isOverdue ? 'var(--color-danger)' : 'var(--color-accent-primary)'
                        }}
                    >
                        {abo.client?.prenom?.charAt(0)}{abo.client?.nom?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate">
                            {abo.client?.prenom} {abo.client?.nom}
                        </div>
                        <div className="text-sm text-[var(--color-text-muted)] truncate">
                            {abo.produit?.nom} • {abo.montant.toFixed(2)} €
                        </div>
                        <div className="text-xs mt-1 flex items-center gap-1" style={{
                            color: isOverdue ? 'var(--color-danger)' : 'var(--color-text-muted)'
                        }}>
                            <Calendar size={12} />
                            {format(echeance, 'dd MMM yyyy', { locale: fr })}
                            {isOverdue && (
                                <span className="ml-1 font-medium">
                                    ({Math.abs(daysUntil)} jour{Math.abs(daysUntil) > 1 ? 's' : ''} de retard)
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => handleQuickRenew(abo.id, e)}
                        disabled={renewingId === abo.id}
                        className="btn btn-primary btn-sm"
                        title="Renouveler"
                    >
                        {renewingId === abo.id ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <RefreshCw size={16} />
                        )}
                    </button>
                    <ChevronRight size={18} className="text-[var(--color-text-muted)]" />
                </div>
            </Link>
        );
    };

    const renderSection = (title: string, items: Abonnement[], icon: React.ReactNode, isUrgent: boolean = false) => {
        if (items.length === 0) return null;

        return (
            <div className="mb-6">
                <h3 className="flex items-center gap-2 text-sm font-semibold mb-3" style={{
                    color: isUrgent ? 'var(--color-danger)' : 'var(--color-text-muted)'
                }}>
                    {icon}
                    {title}
                    <span className="ml-auto badge" style={{
                        background: isUrgent ? 'rgba(239,68,68,0.2)' : 'var(--color-bg-tertiary)',
                        color: isUrgent ? 'var(--color-danger)' : 'var(--color-text-secondary)'
                    }}>
                        {items.length}
                    </span>
                </h3>
                <div className="space-y-2">
                    {items.map((abo) => renderEcheanceCard(abo, isUrgent))}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <>
                <Header title="⏰ Échéances" />
                <main className="page">
                    <div className="flex items-center justify-center py-12">
                        <Loader2 size={32} className="animate-spin text-[var(--color-accent-primary)]" />
                    </div>
                </main>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Header title="⏰ Échéances" />
                <main className="page">
                    <div className="empty-state">
                        <p className="text-[var(--color-danger)]">{error}</p>
                        <button onClick={fetchEcheances} className="btn btn-primary mt-4">
                            Réessayer
                        </button>
                    </div>
                </main>
            </>
        );
    }

    const groups = groupEcheances();
    const hasAnyEcheances = abonnements.length > 0;

    return (
        <>
            <Header title="⏰ Échéances" />
            <main className="page">
                {!hasAnyEcheances ? (
                    <div className="empty-state">
                        <CheckCircle2 size={48} className="text-[var(--color-success)] mb-2" />
                        <p>Aucune échéance à venir</p>
                        <p className="text-sm text-[var(--color-text-muted)]">
                            Tous les abonnements sont à jour !
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Summary Card */}
                        <div className="card-static p-4 mb-6">
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <div className="text-2xl font-bold text-[var(--color-danger)]">
                                        {groups.overdue.length}
                                    </div>
                                    <div className="text-xs text-[var(--color-text-muted)]">En retard</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-[var(--color-warning)]">
                                        {groups.today.length + groups.tomorrow.length + groups.thisWeek.length}
                                    </div>
                                    <div className="text-xs text-[var(--color-text-muted)]">Cette semaine</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-[var(--color-accent-primary)]">
                                        {abonnements.length}
                                    </div>
                                    <div className="text-xs text-[var(--color-text-muted)]">Total actifs</div>
                                </div>
                            </div>
                        </div>

                        {/* Grouped Lists */}
                        {renderSection(
                            'En retard',
                            groups.overdue,
                            <AlertTriangle size={16} />,
                            true
                        )}
                        {renderSection(
                            "Aujourd'hui",
                            groups.today,
                            <Clock size={16} />,
                            true
                        )}
                        {renderSection(
                            'Demain',
                            groups.tomorrow,
                            <Clock size={16} />
                        )}
                        {renderSection(
                            'Cette semaine',
                            groups.thisWeek,
                            <Calendar size={16} />
                        )}
                        {renderSection(
                            'Semaine prochaine',
                            groups.nextWeek,
                            <Calendar size={16} />
                        )}
                        {renderSection(
                            'Plus tard',
                            groups.later,
                            <Calendar size={16} />
                        )}
                    </>
                )}
            </main>
        </>
    );
}
