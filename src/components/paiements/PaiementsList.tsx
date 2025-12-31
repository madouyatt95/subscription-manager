'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CreditCard, RefreshCw } from 'lucide-react';
import { StatutPaiement } from '@/types/database';
import { formatDate, formatMontant, getStatutPaiementLabel } from '@/lib/utils/dates';

interface PaiementWithDetails {
    id: string;
    abonnement_id: string;
    montant_attendu: number;
    montant_recu: number | null;
    date_echeance: string;
    date_paiement: string | null;
    mode: string | null;
    statut: StatutPaiement;
    reference: string | null;
    abonnement?: {
        client?: { nom: string; prenom: string };
        produit?: { nom: string };
    };
}

const statusFilters: { value: StatutPaiement | 'all'; label: string }[] = [
    { value: 'all', label: 'Tous' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'paye', label: 'Payés' },
    { value: 'partiel', label: 'Partiels' },
];

function getStatutBadgeClass(statut: StatutPaiement): string {
    switch (statut) {
        case 'paye': return 'badge-success';
        case 'en_attente': return 'badge-warning';
        case 'partiel': return 'badge-info';
        case 'annule': return 'badge-neutral';
        default: return 'badge-neutral';
    }
}

export function PaiementsList() {
    const [paiements, setPaiements] = useState<PaiementWithDetails[]>([]);
    const [filter, setFilter] = useState<StatutPaiement | 'all'>('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPaiements = async () => {
        setLoading(true);
        setError(null);
        try {
            const url = filter === 'all' ? '/api/paiements' : `/api/paiements?statut=${filter}`;
            const response = await fetch(url);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur de chargement');
            }

            setPaiements(result.data || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPaiements();
    }, [filter]);

    const filteredPaiements = paiements;

    const totalEncaisse = paiements
        .filter(p => p.statut === 'paye')
        .reduce((sum, p) => sum + (p.montant_recu || 0), 0);

    const totalEnAttente = paiements
        .filter(p => p.statut !== 'paye' && p.statut !== 'annule')
        .reduce((sum, p) => sum + p.montant_attendu - (p.montant_recu || 0), 0);

    if (error) {
        return (
            <div className="empty-state">
                <p className="text-[var(--color-danger)] mb-4">{error}</p>
                <button onClick={fetchPaiements} className="btn btn-secondary">
                    <RefreshCw size={16} />
                    Réessayer
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Filter tabs */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                {statusFilters.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => setFilter(f.value)}
                        className={`btn btn-sm whitespace-nowrap ${filter === f.value ? 'btn-primary' : 'btn-secondary'
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading ? (
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="card-static list-item animate-pulse">
                            <div className="flex-1">
                                <div className="h-4 bg-[var(--color-bg-secondary)] rounded w-32 mb-2" />
                                <div className="h-3 bg-[var(--color-bg-secondary)] rounded w-24" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : filteredPaiements.length === 0 ? (
                <div className="empty-state">
                    <CreditCard size={48} />
                    <p>Aucun paiement</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {filteredPaiements.map((paiement) => (
                        <Link
                            key={paiement.id}
                            href={`/paiements/${paiement.id}`}
                            className="card list-item"
                        >
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-semibold">
                                        {paiement.abonnement?.client?.prenom} {paiement.abonnement?.client?.nom}
                                    </span>
                                    <span className="font-semibold">
                                        {formatMontant(paiement.montant_attendu)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm text-[var(--color-text-muted)]">
                                    <span>{paiement.abonnement?.produit?.nom || 'Produit'}</span>
                                    <span>{formatDate(paiement.date_echeance)}</span>
                                </div>
                            </div>
                            <span className={`badge ${getStatutBadgeClass(paiement.statut)}`}>
                                {getStatutPaiementLabel(paiement.statut)}
                            </span>
                        </Link>
                    ))}
                </div>
            )}

            {/* Summary */}
            {!loading && (
                <div className="mt-6 p-4 card-static">
                    <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                            <div className="text-2xl font-bold text-[var(--color-success)]">
                                {formatMontant(totalEncaisse)}
                            </div>
                            <div className="text-sm text-[var(--color-text-muted)]">Encaissé</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-[var(--color-warning)]">
                                {formatMontant(totalEnAttente)}
                            </div>
                            <div className="text-sm text-[var(--color-text-muted)]">En attente</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
