import { Header } from '@/components/layout';
import Link from 'next/link';
import {
    Package,
    Bell,
    MessageSquare,
    Download,
    Lock,
    ChevronRight,
    LogOut
} from 'lucide-react';

const settingsSections = [
    {
        title: 'Données',
        items: [
            { href: '/parametres/produits', icon: Package, label: 'Produits' },
            { href: '/parametres/alertes', icon: Bell, label: 'Règles d\'alertes' },
            { href: '/parametres/templates', icon: MessageSquare, label: 'Templates messages' },
        ],
    },
    {
        title: 'Exports',
        items: [
            { href: '/parametres/exports', icon: Download, label: 'Exporter les données' },
        ],
    },
    {
        title: 'Compte',
        items: [
            { href: '/parametres/securite', icon: Lock, label: 'Sécurité' },
        ],
    },
];

export default function ParametresPage() {
    return (
        <>
            <Header title="⚙️ Paramètres" />
            <main className="page">
                {settingsSections.map((section) => (
                    <div key={section.title} className="mb-6">
                        <h2 className="section-title mb-3">{section.title}</h2>
                        <div className="card-static overflow-hidden">
                            {section.items.map((item, idx) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-4 p-4 hover:bg-[var(--color-bg-card-hover)] transition-colors ${idx > 0 ? 'border-t border-[var(--color-border)]' : ''}`}
                                >
                                    <div className="w-10 h-10 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-muted)]">
                                        <item.icon size={20} />
                                    </div>
                                    <span className="flex-1 font-medium">{item.label}</span>
                                    <ChevronRight size={18} className="text-[var(--color-text-muted)]" />
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Logout Button */}
                <button className="btn btn-danger w-full mt-8">
                    <LogOut size={18} />
                    Déconnexion
                </button>

                {/* Version */}
                <p className="text-center text-sm text-[var(--color-text-muted)] mt-6">
                    SubManager v1.0.0
                </p>
            </main>
        </>
    );
}
