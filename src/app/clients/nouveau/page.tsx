import { Header } from '@/components/layout';
import { ClientForm } from '@/components/clients/ClientForm';

export default function NouveauClientPage() {
    return (
        <>
            <Header title="Nouveau client" backHref="/clients" />
            <main className="page">
                <ClientForm />
            </main>
        </>
    );
}
