'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, User, RefreshCw } from 'lucide-react';
import { Client } from '@/types/database';
import { formatPhone } from '@/lib/utils/helpers';

export function ClientsList() {
    const [clients, setClients] = useState<Client[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchClients = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/clients');
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Erreur de chargement');
            }

            setClients(result.data || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const filteredClients = clients.filter((client) => {
        const searchLower = search.toLowerCase();
        return (
            client.nom.toLowerCase().includes(searchLower) ||
            client.prenom.toLowerCase().includes(searchLower) ||
            client.email.toLowerCase().includes(searchLower) ||
            client.telephone.includes(search)
        );
    });

    if (loading) {
        return (
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="card-static list-item animate-pulse">
                        <div className="avatar bg-[var(--color-bg-secondary)]" />
                        <div className="list-item-content">
                            <div className="h-4 bg-[var(--color-bg-secondary)] rounded w-32 mb-2" />
                            <div className="h-3 bg-[var(--color-bg-secondary)] rounded w-48" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="empty-state">
                <p className="text-[var(--color-danger)] mb-4">{error}</p>
                <button onClick={fetchClients} className="btn btn-secondary">
                    <RefreshCw size={16} />
                    Réessayer
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Search */}
            <div className="relative mb-4">
                <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                />
                <input
                    type="text"
                    placeholder="Rechercher un client..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input pl-11"
                />
            </div>

            {/* List */}
            {filteredClients.length === 0 ? (
                <div className="empty-state">
                    <User size={48} />
                    <p>{clients.length === 0 ? 'Aucun client - Ajoutez votre premier client !' : 'Aucun client trouvé'}</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {filteredClients.map((client) => (
                        <Link
                            key={client.id}
                            href={`/clients/${client.id}`}
                            className="card list-item"
                        >
                            <div className="avatar">
                                {client.prenom.charAt(0)}{client.nom.charAt(0)}
                            </div>
                            <div className="list-item-content">
                                <div className="list-item-title">
                                    {client.prenom} {client.nom}
                                </div>
                                <div className="list-item-subtitle">
                                    {client.email} • {formatPhone(client.telephone)}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Count */}
            <div className="text-center text-sm text-[var(--color-text-muted)] mt-4">
                {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''}
            </div>
        </div>
    );
}
