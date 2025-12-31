'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2 } from 'lucide-react';
import { ClientForm as ClientFormType } from '@/types/database';

interface ClientFormProps {
    initialData?: ClientFormType;
    clientId?: string;
}

export function ClientForm({ initialData, clientId }: ClientFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState<ClientFormType>({
        nom: initialData?.nom ?? '',
        prenom: initialData?.prenom ?? '',
        email: initialData?.email ?? '',
        telephone: initialData?.telephone ?? '',
        notes: initialData?.notes ?? '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const response = await fetch(clientId ? `/api/clients/${clientId}` : '/api/clients', {
                method: clientId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur lors de la sauvegarde');
            }

            router.push('/clients');
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    return (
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
                <label htmlFor="nom" className="label">Nom *</label>
                <input
                    type="text"
                    id="nom"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                    className="input"
                    placeholder="Dupont"
                />
            </div>

            <div>
                <label htmlFor="prenom" className="label">Prénom</label>
                <input
                    type="text"
                    id="prenom"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                    className="input"
                    placeholder="Jean"
                />
            </div>

            <div>
                <label htmlFor="email" className="label">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="input"
                    placeholder="jean.dupont@email.com"
                />
            </div>

            <div>
                <label htmlFor="telephone" className="label">Téléphone</label>
                <input
                    type="tel"
                    id="telephone"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    className="input"
                    placeholder="06 12 34 56 78"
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
                    placeholder="Informations complémentaires..."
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
                        Enregistrement...
                    </>
                ) : (
                    <>
                        <Save size={18} />
                        {clientId ? 'Modifier' : 'Créer le client'}
                    </>
                )}
            </button>
        </form>
    );
}
