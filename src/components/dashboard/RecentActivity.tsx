'use client';

import { UserPlus, CreditCard, AlertCircle } from 'lucide-react';

export function RecentActivity() {
    const activities = [
        { id: '1', icon: UserPlus, text: 'Client ajouté', time: 'À l\'instant', color: 'violet' },
        { id: '2', icon: CreditCard, text: 'Paiement reçu', time: 'Il y a 5 min', color: 'green' },
        { id: '3', icon: AlertCircle, text: 'Échéance proche', time: 'Il y a 1h', color: 'orange' },
    ];

    return (
        <section className="activity-section">
            <h3 className="section-label">Activité récente</h3>
            <div className="activity-list">
                {activities.map((activity) => (
                    <div key={activity.id} className="activity-item">
                        <div className={`activity-icon activity-icon-${activity.color}`}>
                            <activity.icon size={16} />
                        </div>
                        <div className="activity-content">
                            <span className="activity-text">{activity.text}</span>
                            <span className="activity-time">{activity.time}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
