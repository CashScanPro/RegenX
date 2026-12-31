import { NextRequest, NextResponse } from 'next/server';
import { createBillingPortalSession, createCheckoutSession, createOrRetrieveCustomer, getPriceId } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';
import { getServerLang } from '@/lib/i18n-server';
import { partnerKey } from '@/lib/partners';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    // Récupère le plan demandé (starter = Basique | pro)
    // Si absent, fallback sur le plan pro
    let plan: string | undefined;
    let partner: string | undefined;
    try {
      const body = await req.json();
      plan = body?.plan === 'starter' ? 'starter' : 'pro';
      partner = partnerKey(body?.ref);
    } catch {
      // body vide ou non-JSON : on utilise le fallback
    }

    const priceId = getPriceId(plan);
    if (!priceId) {
      return NextResponse.json(
        { error: 'Stripe price not configured for plan: ' + (plan ?? 'pro') },
        { status: 500 }
      );
    }

    const origin = req.nextUrl.origin;
    const lang = await getServerLang();

    // Pas encore de compte : on paie d'abord, le compte se crée juste après avec le même email
    if (!user) {
      const url = await createCheckoutSession({
        priceId,
        successUrl: `${origin}/register?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/pricing?checkout=cancel${partner ? `&ref=${partner}` : ''}`,
        lang,
        plan,
        partner,
      });
      return NextResponse.json({ url });
    }

    // Déjà abonné : on ouvre la gestion de l'abonnement au lieu de faire payer deux fois
    const { data: current } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id, status')
      .eq('user_id', user.id)
      .in('status', ['active', 'trialing'])
      .limit(1);
    if (current?.[0]?.stripe_customer_id) {
      const url = await createBillingPortalSession({
        customerId: current[0].stripe_customer_id,
        returnUrl: `${origin}/account`,
        lang,
      });
      return NextResponse.json({ url });
    }

    const customerId = await createOrRetrieveCustomer({
      email: user.email!,
      userId: user.id,
    });

    const url = await createCheckoutSession({
      userId: user.id,
      customerId,
      priceId,
      successUrl: `${origin}/dashboard?checkout=success`,
      cancelUrl: `${origin}/pricing?checkout=cancel${partner ? `&ref=${partner}` : ''}`,
      lang,
      plan,
      partner,
    });

    return NextResponse.json({ url });
  } catch (e: any) {
    console.error('checkout error', e);
    return NextResponse.json({ error: e.message || 'Checkout failed' }, { status: 500 });
  }
}
