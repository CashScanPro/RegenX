import { FREE_ACCESS_EMAILS, getSubscription, isSubscriptionActive } from '@/lib/supabase/server';
import { planOfPrice, type PlanKey } from '@/lib/stripe';
import { claimPaidSubscription } from '@/lib/subscriptions';
import type { User } from '@supabase/supabase-js';

export function hasFreeAccess(email: string | null | undefined): boolean {
  return FREE_ACCESS_EMAILS.includes((email ?? '').trim().toLowerCase());
}

/** Member area rule: free-access list, active subscription, or a subscription paid before sign-up. */
export async function canEnterMemberArea(user: User): Promise<boolean> {
  if (await isSubscriptionActive(user.id)) return true;
  if (!user.email || !user.email_confirmed_at) return false;
  try {
    return await claimPaidSubscription(user.id, user.email);
  } catch (err) {
    console.error('[Access] Could not check the Stripe subscription:', err);
    return false;
  }
}

/** Plan of a member: free-access emails get Pro, null without an active subscription. */
export async function getMemberPlan(user: User): Promise<PlanKey | null> {
  if (hasFreeAccess(user.email)) return 'pro';
  const sub = await getSubscription(user.id);
  if (sub?.status !== 'active' && sub?.status !== 'trialing') return null;
  return planOfPrice(sub.stripe_price_id);
}
