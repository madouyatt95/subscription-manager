'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout';
import { ClientForm } from '@/components/clients/ClientForm';
import { Phone, Mail, MessageCircle, Trash2, Loader2, Package, ChevronRight, Plus, RefreshCw } from 'lucide-react';
import { Client, Abonnement } from '@/types/database';
import { formatPhone, createWhatsAppLink, createMailtoLink, createTelLink } from '@/lib/utils/helpers';

export default function ClientDetailPage() {
    const params = useParams();
    const router = useRouter();
    const clientId = params.id as string;

    const [client, setClient] = useState<Client | null>(null);
    const [abonnements, setAbonnements] = useState<Abonnement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [clientRes, abosRes] = await Promise.all([
                    fetch(`/api/clients/${clientId}`),
                    fetch(`/api/abonnements?client_id=${clientId}`),
                ]);

                const clientData = await clientRes.json();
                const abosData = await abosRes.json();

                if (!clientRes.ok) {
                    throw new Error(clientData.error || 'Client non trouvé');
                }

                setClient(clientData.data);
                setAbonnements(abosData.data || []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erreur inconnue');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [clientId]);

    const handleDelete = async () => {
        if (!confirm('Supprimer ce client ? Cette action est irréversible.')) return;

        setDeleting(true);
        try {
            const response = await fetch(`/api/clients/${clientId}`, { method: 'DELETE' });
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

    if (error || !client) {
        return (
            <>
                <Header title="Erreur" backHref="/clients" />
                <main className="page">
                    <div className="empty-state">
                        <p className="text-[var(--color-danger)]">{error || 'Client non trouvé'}</p>
                    </div>
                </main>
            </>
        );
    }

    if (editing) {
        return (
            <>
                <Header
                    title="Modifier le client"
                    backHref={`/clients/${clientId}`}
                    actions={
                        <button onClick={() => setEditing(false)} className="btn btn-ghost btn-sm">
                            Annuler
                        </button>
                    }
                />
                <main className="page">
                    <ClientForm
                        initialData={{
                            nom: client.nom,
                            prenom: client.prenom,
                            email: client.email,
                            telephone: client.telephone,
                            notes: client.notes || '',
                        }}
                        clientId={clientId}
                    />
                </main>
            </>
        );
    }

    return (
        <>
            <Header
                title={`${client.prenom} ${client.nom}`}
                backHref="/clients"
                actions={
                    <button onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">
                        Modifier
                    </button>
                }
            />
            <main className="page">
                {/* Contact Info */}
                <div className="card-static p-4 mb-4">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="avatar avatar-lg">
                            {client.prenom.charAt(0)}{client.nom.charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">{client.prenom} {client.nom}</h2>
                            <p className="text-[var(--color-text-muted)]">{client.email}</p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-3 gap-2">
                        <a href={createTelLink(client.telephone)} className="btn btn-secondary">
                            <Phone size={18} />
                            Appeler
                        </a>
                        <a href={createMailtoLink(client.email)} className="btn btn-secondary">
                            <Mail size={18} />
                            Email
                        </a>
                        <a href={createWhatsAppLink(client.telephone)} target="_blank" className="btn btn-secondary">
                            <MessageCircle size={18} />
                            WhatsApp
                        </a>
                    </div>
                </div>

                {/* Details */}
                <div className="card-static p-4 mb-4">
                    <h3 className="font-semibold mb-3">Informations</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-[var(--color-text-muted)]">Téléphone</span>
                            <span>{formatPhone(client.telephone)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--color-text-muted)]">Email</span>
                            <span>{client.email}</span>
                        </div>
                        {client.notes && (
                            <div className="pt-2 border-t border-[var(--color-border)]">
                                <span className="text-[var(--color-text-muted)]">Notes</span>
                                <p className="mt-1">{client.notes}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Abonnements */}
                <div className="card-static p-4 mb-4">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold flex items-center gap-2">
                            <Package size={18} />
                            Abonnements
                        </h3>
                        <Link href={`/abonnements/nouveau?client_id=${clientId}`} className="btn btn-primary btn-sm">
                            <Plus size={16} />
                            Nouveau
                        </Link>
                    </div>

                    {abonnements.length === 0 ? (
                        <div className="text-center py-6 text-[var(--color-text-muted)]">
                            <Package size={32} className="mx-auto mb-2 opacity-50" />
                            <p className="text-sm">Aucun abonnement</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {abonnements.map((abo) => {
                                const statutColors: Record<string, string> = {
                                    actif: 'var(--color-success)',
                                    en_pause: 'var(--color-warning)',
                                    annule: 'var(--color-text-muted)',
                                    expire: 'var(--color-danger)',
                                };
                                const isExpiringSoon = abo.prochaine_echeance &&
                                    new Date(abo.prochaine_echeance) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

                                return (
                                    <Link
                                        key={abo.id}
                                        href={`/abonnements/${abo.id}`}
                                        className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-10 h-10 rounded-lg flex items-center justify-center"
                                                style={{
                                                    background: `${statutColors[abo.statut]}20`,
                                                }}
                                            >
                                                <Package size={18} style={{ color: statutColors[abo.statut] }} />
                                            </div>
                                            <div>
                                                <div className="font-medium">{abo.produit?.nom}</div>
                                                <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-2">
                                                    <span>{abo.montant.toFixed(2)} €</span>
                                                    <span>•</span>
                                                    <span className="capitalize">{abo.type}</span>
                                                    {isExpiringSoon && abo.statut === 'actif' && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="flex items-center gap-1 text-[var(--color-warning)]">
                                                                <RefreshCw size={10} />
                                                                Bientôt
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="text-xs px-2 py-1 rounded-full"
                                                style={{
                                                    background: `${statutColors[abo.statut]}20`,
                                                    color: statutColors[abo.statut]
                                                }}
                                            >
                                                {abo.statut.charAt(0).toUpperCase() + abo.statut.slice(1).replace('_', ' ')}
                                            </span>
                                            <ChevronRight size={16} className="text-[var(--color-text-muted)]" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Danger Zone */}
                <div className="card-static p-4 border border-[var(--color-danger)]">
                    <h3 className="font-semibold text-[var(--color-danger)] mb-3">Zone dangereuse</h3>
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
                                Supprimer ce client
                            </>
                        )}
                    </button>
                </div>
            </main>
        </>
    );
}
