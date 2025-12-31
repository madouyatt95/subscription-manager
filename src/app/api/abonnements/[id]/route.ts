import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { addMonths, addYears } from 'date-fns';

// GET /api/abonnements/[id]
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        const { data, error } = await supabase
            .from('abonnement')
            .select(`
                *,
                client (*),
                produit (*)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET abonnement error:', error);
        return NextResponse.json(
            { error: 'Abonnement non trouvé' },
            { status: 404 }
        );
    }
}

// PUT /api/abonnements/[id] - Update subscription
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { type, montant, notes, statut, date_debut, date_fin } = body;

        const supabase = await createClient();

        // Build update object with only provided fields
        const updateData: Record<string, unknown> = {};

        if (type !== undefined) updateData.type = type;
        if (montant !== undefined) updateData.montant = montant;
        if (notes !== undefined) updateData.notes = notes;
        if (statut !== undefined) updateData.statut = statut;
        if (date_debut !== undefined) updateData.date_debut = date_debut;
        if (date_fin !== undefined) updateData.date_fin = date_fin;

        // Recalculate prochaine_echeance if dates or type changed
        if (type || date_debut || date_fin) {
            // Fetch current data if needed
            const { data: current } = await supabase
                .from('abonnement')
                .select('type, date_debut, date_fin')
                .eq('id', id)
                .single();

            if (current) {
                const finalType = type || current.type;
                const finalDateDebut = date_debut || current.date_debut;

                let prochaineEcheance: string | null = null;
                const startDate = new Date(finalDateDebut);

                if (finalType === 'mensuel') {
                    prochaineEcheance = addMonths(startDate, 1).toISOString().split('T')[0];
                } else if (finalType === 'annuel') {
                    prochaineEcheance = addYears(startDate, 1).toISOString().split('T')[0];
                } else if (finalType === 'date_fixe') {
                    prochaineEcheance = date_fin || current.date_fin;
                }

                if (prochaineEcheance) {
                    updateData.prochaine_echeance = prochaineEcheance;
                    updateData.date_fin = prochaineEcheance;
                }
            }
        }

        const { data, error } = await supabase
            .from('abonnement')
            .update(updateData)
            .eq('id', id)
            .select(`
                *,
                client (*),
                produit (*)
            `)
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('PUT abonnement error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la modification' },
            { status: 500 }
        );
    }
}

// DELETE /api/abonnements/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Abonnement deletion will cascade to paiements (ON DELETE CASCADE)
        const { error } = await supabase
            .from('abonnement')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('DELETE abonnement error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la suppression' },
            { status: 500 }
        );
    }
}
