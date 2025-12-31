'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, MoreVertical } from 'lucide-react';

interface HeaderProps {
    title: string;
    backHref?: string;
    actions?: ReactNode;
    showMenu?: boolean;
    onMenuClick?: () => void;
}

export function Header({
    title,
    backHref,
    actions,
    showMenu,
    onMenuClick
}: HeaderProps) {
    return (
        <header className="header">
            <div className="flex items-center gap-3">
                {backHref && (
                    <Link href={backHref} className="btn btn-ghost btn-icon">
                        <ArrowLeft size={20} />
                    </Link>
                )}
                <h1 className="header-title">{title}</h1>
            </div>

            <div className="flex items-center gap-2">
                {actions}
                {showMenu && (
                    <button
                        className="btn btn-ghost btn-icon"
                        onClick={onMenuClick}
                    >
                        <MoreVertical size={20} />
                    </button>
                )}
            </div>
        </header>
    );
}
