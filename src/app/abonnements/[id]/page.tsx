'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout';
import {
    Save, Loader2, Trash2, RefreshCw, Calendar,
    CreditCard, User, Package, Edit2, X, Check
} from 'lucide-react';
import { Abonnement, Produit } from '@/types/database';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const statutColors: Record<string, string> = {
    actif: 'var(--color-success)',
    en_pause: 'var(--color-warning)',
    annule: 'var(--color-text-muted)',
    expire: 'var(--color-danger)',
};

const typeLabels: Record<string, string> = {
    mensuel: 'Mensuel',
    annuel: 'Annuel',
    date_fixe: 'Forfait',
};

export default function AbonnementDetailPage() {
    const params = useParams();
    const router = useRouter();
    const abonnementId = params.id as string;

    const [abonnement, setAbonnement] = useState<Abonnement | null>(null);
    const [produits, setProduits] = useState<Produit[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [renewing, setRenewing] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        type: 'mensuel' as 'mensuel' | 'annuel' | 'date_fixe',
        montant: '',
        notes: '',
        statut: 'actif' as 'actif' | 'en_pause' | 'annule' | 'expire',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [aboRes, produitsRes] = await Promise.all([
                    fetch(`/api/abonnements/${abonnementId}`),
                    fetch('/api/produits'),
                ]);

                const aboData = await aboRes.json();
                const produitsData = await produitsRes.json();

                if (!aboRes.ok) {
                    throw new Error(aboData.error || 'Abonnement non trouvé');
                }

                setAbonnement(aboData.data);
                setProduits(produitsData.data || []);
                setFormData({
                    type: aboData.data.type,
                    montant: aboData.data.montant.toString(),
                    notes: aboData.data.notes || '',
                    statut: aboData.data.statut,
                });
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erreur inconnue');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [abonnementId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Auto-update montant when type changes
        if (name === 'type' && abonnement?.produit) {
            const produit = abonnement.produit;
            let montant = 0;
            if (value === 'mensuel' && produit.prix_mensuel) montant = produit.prix_mensuel;
            else if (value === 'annuel' && produit.prix_annuel) montant = produit.prix_annuel;
            else if (value === 'date_fixe' && produit.prix_forfait) montant = produit.prix_forfait;
            if (montant > 0) {
                setFormData(prev => ({ ...prev, montant: montant.toString() }));
            }
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);

        try {
            const response = await fetch(`/api/abonnements/${abonnementId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: formData.type,
                    montant: parseFloat(formData.montant),
                    notes: formData.notes,
                    statut: formData.statut,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur lors de la modification');
            }

            setAbonnement(result.data);
            setEditing(false);
            setSuccessMessage('Abonnement modifié avec succès');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur');
        } finally {
            setSaving(false);
        }
    };

    const handleRenew = async () => {
        if (!confirm('Renouveler cet abonnement ? Un nouveau paiement sera créé.')) return;

        setRenewing(true);
        setError(null);

        try {
            const response = await fetch(`/api/abonnements/${abonnementId}/renew`, {
                method: 'POST',
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur lors du renouvellement');
            }

            setAbonnement(result.data);
            setSuccessMessage('Abonnement renouvelé ! Nouveau paiement créé.');
            setTimeout(() => setSuccessMessage(null), 4000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur');
        } finally {
            setRenewing(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Supprimer cet abonnement ? Cette action est irréversible. Tous les paiements associés seront également supprimés.')) return;

        setDeleting(true);
        try {
            const response = await fetch(`/api/abonnements/${abonnementId}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Erreur lors de la suppression');
            router.push('/clients');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <>
                <Header title="Chargement..." backHref="/clients" />
                <main className="page">
                    <div className="flex items-center justify-center py-12">
                        <Loader2 size={32} className="animate-spin text-[var(--color-accent-primary)]" />
                    </div>
                </main>
            </>
        );
    }

    if (error && !abonnement) {
        return (
            <>
                <Header title="Erreur" backHref="/clients" />
                <main className="page">
                    <div className="empty-state">
                        <p className="text-[var(--color-danger)]">{error}</p>
                    </div>
                </main>
            </>
        );
    }

    if (!abonnement) return null;

    const formatDate = (dateStr: string) => {
        return format(new Date(dateStr), 'dd MMM yyyy', { locale: fr });
    };

    return (
        <>
            <Header
                title={abonnement.produit?.nom || 'Abonnement'}
                backHref={abonnement.client ? `/clients/${abonnement.client.id}` : '/clients'}
                actions={
                    !editing && (
                        <button onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">
                            <Edit2 size={16} />
                            Modifier
                        </button>
                    )
                }
            />
            <main className="page">
                {/* Success Message */}
                {successMessage && (
                    <div className="p-4 rounded-lg text-sm mb-4" style={{
                        background: 'rgba(34, 197, 94, 0.15)',
                        border: '1px solid rgba(34, 197, 94, 0.3)',
                        color: 'var(--color-success)'
                    }}>
                        <div className="flex items-center gap-2">
                            <Check size={18} />
                            {successMessage}
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="p-4 rounded-lg text-sm mb-4" style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: 'var(--color-danger)'
                    }}>
                        {error}
                    </div>
                )}

                {/* Client Info */}
                {abonnement.client && (
                    <div className="card-static p-4 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="avatar">
                                <User size={20} />
                            </div>
                            <div>
                                <h3 className="font-semibold">{abonnement.client.prenom} {abonnement.client.nom}</h3>
                                <p className="text-sm text-[var(--color-text-muted)]">{abonnement.client.email}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Subscription Details / Edit Form */}
                <div className="card-static p-4 mb-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold flex items-center gap-2">
                            <Package size={18} />
                            Détails de l'abonnement
                        </h3>
                        <span
                            className="badge"
                            style={{
                                background: `${statutColors[abonnement.statut]}20`,
                                color: statutColors[abonnement.statut]
                            }}
                        >
                            {abonnement.statut.charAt(0).toUpperCase() + abonnement.statut.slice(1).replace('_', ' ')}
                        </span>
                    </div>

                    {editing ? (
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="type" className="label">Type</label>
                                <select
                                    id="type"
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="input"
                                >
                                    <option value="mensuel">Mensuel</option>
                                    <option value="annuel">Annuel</option>
                                    <option value="date_fixe">Forfait (date fixe)</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="montant" className="label">Montant (€)</label>
                                <input
                                    type="number"
                                    id="montant"
                                    name="montant"
                                    value={formData.montant}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                    className="input"
                                />
                            </div>

                            <div>
                                <label htmlFor="statut" className="label">Statut</label>
                                <select
                                    id="statut"
                                    name="statut"
                                    value={formData.statut}
                                    onChange={handleChange}
                                    className="input"
                                >
                                    <option value="actif">Actif</option>
                                    <option value="en_pause">En pause</option>
                                    <option value="annule">Annulé</option>
                                    <option value="expire">Expiré</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="notes" className="label">Notes</label>
                                <textarea
                                    id="notes"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows={3}
                                    className="input"
                                    placeholder="Notes optionnelles..."
                                />
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="btn btn-primary flex-1"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Enregistrement...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            Enregistrer
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={() => setEditing(false)}
                                    className="btn btn-secondary"
                                >
                                    <X size={18} />
                                    Annuler
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
                                <span className="text-[var(--color-text-muted)]">Produit</span>
                                <span className="font-medium">{abonnement.produit?.nom}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
                                <span className="text-[var(--color-text-muted)]">Type</span>
                                <span>{typeLabels[abonnement.type]}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
                                <span className="text-[var(--color-text-muted)]">Montant</span>
                                <span className="font-semibold text-[var(--color-accent-primary)]">
                                    {abonnement.montant.toFixed(2)} €
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
                                <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                                    <Calendar size={14} />
                                    Début
                                </span>
                                <span>{formatDate(abonnement.date_debut)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-[var(--color-border)]">
                                <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                                    <Calendar size={14} />
                                    Fin / Échéance
                                </span>
                                <span>{formatDate(abonnement.date_fin)}</span>
                            </div>
                            {abonnement.notes && (
                                <div className="pt-2">
                                    <span className="text-[var(--color-text-muted)]">Notes</span>
                                    <p className="mt-1">{abonnement.notes}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Renew Action */}
                {!editing && (
                    <div className="card-static p-4 mb-4">
                        <h3 className="font-semibold flex items-center gap-2 mb-3">
                            <RefreshCw size={18} />
                            Renouvellement
                        </h3>
                        <p className="text-sm text-[var(--color-text-muted)] mb-4">
                            Prolonger l'abonnement d'une période ({typeLabels[abonnement.type].toLowerCase()})
                            et créer un nouveau paiement en attente.
                        </p>
                        <button
                            onClick={handleRenew}
                            disabled={renewing}
                            className="btn btn-primary w-full"
                        >
                            {renewing ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Renouvellement...
                                </>
                            ) : (
                                <>
                                    <RefreshCw size={18} />
                                    Renouveler l'abonnement
                                </>
                            )}
                        </button>
                    </div>
                )}

                {/* Danger Zone */}
                {!editing && (
                    <div className="card-static p-4 border border-[var(--color-danger)]">
                        <h3 className="font-semibold text-[var(--color-danger)] mb-3">Zone dangereuse</h3>
                        <p className="text-sm text-[var(--color-text-muted)] mb-4">
                            La suppression de l'abonnement entraînera également la suppression de tous les paiements associés.
                        </p>
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="btn btn-danger w-full"
                        >
                            {deleting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Suppression...
                                </>
                            ) : (
                                <>
                                    <Trash2 size={18} />
                                    Supprimer l'abonnement
                                </>
                            )}
                        </button>
                    </div>
                )}
            </main>
        </>
    );
}
