import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { addMonths, addYears } from 'date-fns';

// POST /api/abonnements/[id]/renew - Renew subscription
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Get current subscription
        const { data: abonnement, error: fetchError } = await supabase
            .from('abonnement')
            .select('*')
            .eq('id', id)
            .single();

        if (fetchError || !abonnement) {
            return NextResponse.json(
                { error: 'Abonnement non trouvé' },
                { status: 404 }
            );
        }

        // Calculate new dates based on type
        const currentDateFin = new Date(abonnement.date_fin);
        let newDateFin: Date;
        let newDateDebut: string;

        // If expired, start from today, otherwise continue from current end date
        const today = new Date();
        if (currentDateFin < today) {
            newDateDebut = today.toISOString().split('T')[0];
            if (abonnement.type === 'mensuel') {
                newDateFin = addMonths(today, 1);
            } else if (abonnement.type === 'annuel') {
                newDateFin = addYears(today, 1);
            } else {
                // date_fixe - add same duration as original
                const originalDuration = new Date(abonnement.date_fin).getTime() - new Date(abonnement.date_debut).getTime();
                newDateFin = new Date(today.getTime() + originalDuration);
            }
        } else {
            newDateDebut = abonnement.date_fin; // Continue from current end
            if (abonnement.type === 'mensuel') {
                newDateFin = addMonths(currentDateFin, 1);
            } else if (abonnement.type === 'annuel') {
                newDateFin = addYears(currentDateFin, 1);
            } else {
                // date_fixe - add same duration as original
                const originalDuration = new Date(abonnement.date_fin).getTime() - new Date(abonnement.date_debut).getTime();
                newDateFin = new Date(currentDateFin.getTime() + originalDuration);
            }
        }

        const newDateFinStr = newDateFin.toISOString().split('T')[0];

        // Update subscription
        const { data: updatedAbonnement, error: updateError } = await supabase
            .from('abonnement')
            .update({
                date_debut: newDateDebut,
                date_fin: newDateFinStr,
                prochaine_echeance: newDateFinStr,
                statut: 'actif', // Reactivate if it was expired
            })
            .eq('id', id)
            .select(`
                *,
                client (*),
                produit (*)
            `)
            .single();

        if (updateError) throw updateError;

        // Create new payment record
        const { error: paiementError } = await supabase
            .from('paiement')
            .insert({
                abonnement_id: id,
                montant_attendu: abonnement.montant,
                date_echeance: newDateDebut,
                statut: 'en_attente',
            });

        if (paiementError) {
            console.error('Error creating payment:', paiementError);
            // Don't fail the renewal, just log
        }

        return NextResponse.json({
            data: updatedAbonnement,
            message: 'Abonnement renouvelé avec succès'
        });
    } catch (error) {
        console.error('POST renew error:', error);
        return NextResponse.json(
            { error: 'Erreur lors du renouvellement' },
            { status: 500 }
        );
    }
}
