import { Header } from '@/components/layout';
import { ClientsList } from '@/components/clients/ClientsList';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function ClientsPage() {
    return (
        <>
            <Header
                title="👥 Clients"
                actions={
                    <Link href="/clients/nouveau" className="btn btn-primary btn-sm">
                        <Plus size={16} />
                        Nouveau
                    </Link>
                }
            />
            <main className="page">
                <ClientsList />
            </main>
        </>
    );
}
