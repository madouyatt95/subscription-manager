import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/paiements
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const abonnementId = searchParams.get('abonnement_id');
        const statut = searchParams.get('statut');

        const supabase = await createClient();

        let query = supabase
            .from('paiement')
            .select(`
        *,
        abonnement (
          *,
          client (*),
          produit (*)
        )
      `)
            .order('date_echeance', { ascending: false });

        if (abonnementId) {
            query = query.eq('abonnement_id', abonnementId);
        }
        if (statut) {
            query = query.eq('statut', statut);
        }

        const { data, error } = await query;

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET paiements error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération des paiements' },
            { status: 500 }
        );
    }
}

// POST /api/paiements - Create new payment
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { abonnement_id, montant_attendu, date_echeance } = body;

        if (!abonnement_id || !montant_attendu || !date_echeance) {
            return NextResponse.json(
                { error: 'Champs obligatoires manquants' },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('paiement')
            .insert({
                abonnement_id,
                montant_attendu,
                date_echeance,
                statut: 'en_attente',
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data }, { status: 201 });
    } catch (error) {
        console.error('POST paiement error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la création du paiement' },
            { status: 500 }
        );
    }
}
