'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout';
import { Save, Loader2 } from 'lucide-react';

interface Paiement {
    id: string;
    montant_attendu: number;
    montant_recu: number | null;
    statut: string;
    abonnement?: {
        client?: { nom: string; prenom: string };
        produit?: { nom: string };
    };
}

export default function EncaissementPage() {
    const params = useParams();
    const router = useRouter();
    const paiementId = params.id as string;

    const [paiement, setPaiement] = useState<Paiement | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        montant_recu: '',
        mode: 'virement' as 'virement' | 'paypal' | 'revolut',
        reference: '',
        notes: '',
    });

    useEffect(() => {
        const fetchPaiement = async () => {
            try {
                const response = await fetch(`/api/paiements/${paiementId}`);
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || 'Paiement non trouvé');
                }

                setPaiement(result.data);
                setFormData(prev => ({
                    ...prev,
                    montant_recu: result.data.montant_attendu.toString(),
                }));
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erreur inconnue');
            } finally {
                setLoading(false);
            }
        };

        fetchPaiement();
    }, [paiementId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSaving(true);

        try {
            const response = await fetch(`/api/paiements/${paiementId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    montant_recu: parseFloat(formData.montant_recu),
                    mode: formData.mode,
                    reference: formData.reference || null,
                    notes: formData.notes || null,
                    date_paiement: new Date().toISOString().split('T')[0],
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur lors de l\'encaissement');
            }

            router.push('/paiements');
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <Header title="Chargement..." backHref="/paiements" />
                <main className="page">
                    <div className="flex items-center justify-center py-12">
                        <Loader2 size={32} className="animate-spin" />
                    </div>
                </main>
            </>
        );
    }

    if (error || !paiement) {
        return (
            <>
                <Header title="Erreur" backHref="/paiements" />
                <main className="page">
                    <div className="empty-state">
                        <p className="text-[var(--color-danger)]">{error || 'Paiement non trouvé'}</p>
                    </div>
                </main>
            </>
        );
    }

    return (
        <>
            <Header title="Encaisser" backHref="/paiements" />
            <main className="page">
                {/* Info paiement */}
                <div className="card-static p-4 mb-4">
                    <h3 className="font-semibold mb-2">
                        {paiement.abonnement?.client?.prenom} {paiement.abonnement?.client?.nom}
                    </h3>
                    <p className="text-[var(--color-text-muted)]">
                        {paiement.abonnement?.produit?.nom}
                    </p>
                    <p className="text-2xl font-bold mt-2">
                        {paiement.montant_attendu.toFixed(2)} €
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="p-4 rounded-lg text-sm" style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: 'var(--color-danger)'
                        }}>
                            {error}
                        </div>
                    )}

                    <div>
                        <label htmlFor="montant_recu" className="label">Montant reçu (€) *</label>
                        <input
                            type="number"
                            id="montant_recu"
                            name="montant_recu"
                            value={formData.montant_recu}
                            onChange={handleChange}
                            required
                            step="0.01"
                            min="0"
                            className="input"
                        />
                    </div>

                    <div>
                        <label htmlFor="mode" className="label">Mode de paiement *</label>
                        <select
                            id="mode"
                            name="mode"
                            value={formData.mode}
                            onChange={handleChange}
                            required
                            className="input"
                        >
                            <option value="virement">Virement</option>
                            <option value="paypal">PayPal</option>
                            <option value="revolut">Revolut</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="reference" className="label">Référence</label>
                        <input
                            type="text"
                            id="reference"
                            name="reference"
                            value={formData.reference}
                            onChange={handleChange}
                            className="input"
                            placeholder="REF-123456"
                        />
                    </div>

                    <div>
                        <label htmlFor="notes" className="label">Notes</label>
                        <textarea
                            id="notes"
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows={2}
                            className="input"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Encaissement...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Confirmer l'encaissement
                            </>
                        )}
                    </button>
                </form>
            </main>
        </>
    );
}
