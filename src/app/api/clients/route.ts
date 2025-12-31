import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/clients - List all clients
export async function GET() {
    try {
        const supabase = await createClient();

        const { data, error } = await supabase
            .from('client')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error('GET clients error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la récupération des clients' },
            { status: 500 }
        );
    }
}

// POST /api/clients - Create a new client
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nom, prenom, email, telephone, notes } = body;

        // Only nom is truly required
        if (!nom) {
            return NextResponse.json(
                { error: 'Le nom est obligatoire' },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        const { data, error } = await supabase
            .from('client')
            .insert({
                nom,
                prenom: prenom || '',
                email: email || '',
                telephone: telephone || '',
                notes: notes || null
            })
            .select()
            .single();

        if (error) {
            console.error('Supabase error:', error);
            throw error;
        }

        return NextResponse.json({ data }, { status: 201 });
    } catch (error) {
        console.error('POST client error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la création du client' },
            { status: 500 }
        );
    }
}
