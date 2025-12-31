'use client';

import { useState, useEffect } from 'react';

interface Stats {
    caMensuel: number;
    totalClients: number;
    abonnementsActifs: number;
    impayes: number;
}

export function DashboardStats() {
    const [stats, setStats] = useState<Stats>({
        caMensuel: 0,
        totalClients: 0,
        abonnementsActifs: 0,
        impayes: 0,
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch('/api/dashboard');
                const result = await response.json();
                if (result.stats) {
                    setStats({
                        caMensuel: result.stats.caMensuel || 0,
                        totalClients: result.stats.totalClients || 0,
                        abonnementsActifs: result.stats.abonnementsActifs || 0,
                        impayes: result.stats.impayes || 0,
                    });
                }
            } catch (error) {
                console.error('Error fetching stats:', error);
            }
        };
        fetchStats();

        // Update metric cards in DOM
        const updateDOM = () => {
            const clientsEl = document.getElementById('clients-count');
            const actifsEl = document.getElementById('actifs-count');
            const impayesEl = document.getElementById('impayes-count');
            if (clientsEl) clientsEl.textContent = stats.totalClients.toString();
            if (actifsEl) actifsEl.textContent = stats.abonnementsActifs.toString();
            if (impayesEl) impayesEl.textContent = stats.impayes.toString();
        };
        updateDOM();
    }, [stats.totalClients, stats.abonnementsActifs, stats.impayes]);

    return (
        <div className="hero-revenue">
            <p className="hero-label">Revenus du mois</p>
            <h2 className="hero-amount">
                {stats.caMensuel.toFixed(0)}
                <span className="hero-currency">€</span>
            </h2>
        </div>
    );
}
