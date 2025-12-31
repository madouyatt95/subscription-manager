'use client';

import { Header } from '@/components/layout';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { Bell, BellOff, Shield, Loader2 } from 'lucide-react';
import { useState } from 'react';

export default function SecuritePage() {
    const { isSupported, permission, subscribe, unsubscribe } = usePushNotifications();
    const [loading, setLoading] = useState(false);

    const handleToggleNotifications = async () => {
        setLoading(true);
        try {
            if (permission === 'granted') {
                await unsubscribe();
            } else {
                await subscribe();
            }
        } catch (err) {
            console.error('Notification toggle error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header title="Sécurité" backHref="/parametres" />
            <main className="page">
                {/* Push Notifications */}
                <div className="card-static p-4 mb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {permission === 'granted' ? (
                                <Bell size={24} className="text-[var(--color-success)]" />
                            ) : (
                                <BellOff size={24} className="text-[var(--color-text-muted)]" />
                            )}
                            <div>
                                <h3 className="font-semibold">Notifications push</h3>
                                <p className="text-sm text-[var(--color-text-muted)]">
                                    {!isSupported
                                        ? 'Non supporté sur ce navigateur'
                                        : permission === 'granted'
                                            ? 'Activées'
                                            : permission === 'denied'
                                                ? 'Bloquées dans les paramètres'
                                                : 'Désactivées'}
                                </p>
                            </div>
                        </div>
                        {isSupported && permission !== 'denied' && (
                            <button
                                onClick={handleToggleNotifications}
                                disabled={loading}
                                className={`btn btn-sm ${permission === 'granted' ? 'btn-secondary' : 'btn-primary'}`}
                            >
                                {loading ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : permission === 'granted' ? (
                                    'Désactiver'
                                ) : (
                                    'Activer'
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Security Info */}
                <div className="card-static p-4">
                    <div className="flex items-center gap-3 mb-3">
                        <Shield size={24} className="text-[var(--color-info)]" />
                        <h3 className="font-semibold">Sécurité de vos données</h3>
                    </div>
                    <ul className="text-sm text-[var(--color-text-muted)] space-y-2">
                        <li>✅ Données chiffrées en transit (HTTPS)</li>
                        <li>✅ Base de données sécurisée (Supabase)</li>
                        <li>✅ Authentification obligatoire</li>
                        <li>✅ Aucun stockage d'identifiants tiers</li>
                    </ul>
                </div>
            </main>
        </>
    );
}
