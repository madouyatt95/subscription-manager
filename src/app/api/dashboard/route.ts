import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { startOfMonth, endOfMonth, addDays, format } from 'date-fns';

// GET /api/dashboard - Get dashboard stats and data
export async function GET() {
    try {
        const supabase = await createClient();
        const today = new Date();
        const todayStr = format(today, 'yyyy-MM-dd');
        const in7Days = format(addDays(today, 7), 'yyyy-MM-dd');
        const monthStart = format(startOfMonth(today), 'yyyy-MM-dd');
        const monthEnd = format(endOfMonth(today), 'yyyy-MM-dd');

        // Get all needed data in parallel
        const [
            clientsResult,
            abonnementsActifsResult,
            impayesResult,
            paiementsMoisResult,
            aTraiterResult,
        ] = await Promise.all([
            // Total clients
            supabase.from('client').select('id', { count: 'exact', head: true }),

            // Active subscriptions
            supabase.from('abonnement').select('id', { count: 'exact', head: true }).eq('statut', 'actif'),

            // Unpaid payments
            supabase.from('paiement').select('id', { count: 'exact', head: true }).eq('statut', 'en_attente'),

            // Payments this month (paid)
            supabase.from('paiement')
                .select('montant_recu')
                .eq('statut', 'paye')
                .gte('date_paiement', monthStart)
                .lte('date_paiement', monthEnd),

            // Subscriptions to process (next 7 days or overdue)
            supabase.from('abonnement')
                .select(`
          id,
          prochaine_echeance,
          montant,
          type,
          client (id, nom, prenom),
          produit (id, nom)
        `)
                .eq('statut', 'actif')
                .lte('prochaine_echeance', in7Days)
                .order('prochaine_echeance', { ascending: true })
                .limit(10),
        ]);

        // Calculate CA mensuel
        const caMensuel = paiementsMoisResult.data?.reduce(
            (sum, p) => sum + (p.montant_recu || 0),
            0
        ) || 0;

        // Calculate upcoming renewals in 7 days
        const renouvellements7j = aTraiterResult.data?.filter(
            (a) => a.prochaine_echeance && a.prochaine_echeance >= todayStr
        ).length || 0;

        const stats = {
            totalClients: clientsResult.count || 0,
            abonnementsActifs: abonnementsActifsResult.count || 0,
            impayes: impayesResult.count || 0,
            caMensuel,
            renouvellements7j,
        };

        // Transform actions data
        const aTraiter = aTraiterResult.data?.map((abo) => {
            const jours = Math.ceil(
                (new Date(abo.prochaine_echeance!).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
            );
            return {
                id: abo.id,
                type: jours < 0 ? 'impaye' : 'renouvellement',
                client: abo.client,
                produit: abo.produit,
                jours,
                montant: abo.montant,
                urgence: Math.abs(jours) <= 1 ? 'haute' : Math.abs(jours) <= 3 ? 'moyenne' : 'basse',
            };
        }) || [];

        return NextResponse.json({
            stats,
            aTraiter,
        });
    } catch (error) {
        console.error('GET dashboard error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération du dashboard' },
            { status: 500 }
        );
    }
}
