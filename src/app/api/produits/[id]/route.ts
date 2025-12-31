import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// PUT /api/produits/[id]
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { nom, prix_mensuel, prix_annuel, prix_forfait, actif } = body;

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('produit')
            .update({
                nom,
                prix_mensuel: prix_mensuel || null,
                prix_annuel: prix_annuel || null,
                prix_forfait: prix_forfait || null,
                actif: actif !== undefined ? actif : true,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('PUT produit error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la mise à jour du produit' },
            { status: 500 }
        );
    }
}

// DELETE /api/produits/[id]
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        const { error } = await supabase
            .from('produit')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ message: 'Produit supprimé' });
    } catch (error) {
        console.error('DELETE produit error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la suppression du produit' },
            { status: 500 }
        );
    }
}
