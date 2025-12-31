import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// POST /api/push/subscribe - Register push subscription
export async function POST(request: NextRequest) {
    try {
        const subscription = await request.json();

        if (!subscription.endpoint || !subscription.keys) {
            return NextResponse.json(
                { error: 'Subscription invalide' },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Upsert subscription (update if exists, insert if not)
        const { data, error } = await supabase
            .from('push_subscription')
            .upsert({
                endpoint: subscription.endpoint,
                keys_p256dh: subscription.keys.p256dh,
                keys_auth: subscription.keys.auth,
            }, {
                onConflict: 'endpoint',
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({
            message: 'Subscription enregistrée',
            id: data.id
        });
    } catch (error) {
        console.error('POST push/subscribe error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de l\'enregistrement' },
            { status: 500 }
        );
    }
}

// DELETE /api/push/subscribe - Remove push subscription
export async function DELETE(request: NextRequest) {
    try {
        const { endpoint } = await request.json();

        if (!endpoint) {
            return NextResponse.json(
                { error: 'Endpoint requis' },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        const { error } = await supabase
            .from('push_subscription')
            .delete()
            .eq('endpoint', endpoint);

        if (error) throw error;

        return NextResponse.json({ message: 'Subscription supprimée' });
    } catch (error) {
        console.error('DELETE push/subscribe error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la suppression' },
            { status: 500 }
        );
    }
}
