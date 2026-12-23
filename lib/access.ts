import { FREE_ACCESS_EMAILS, isSubscriptionActive } from '@/lib/supabase/server';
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
