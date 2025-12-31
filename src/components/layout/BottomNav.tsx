'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    Calendar,
    Users,
    CreditCard,
    Settings,
} from 'lucide-react';

const navItems = [
    { href: '/', icon: Home, label: 'Accueil' },
    { href: '/calendrier', icon: Calendar, label: 'Agenda' },
    { href: '/clients', icon: Users, label: 'Clients' },
    { href: '/paiements', icon: CreditCard, label: 'Paiements' },
    { href: '/parametres', icon: Settings, label: 'Réglages' },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="floating-nav">
            {navItems.map((item) => {
                const isActive = pathname === item.href ||
                    (item.href !== '/' && pathname.startsWith(item.href));

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`floating-nav-item ${isActive ? 'active' : ''}`}
                    >
                        <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                    </Link>
                );
            })}
        </nav>
    );
}
