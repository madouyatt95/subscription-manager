import { Header } from '@/components/layout';
import { Bell, Clock, Check } from 'lucide-react';

const alertRules = [
    { jours: -7, label: 'J-7', description: '7 jours avant l\'échéance' },
    { jours: -3, label: 'J-3', description: '3 jours avant l\'échéance' },
    { jours: -1, label: 'J-1', description: 'Veille de l\'échéance' },
    { jours: 0, label: 'Jour J', description: 'Jour de l\'échéance' },
    { jours: 3, label: 'J+3', description: '3 jours après (relance 1)' },
    { jours: 7, label: 'J+7', description: '7 jours après (relance 2)' },
];

export default function AlertesPage() {
    return (
        <>
            <Header title="Règles d'alertes" backHref="/parametres" />
            <main className="page">
                <p className="text-[var(--color-text-muted)] mb-4">
                    Notifications push envoyées automatiquement selon ces règles.
                </p>

                <div className="space-y-2">
                    {alertRules.map((rule) => (
                        <div key={rule.jours} className="card-static p-4 flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${rule.jours <= 0 ? 'bg-[var(--color-warning)]20 text-[var(--color-warning)]' : 'bg-[var(--color-danger)]20 text-[var(--color-danger)]'
                                }`}>
                                <Bell size={20} />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold">{rule.label}</h3>
                                <p className="text-sm text-[var(--color-text-muted)]">{rule.description}</p>
                            </div>
                            <Check size={20} className="text-[var(--color-success)]" />
                        </div>
                    ))}
                </div>

                <div className="mt-6 p-4 card-static">
                    <div className="flex items-center gap-3 text-[var(--color-text-muted)]">
                        <Clock size={20} />
                        <p className="text-sm">
                            Toutes les alertes sont envoyées à 09:00 (Europe/Paris).
                        </p>
                    </div>
                </div>
            </main>
        </>
    );
}
