import { Header } from '@/components/layout';
import { PaiementsList } from '@/components/paiements/PaiementsList';

export default function PaiementsPage() {
    return (
        <>
            <Header title="💳 Paiements" />
            <main className="page">
                <PaiementsList />
            </main>
        </>
    );
}
