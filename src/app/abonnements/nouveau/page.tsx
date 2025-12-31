'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout';
import { Save, Loader2 } from 'lucide-react';
import { Client, Produit } from '@/types/database';

export default function NouvelAbonnementPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [clients, setClients] = useState<Client[]>([]);
    const [produits, setProduits] = useState<Produit[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    const [formData, setFormData] = useState({
        client_id: '',
        produit_id: '',
        type: 'mensuel' as 'mensuel' | 'annuel' | 'date_fixe',
        date_debut: new Date().toISOString().split('T')[0],
        date_fin: '',
        montant: '',
        notes: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [clientsRes, produitsRes] = await Promise.all([
                    fetch('/api/clients'),
                    fetch('/api/produits'),
                ]);

                const clientsData = await clientsRes.json();
                const produitsData = await produitsRes.json();

                setClients(clientsData.data || []);
                setProduits(produitsData.data || [
                    { id: '1', nom: 'YouTube Premium', prix_mensuel: 5, prix_annuel: 50 },
                    { id: '2', nom: 'Gemini', prix_annuel: 20 },
                    { id: '3', nom: 'ChatGPT', prix_mensuel: 5, prix_forfait: 80 },
                ]);
            } catch (err) {
                console.error('Error loading data:', err);
            } finally {
                setLoadingData(false);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Auto-fill montant when produit changes
        if (name === 'produit_id') {
            const produit = produits.find(p => p.id === value);
            if (produit) {
                let montant = 0;
                if (formData.type === 'mensuel' && produit.prix_mensuel) montant = produit.prix_mensuel;
                else if (formData.type === 'annuel' && produit.prix_annuel) montant = produit.prix_annuel;
                else if (formData.type === 'date_fixe' && produit.prix_forfait) montant = produit.prix_forfait;
                setFormData(prev => ({ ...prev, montant: montant.toString() }));
            }
        }

        if (name === 'type') {
            const produit = produits.find(p => p.id === formData.produit_id);
            if (produit) {
                let montant = 0;
                if (value === 'mensuel' && produit.prix_mensuel) montant = produit.prix_mensuel;
                else if (value === 'annuel' && produit.prix_annuel) montant = produit.prix_annuel;
                else if (value === 'date_fixe' && produit.prix_forfait) montant = produit.prix_forfait;
                setFormData(prev => ({ ...prev, montant: montant.toString() }));
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const response = await fetch('/api/abonnements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    montant: parseFloat(formData.montant),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur lors de la création');
            }

            router.push('/clients');
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    if (loadingData) {
        return (
            <>
                <Header title="Nouvel Abonnement" backHref="/" />
                <main className="page">
                    <div className="flex items-center justify-center py-12">
                        <Loader2 size={32} className="animate-spin" />
                    </div>
                </main>
            </>
        );
    }

    return (
        <>
            <Header title="Nouvel Abonnement" backHref="/" />
            <main className="page">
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
                        <label htmlFor="client_id" className="label">Client *</label>
                        <select
                            id="client_id"
                            name="client_id"
                            value={formData.client_id}
                            onChange={handleChange}
                            required
                            className="input"
                        >
                            <option value="">Sélectionner un client</option>
                            {clients.map((client) => (
                                <option key={client.id} value={client.id}>
                                    {client.prenom} {client.nom}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="produit_id" className="label">Produit *</label>
                        <select
                            id="produit_id"
                            name="produit_id"
                            value={formData.produit_id}
                            onChange={handleChange}
                            required
                            className="input"
                        >
                            <option value="">Sélectionner un produit</option>
                            {produits.map((produit) => (
                                <option key={produit.id} value={produit.id}>
                                    {produit.nom}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="type" className="label">Type *</label>
                        <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            required
                            className="input"
                        >
                            <option value="mensuel">Mensuel</option>
                            <option value="annuel">Annuel</option>
                            <option value="date_fixe">Forfait (date fixe)</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="date_debut" className="label">Date de début *</label>
                        <input
                            type="date"
                            id="date_debut"
                            name="date_debut"
                            value={formData.date_debut}
                            onChange={handleChange}
                            required
                            className="input"
                        />
                    </div>

                    {formData.type === 'date_fixe' && (
                        <div>
                            <label htmlFor="date_fin" className="label">Date de fin *</label>
                            <input
                                type="date"
                                id="date_fin"
                                name="date_fin"
                                value={formData.date_fin}
                                onChange={handleChange}
                                required
                                className="input"
                            />
                        </div>
                    )}

                    <div>
                        <label htmlFor="montant" className="label">Montant (€) *</label>
                        <input
                            type="number"
                            id="montant"
                            name="montant"
                            value={formData.montant}
                            onChange={handleChange}
                            required
                            step="0.01"
                            min="0"
                            className="input"
                            placeholder="5.00"
                        />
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

                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Création...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Créer l'abonnement
                            </>
                        )}
                    </button>
                </form>
            </main>
        </>
    );
}
