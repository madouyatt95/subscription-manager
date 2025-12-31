'use client';

import Link from 'next/link';
import { UserPlus, Plus, Receipt } from 'lucide-react';

export function QuickActions() {
    return (
        <section className="quick-actions-section">
            <h3 className="section-label">Actions rapides</h3>
            <div className="quick-actions-row">
                <Link href="/clients/nouveau" className="action-card action-card-violet">
                    <div className="action-icon">
                        <UserPlus size={24} />
                    </div>
                    <span className="action-label">Nouveau client</span>
                </Link>
                <Link href="/abonnements/nouveau" className="action-card action-card-cyan">
                    <div className="action-icon">
                        <Plus size={24} />
                    </div>
                    <span className="action-label">Nouvel abo</span>
                </Link>
                <Link href="/paiements" className="action-card action-card-green">
                    <div className="action-icon">
                        <Receipt size={24} />
                    </div>
                    <span className="action-label">Encaisser</span>
                </Link>
            </div>
        </section>
    );
}
