import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { format } from 'date-fns';

// GET /api/exports/paiements
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const annee = searchParams.get('annee') || new Date().getFullYear().toString();

        const supabase = await createClient();

        const { data: paiements, error } = await supabase
            .from('paiement')
            .select(`
        montant_attendu,
        montant_recu,
        date_echeance,
        date_paiement,
        mode,
        statut,
        reference,
        notes,
        abonnement (
          client (nom, prenom),
          produit (nom)
        )
      `)
            .gte('date_echeance', `${annee}-01-01`)
            .lte('date_echeance', `${annee}-12-31`)
            .order('date_echeance', { ascending: false });

        if (error) throw error;

        // Transform to CSV format
        const csvData = paiements.map((p: Record<string, unknown>) => {
            const abo = p.abonnement as Record<string, unknown> | null;
            const client = abo?.client as Record<string, string> | null;
            const produit = abo?.produit as Record<string, string> | null;
            return {
                Date_Echeance: format(new Date(p.date_echeance as string), 'dd/MM/yyyy'),
                Date_Paiement: p.date_paiement ? format(new Date(p.date_paiement as string), 'dd/MM/yyyy') : '',
                Client: `${client?.prenom || ''} ${client?.nom || ''}`.trim(),
                Produit: produit?.nom || '',
                Montant_Attendu: p.montant_attendu,
                Montant_Recu: p.montant_recu || '',
                Mode: p.mode || '',
                Statut: p.statut,
                Reference: p.reference || '',
                Notes: p.notes || '',
            };
        });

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
                'Content-Disposition': `attachment; filename="paiements_${annee}.csv"`,
            },
        });
    } catch (error) {
        console.error('Export paiements error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de l\'export' },
            { status: 500 }
        );
    }
}
