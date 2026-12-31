import { NextRequest, NextResponse } from 'next/server';
import { getUser, getSubscription } from '@/lib/supabase/server';
import { createBillingPortalSession } from '@/lib/stripe';
import { getServerLang } from '@/lib/i18n-server';

export const runtime = 'nodejs';

/** Opens Stripe's customer page. Body { action: 'cancel' } goes straight to the cancellation step. */
export async function POST(request: NextRequest) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    const subscription = await getSubscription(user.id);
    if (!subscription?.stripe_customer_id) return NextResponse.json({ error: 'Aucun abonnement' }, { status: 404 });

    const { action } = await request.json().catch(() => ({ action: undefined }));
    const canCancel = action === 'cancel' && subscription.stripe_subscription_id
      && ['active', 'trialing', 'past_due'].includes(subscription.status) && !subscription.cancel_at_period_end;
    const base = {
      customerId: subscription.stripe_customer_id,
      returnUrl: request.nextUrl.origin + '/account',
      lang: await getServerLang(),
    };
    try {
      const url = await createBillingPortalSession({ ...base, cancelSubscriptionId: canCancel ? subscription.stripe_subscription_id : undefined });
      return NextResponse.json({ url });
    } catch (err) {
      if (!canCancel) throw err;
      // Already ending, or changed on Stripe's side: the general page still shows the subscription
      console.error('[Portal] Direct cancellation refused:', err);
      return NextResponse.json({ url: await createBillingPortalSession(base) });
    }
  } catch (err) {
    console.error('[Portal]', err);
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}
