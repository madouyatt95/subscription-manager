import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/clients/[id] - Get single client
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        const { data, error } = await supabase
            .from('client')
            .select(`
        *,
        abonnement (
          *,
          produit (*)
        )
      `)
            .eq('id', id)
            .single();

        if (error) throw error;

        if (!data) {
            return NextResponse.json(
                { error: 'Client non trouvé' },
                { status: 404 }
            );
        }

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET client error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération du client' },
            { status: 500 }
        );
    }
}

// PUT /api/clients/[id] - Update client
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { nom, prenom, email, telephone, notes } = body;

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('client')
            .update({ nom, prenom, email, telephone, notes })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('PUT client error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la mise à jour du client' },
            { status: 500 }
        );
    }
}

// DELETE /api/clients/[id] - Delete client
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        const { error } = await supabase
            .from('client')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ message: 'Client supprimé' });
    } catch (error) {
        console.error('DELETE client error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la suppression du client' },
            { status: 500 }
        );
    }
}
