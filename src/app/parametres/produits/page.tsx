'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout';
import { Plus, Edit2, Trash2, Save, X, Loader2 } from 'lucide-react';
import { Produit } from '@/types/database';
import { formatMontant } from '@/lib/utils/dates';

export default function ProduitsPage() {
    const [produits, setProduits] = useState<Produit[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Produit | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        nom: '',
        prix_mensuel: '',
        prix_annuel: '',
        prix_forfait: '',
    });

    const fetchProduits = async () => {
        try {
            const response = await fetch('/api/produits');
            const result = await response.json();
            setProduits(result.data || []);
        } catch (err) {
            console.error('Error fetching produits:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProduits();
    }, []);

    const resetForm = () => {
        setFormData({ nom: '', prix_mensuel: '', prix_annuel: '', prix_forfait: '' });
        setEditing(null);
        setShowForm(false);
        setError(null);
    };

    const openEditForm = (produit: Produit) => {
        setFormData({
            nom: produit.nom,
            prix_mensuel: produit.prix_mensuel?.toString() || '',
            prix_annuel: produit.prix_annuel?.toString() || '',
            prix_forfait: produit.prix_forfait?.toString() || '',
        });
        setEditing(produit);
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const payload = {
                nom: formData.nom,
                prix_mensuel: formData.prix_mensuel ? parseFloat(formData.prix_mensuel) : null,
                prix_annuel: formData.prix_annuel ? parseFloat(formData.prix_annuel) : null,
                prix_forfait: formData.prix_forfait ? parseFloat(formData.prix_forfait) : null,
            };

            const response = await fetch(
                editing ? `/api/produits/${editing.id}` : '/api/produits',
                {
                    method: editing ? 'PUT' : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.error || 'Erreur');
            }

            resetForm();
            fetchProduits();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Supprimer ce produit ?')) return;

        try {
            await fetch(`/api/produits/${id}`, { method: 'DELETE' });
            fetchProduits();
        } catch (err) {
            console.error('Delete error:', err);
        }
    };

    return (
        <>
            <Header
                title="Produits"
                backHref="/parametres"
                actions={
                    !showForm && (
                        <button
                            onClick={() => setShowForm(true)}
                            className="btn btn-primary btn-sm"
                        >
                            <Plus size={16} />
                            Ajouter
                        </button>
                    )
                }
            />
            <main className="page">
                {/* Form */}
                {showForm && (
                    <form onSubmit={handleSubmit} className="card-static p-4 mb-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">{editing ? 'Modifier' : 'Nouveau produit'}</h3>
                            <button type="button" onClick={resetForm} className="btn btn-ghost btn-icon btn-sm">
                                <X size={18} />
                            </button>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg text-sm mb-4 bg-[rgba(239,68,68,0.15)] text-[var(--color-danger)]">
                                {error}
                            </div>
                        )}

                        <div className="space-y-3">
                            <div>
                                <label className="label">Nom *</label>
                                <input
                                    type="text"
                                    value={formData.nom}
                                    onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
                                    required
                                    className="input"
                                    placeholder="YouTube Premium"
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <label className="label text-xs">Mensuel €</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.prix_mensuel}
                                        onChange={(e) => setFormData(prev => ({ ...prev, prix_mensuel: e.target.value }))}
                                        className="input"
                                        placeholder="5.00"
                                    />
                                </div>
                                <div>
                                    <label className="label text-xs">Annuel €</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.prix_annuel}
                                        onChange={(e) => setFormData(prev => ({ ...prev, prix_annuel: e.target.value }))}
                                        className="input"
                                        placeholder="50.00"
                                    />
                                </div>
                                <div>
                                    <label className="label text-xs">Forfait €</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.prix_forfait}
                                        onChange={(e) => setFormData(prev => ({ ...prev, prix_forfait: e.target.value }))}
                                        className="input"
                                        placeholder="80.00"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary w-full" disabled={saving}>
                                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                {editing ? 'Modifier' : 'Créer'}
                            </button>
                        </div>
                    </form>
                )}

                {/* List */}
                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="card-static p-4 animate-pulse">
                                <div className="h-4 bg-[var(--color-bg-secondary)] rounded w-32" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {produits.map((produit) => (
                            <div key={produit.id} className="card-static p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h3 className="font-semibold">{produit.nom}</h3>
                                        <span className={`badge ${produit.actif ? 'badge-success' : 'badge-neutral'} mt-1`}>
                                            {produit.actif ? 'Actif' : 'Inactif'}
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEditForm(produit)}
                                            className="btn btn-ghost btn-icon btn-sm"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(produit.id)}
                                            className="btn btn-ghost btn-icon btn-sm text-[var(--color-danger)]"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-sm">
                                    {produit.prix_mensuel && (
                                        <div className="bg-[var(--color-bg-secondary)] rounded-lg p-2 text-center">
                                            <div className="text-[var(--color-text-muted)]">Mensuel</div>
                                            <div className="font-semibold">{formatMontant(produit.prix_mensuel)}</div>
                                        </div>
                                    )}
                                    {produit.prix_annuel && (
                                        <div className="bg-[var(--color-bg-secondary)] rounded-lg p-2 text-center">
                                            <div className="text-[var(--color-text-muted)]">Annuel</div>
                                            <div className="font-semibold">{formatMontant(produit.prix_annuel)}</div>
                                        </div>
                                    )}
                                    {produit.prix_forfait && (
                                        <div className="bg-[var(--color-bg-secondary)] rounded-lg p-2 text-center">
                                            <div className="text-[var(--color-text-muted)]">Forfait</div>
                                            <div className="font-semibold">{formatMontant(produit.prix_forfait)}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </>
    );
}
