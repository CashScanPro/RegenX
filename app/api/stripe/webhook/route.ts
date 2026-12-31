import { NextRequest, NextResponse } from 'next/server';
import { stripe, isRegenxSubscription, normalizeCustomerEmail, planOfPrice } from '@/lib/stripe';
import { saveSubscription } from '@/lib/subscriptions';
import { createAdminClient } from '@/lib/supabase/server';
import {
  sendSubscriptionEmail,
  sendCancellationEmail,
} from '@/lib/email';
import type Stripe from 'stripe';
import type { Lang } from '@/lib/i18n';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DATE_LOCALE: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB', it: 'it-IT' };

/** Language chosen at checkout (French for older subscriptions). */
function langOf(metadata: Stripe.Metadata | null | undefined): Lang {
  return metadata?.lang === 'en' || metadata?.lang === 'it' ? metadata.lang : 'fr';
}

export async function POST(req: NextRequest) {
  const sig = req.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !secret) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const body = await req.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err: any) {
    console.error('Webhook signature failed', err.message);
    return NextResponse.json({ error: `Invalid signature: ${err.message}` }, { status: 400 });
  }

  const supabase = createAdminClient();

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        // One-off shop orders have no subscription
        if (!session.subscription) break;
        const sub = await stripe.subscriptions.retrieve(session.subscription as string);
        if (!isRegenxSubscription(sub)) break;

        const paidEmail = session.customer_details?.email ?? null;
        if (paidEmail) await normalizeCustomerEmail(session.customer as string, paidEmail);

        // Without a user id, the client paid before creating an account:
        // the subscription is attached at first login, once the email is confirmed.
        const userId = session.metadata?.supabase_user_id ?? sub.metadata?.supabase_user_id;
        // A database error is thrown so that Stripe retries the event
        if (userId) await saveSubscription(userId, sub);

        try {
          const { data: profile } = userId
            ? await supabase.from('profiles').select('email, full_name').eq('id', userId).single()
            : { data: null };
          const to = profile?.email ?? paidEmail;
          const unitAmount = sub.items.data[0]?.price.unit_amount;
          if (to && unitAmount) {
            const lang = langOf(sub.metadata);
            await sendSubscriptionEmail({
              to,
              firstName: profile?.full_name?.split(' ')[0] || 'là',
              plan: planOfPrice(sub.items.data[0]?.price.id),
              nextBillingDate: new Date(sub.current_period_end * 1000)
                .toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }),
              amount: (unitAmount / 100).toFixed(0) + '€',
              lang,
              createAccountUrl: userId ? undefined : `${req.nextUrl.origin}/register?session_id=${session.id}`,
            });
          }
        } catch (emailErr) {
          console.error('[Webhook] Failed to send subscription email:', emailErr);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        await supabase.from('subscriptions').update({
          status: sub.status,
          // Keeps the member's rights in line when the client switches between Basique and Pro
          stripe_price_id: sub.items.data[0]?.price.id,
          current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
          cancel_at_period_end: sub.cancel_at_period_end,
        }).eq('stripe_subscription_id', sub.id);

        // Envoyer email si annulation planifiée activée
        if (sub.cancel_at_period_end) {
          try {
            const { data: subscriptionRow } = await supabase
              .from('subscriptions')
              .select('user_id')
              .eq('stripe_subscription_id', sub.id)
              .single();

            if (subscriptionRow?.user_id) {
              const { data: profile } = await supabase
                .from('profiles')
                .select('email, full_name')
                .eq('id', subscriptionRow.user_id)
                .single();

              if (profile?.email) {
                const firstName = profile.full_name?.split(' ')[0] ?? 'là';
                const lang = langOf(sub.metadata);
                const endDate = new Date(sub.current_period_end * 1000)
                  .toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' });
                await sendCancellationEmail({
                  to: profile.email,
                  firstName,
                  endDate,
                  lang,
                });
              }
            }
          } catch (emailErr) {
            console.error('[Webhook] Failed to send cancellation email:', emailErr);
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await supabase.from('subscriptions').update({
          status: sub.status,
          // Keeps the member's rights in line when the client switches between Basique and Pro
          stripe_price_id: sub.items.data[0]?.price.id,
          current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
          cancel_at_period_end: sub.cancel_at_period_end,
        }).eq('stripe_subscription_id', sub.id);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          await supabase.from('subscriptions').update({ status: 'past_due' })
            .eq('stripe_subscription_id', invoice.subscription as string);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (e: any) {
    console.error('webhook handler error', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
