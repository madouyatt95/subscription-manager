import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { addMonths, addYears } from 'date-fns';

// GET /api/abonnements
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const clientId = searchParams.get('client_id');
        const statut = searchParams.get('statut');

        const supabase = await createClient();

        let query = supabase
            .from('abonnement')
            .select(`
        *,
        client (*),
        produit (*)
      `)
            .order('prochaine_echeance', { ascending: true });

        if (clientId) {
            query = query.eq('client_id', clientId);
        }
        if (statut) {
            query = query.eq('statut', statut);
        }

        const { data, error } = await query;

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET abonnements error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération des abonnements' },
            { status: 500 }
        );
    }
}

// POST /api/abonnements
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { client_id, produit_id, type, date_debut, date_fin, montant, notes } = body;

        if (!client_id || !produit_id || !type || !date_debut || !montant) {
            return NextResponse.json(
                { error: 'Champs obligatoires manquants' },
                { status: 400 }
            );
        }

        // Calculate dates based on type
        let calculatedDateFin = date_fin;
        let prochaineEcheance = null;

        const startDate = new Date(date_debut);

        if (type === 'mensuel') {
            calculatedDateFin = addMonths(startDate, 1).toISOString().split('T')[0];
            prochaineEcheance = calculatedDateFin;
        } else if (type === 'annuel') {
            calculatedDateFin = addYears(startDate, 1).toISOString().split('T')[0];
            prochaineEcheance = calculatedDateFin;
        } else if (type === 'date_fixe') {
            if (!date_fin) {
                return NextResponse.json(
                    { error: 'Date de fin requise pour les forfaits' },
                    { status: 400 }
                );
            }
            calculatedDateFin = date_fin;
            prochaineEcheance = date_fin; // For alerts only
        }

        const supabase = await createClient();

        // Create abonnement
        const { data: abonnement, error: aboError } = await supabase
            .from('abonnement')
            .insert({
                client_id,
                produit_id,
                type,
                date_debut,
                date_fin: calculatedDateFin,
                prochaine_echeance: prochaineEcheance,
                montant,
                notes,
                statut: 'actif',
            })
            .select()
            .single();

        if (aboError) throw aboError;

        // Create initial payment
        const { error: paiementError } = await supabase
            .from('paiement')
            .insert({
                abonnement_id: abonnement.id,
                montant_attendu: montant,
                date_echeance: date_debut,
                statut: 'en_attente',
            });

        if (paiementError) throw paiementError;

        return NextResponse.json({ data: abonnement }, { status: 201 });
    } catch (error) {
        console.error('POST abonnement error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la création de l\'abonnement' },
            { status: 500 }
        );
    }
}
