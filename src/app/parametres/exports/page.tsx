'use client';

import { Header } from '@/components/layout';
import { Download, FileText, Users, CreditCard } from 'lucide-react';

export default function ExportsPage() {
    const handleExport = async (type: 'clients' | 'paiements') => {
        try {
            const response = await fetch(`/api/exports/${type}`);
            if (!response.ok) throw new Error('Erreur export');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${type}_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        } catch (err) {
            alert('Erreur lors de l\'export');
        }
    };

    return (
        <>
            <Header title="Exports" backHref="/parametres" />
            <main className="page">
                <div className="space-y-3">
                    <button
                        onClick={() => handleExport('clients')}
                        className="card-static w-full p-4 flex items-center gap-4 text-left hover:border-[var(--color-accent-primary)]"
                    >
                        <div className="w-12 h-12 rounded-full bg-[var(--color-info)]20 flex items-center justify-center text-[var(--color-info)]">
                            <Users size={24} />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold">Exporter les clients</h3>
                            <p className="text-sm text-[var(--color-text-muted)]">Fichier CSV avec tous les clients</p>
                        </div>
                        <Download size={20} className="text-[var(--color-text-muted)]" />
                    </button>

                    <button
                        onClick={() => handleExport('paiements')}
                        className="card-static w-full p-4 flex items-center gap-4 text-left hover:border-[var(--color-accent-primary)]"
                    >
                        <div className="w-12 h-12 rounded-full bg-[var(--color-success)]20 flex items-center justify-center text-[var(--color-success)]">
                            <CreditCard size={24} />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold">Exporter les paiements</h3>
                            <p className="text-sm text-[var(--color-text-muted)]">Fichier CSV des paiements de l'année</p>
                        </div>
                        <Download size={20} className="text-[var(--color-text-muted)]" />
                    </button>
                </div>

                <div className="mt-6 p-4 card-static">
                    <div className="flex items-center gap-3 text-[var(--color-text-muted)]">
                        <FileText size={20} />
                        <p className="text-sm">
                            Les fichiers CSV peuvent être ouverts avec Excel, Numbers ou Google Sheets.
                        </p>
                    </div>
                </div>
            </main>
        </>
    );
}
