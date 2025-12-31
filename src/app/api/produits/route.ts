import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/produits - List all products
export async function GET() {
    try {
        const supabase = await createClient();

        const { data, error } = await supabase
            .from('produit')
            .select('*')
            .order('nom');

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET produits error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération des produits' },
            { status: 500 }
        );
    }
}

// POST /api/produits - Create a new product
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nom, prix_mensuel, prix_annuel, prix_forfait } = body;

        if (!nom) {
            return NextResponse.json(
                { error: 'Le nom est obligatoire' },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('produit')
            .insert({
                nom,
                prix_mensuel: prix_mensuel || null,
                prix_annuel: prix_annuel || null,
                prix_forfait: prix_forfait || null,
                actif: true,
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data }, { status: 201 });
    } catch (error) {
        console.error('POST produit error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la création du produit' },
            { status: 500 }
        );
    }
}
