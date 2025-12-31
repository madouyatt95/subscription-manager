import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/paiements/[id]
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        const { data, error } = await supabase
            .from('paiement')
            .select(`
        *,
        abonnement (
          *,
          client (*),
          produit (*)
        )
      `)
            .eq('id', id)
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET paiement error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération du paiement' },
            { status: 500 }
        );
    }
}

// PUT /api/paiements/[id] - Update payment (encaisser)
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { montant_recu, date_paiement, mode, statut, reference, notes } = body;

        const supabase = await createClient();

        // Determine status based on amount
        let finalStatut = statut;
        if (montant_recu !== undefined && montant_recu !== null) {
            const { data: existingPaiement } = await supabase
                .from('paiement')
                .select('montant_attendu')
                .eq('id', id)
                .single();

            if (existingPaiement) {
                if (montant_recu >= existingPaiement.montant_attendu) {
                    finalStatut = 'paye';
                } else if (montant_recu > 0) {
                    finalStatut = 'partiel';
                }
            }
        }

        const { data, error } = await supabase
            .from('paiement')
            .update({
                montant_recu,
                date_paiement: date_paiement || new Date().toISOString().split('T')[0],
                mode,
                statut: finalStatut,
                reference,
                notes,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('PUT paiement error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la mise à jour du paiement' },
            { status: 500 }
        );
    }
}
