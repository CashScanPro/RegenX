import type Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/server';
import { findPaidSubscriptionByEmail } from '@/lib/stripe';

/** Records a Stripe subscription on an account. Throws on a database error. */
export async function saveSubscription(userId: string, sub: Stripe.Subscription): Promise<void> {
  const supabase = createAdminClient();
  const row = {
    user_id: userId,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer.id,
    stripe_subscription_id: sub.id,
    stripe_price_id: sub.items.data[0]?.price.id,
    status: sub.status,
    current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
    current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
    cancel_at_period_end: sub.cancel_at_period_end,
  };
  // user_id has no unique constraint, so update or insert explicitly
  const { data: existing, error: readError } = await supabase
    .from('subscriptions').select('id').eq('user_id', userId).limit(1);
  if (readError) throw readError;
  const { error: writeError } = existing?.length
    ? await supabase.from('subscriptions').update(row).eq('id', existing[0].id)
    : await supabase.from('subscriptions').insert(row);
  if (writeError) throw writeError;
}

/**
 * Attaches a subscription paid before the account existed.
 * Only call it with a confirmed email: that is what proves the payment belongs to this person.
 */
export async function claimPaidSubscription(userId: string, confirmedEmail: string): Promise<boolean> {
  const sub = await findPaidSubscriptionByEmail(confirmedEmail);
  if (!sub) return false;
  const owner = sub.metadata?.supabase_user_id;
  if (owner && owner !== userId) return false;
  await saveSubscription(userId, sub);
  return true;
}
