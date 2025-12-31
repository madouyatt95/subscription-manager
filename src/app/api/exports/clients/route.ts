import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { format } from 'date-fns';

// GET /api/exports/clients
export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();

        const { data: clients, error } = await supabase
            .from('client')
            .select(`
        nom,
        prenom,
        email,
        telephone,
        notes,
        created_at,
        abonnement (id, statut)
      `)
            .order('nom');

        if (error) throw error;

        // Transform to CSV format
        const csvData = clients.map((c) => ({
            Nom: c.nom,
            Prenom: c.prenom,
            Email: c.email,
            Telephone: c.telephone,
            Notes: c.notes || '',
            Nb_Abonnements: c.abonnement?.length || 0,
            Abonnements_Actifs: c.abonnement?.filter((a: { statut: string }) => a.statut === 'actif').length || 0,
            Date_Creation: format(new Date(c.created_at), 'dd/MM/yyyy'),
        }));

        // Generate CSV
        const headers = Object.keys(csvData[0] || {});
        const csvContent = [
            headers.join(','),
            ...csvData.map((row) =>
                headers.map((h) => {
                    const val = row[h as keyof typeof row];
                    const str = val === null || val === undefined ? '' : String(val);
                    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                        return `"${str.replace(/"/g, '""')}"`;
                    }
                    return str;
                }).join(',')
            ),
        ].join('\n');

        return new NextResponse('\ufeff' + csvContent, {
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="clients_${format(new Date(), 'yyyy-MM-dd')}.csv"`,
            },
        });
    } catch (error) {
        console.error('Export clients error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de l\'export' },
            { status: 500 }
        );
    }
}
