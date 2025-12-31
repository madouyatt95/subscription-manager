'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout';
import { MessageSquare, Copy, Check } from 'lucide-react';

interface Template {
    id: string;
    nom: string;
    type: string;
    contenu: string;
}

export default function TemplatesPage() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [copied, setCopied] = useState<string | null>(null);

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const response = await fetch('/api/templates');
                const result = await response.json();
                setTemplates(result.data || [
                    { id: '1', nom: 'Renouvellement', type: 'renouvellement', contenu: 'Bonjour, votre abonnement arrive à échéance.' },
                    { id: '2', nom: 'Relance impayé', type: 'relance', contenu: 'Bonjour, relance pour votre abonnement.' },
                    { id: '3', nom: 'Confirmation', type: 'confirmation', contenu: 'Bonjour, paiement reçu.' },
                ]);
            } catch (err) {
                setTemplates([
                    { id: '1', nom: 'Renouvellement', type: 'renouvellement', contenu: 'Bonjour, votre abonnement arrive à échéance.' },
                    { id: '2', nom: 'Relance impayé', type: 'relance', contenu: 'Bonjour, relance pour votre abonnement.' },
                    { id: '3', nom: 'Confirmation', type: 'confirmation', contenu: 'Bonjour, paiement reçu.' },
                ]);
            }
        };
        fetchTemplates();
    }, []);

    const copyToClipboard = async (id: string, text: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'renouvellement': return 'var(--color-warning)';
            case 'relance': return 'var(--color-danger)';
            case 'confirmation': return 'var(--color-success)';
            default: return 'var(--color-info)';
        }
    };

    return (
        <>
            <Header title="Templates messages" backHref="/parametres" />
            <main className="page">
                <p className="text-[var(--color-text-muted)] mb-4">
                    Messages prédéfinis pour communiquer avec vos clients.
                </p>

                <div className="space-y-3">
                    {templates.map((template) => (
                        <div key={template.id} className="card-static p-4">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <MessageSquare size={18} style={{ color: getTypeColor(template.type) }} />
                                    <h3 className="font-semibold">{template.nom}</h3>
                                </div>
                                <button
                                    onClick={() => copyToClipboard(template.id, template.contenu)}
                                    className="btn btn-ghost btn-sm"
                                >
                                    {copied === template.id ? (
                                        <Check size={16} className="text-[var(--color-success)]" />
                                    ) : (
                                        <Copy size={16} />
                                    )}
                                    {copied === template.id ? 'Copié !' : 'Copier'}
                                </button>
                            </div>
                            <p className="text-sm text-[var(--color-text-muted)] whitespace-pre-wrap">
                                {template.contenu}
                            </p>
                        </div>
                    ))}
                </div>
            </main>
        </>
    );
}
