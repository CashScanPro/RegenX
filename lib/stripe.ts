import Stripe from 'stripe';
import { partnerName } from './partners';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
  typescript: true,
});

/** First Stripe version that accepts branding_settings on a Checkout session. */
const BRANDING_API_VERSION = '2025-09-30.clover';

/**
 * The Stripe account is shared with another shop, whose name and logo are the account defaults.
 * This opens the payment page under the RegenX name instead.
 * If Stripe refuses the branding, the client can still pay on the default page.
 */
export async function createBrandedCheckout(
  params: Stripe.Checkout.SessionCreateParams,
): Promise<Stripe.Checkout.Session> {
  const branded = {
    ...params,
    branding_settings: {
      display_name: 'RegenX',
      icon: { type: 'url', url: 'https://regenx-phi.vercel.app/regenx-icon.png' },
      background_color: '#ffffff',
      button_color: '#c8922a',
    },
    // Keeps the subscriptions working as before: the newer version changes the default billing mode
    ...(params.mode === 'subscription'
      ? { subscription_data: { ...params.subscription_data, billing_mode: { type: 'classic' } } }
      : {}),
  } as Stripe.Checkout.SessionCreateParams;
  try {
    return await stripe.checkout.sessions.create(branded, { apiVersion: BRANDING_API_VERSION });
  } catch (err) {
    if (!(err instanceof Stripe.errors.StripeInvalidRequestError)) throw err;
    console.error('RegenX branding refused by Stripe:', err.message);
    return stripe.checkout.sessions.create(params);
  }
}

// Les 2 forfaits RegenX. La clé interne du Basique reste « starter » (variables Vercel, métadonnées Stripe).
export const STRIPE_PLANS = {
  starter: {
    priceId: process.env.STRIPE_PRICE_ID_STARTER!,
    name: 'RegenX Basique',
    price: 1900, // 19€ en centimes
    currency: 'eur',
    interval: 'month' as Stripe.Price.Recurring.Interval,
  },
  pro: {
    priceId: process.env.STRIPE_PRICE_ID_PRO!,
    name: 'RegenX Pro',
    price: 5900, // 59€ en centimes
    currency: 'eur',
    interval: 'month' as Stripe.Price.Recurring.Interval,
  },
} as const;

export type PlanKey = keyof typeof STRIPE_PLANS;

/** Plan matching a Stripe price. Only the Basique price is restricted; any other RegenX price is Pro. */
export function planOfPrice(priceId: string | null | undefined): PlanKey {
  return priceId && priceId === STRIPE_PLANS.starter.priceId ? 'starter' : 'pro';
}

// Retourne le priceId Stripe correspondant au plan demandé
// Fallback sur STRIPE_PRICE_ID pour compatibilité ascendante
export function getPriceId(plan?: string): string {
  const key = plan as PlanKey;
  if (key && key in STRIPE_PLANS) {
    return STRIPE_PLANS[key].priceId;
  }
  // Fallback : ancienne variable unique (compatibilité)
  return process.env.STRIPE_PRICE_ID_PRO ?? process.env.STRIPE_PRICE_ID ?? '';
}

export async function createOrRetrieveCustomer({
  email,
  userId,
  name,
}: {
  email: string;
  userId: string;
  name?: string;
}): Promise<string> {
  const customers = await stripe.customers.list({ email, limit: 1 });
  if (customers.data.length > 0) {
    return customers.data[0].id;
  }
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { supabase_user_id: userId },
  });
  return customer.id;
}

// Replaces Stripe's own sentence, which names the other shop of the account
const SITE = 'https://regenx-phi.vercel.app';
const PAYMENT_AGREEMENT = {
  fr: `En vous abonnant, vous autorisez RegenX à vous débiter chaque mois jusqu’à votre résiliation, selon les [conditions générales](${SITE}/terms) et la [politique de confidentialité](${SITE}/privacy) de RegenX.`,
  en: `By subscribing, you authorise RegenX to charge you every month until you cancel, under the RegenX [terms](${SITE}/terms) and [privacy policy](${SITE}/privacy).`,
  it: `Abbonandoti, autorizzi RegenX ad addebitarti l’importo ogni mese fino alla disdetta, secondo le [condizioni generali](${SITE}/terms) e l’[informativa sulla privacy](${SITE}/privacy) di RegenX.`,
};

export async function createCheckoutSession({
  customerId,
  priceId,
  userId,
  successUrl,
  cancelUrl,
  lang = 'fr',
  plan,
  partner,
}: {
  /** Absent when the client pays before creating an account: Stripe then asks for the email. */
  customerId?: string;
  priceId: string;
  userId?: string;
  successUrl: string;
  cancelUrl: string;
  lang?: 'fr' | 'en' | 'it';
  plan?: string;
  /** Partner that brought the client (see lib/partners.ts): written on the subscription for the commission. */
  partner?: string;
}): Promise<string> {
  const metadata: Record<string, string> = { app: 'regenx', lang, plan: plan ?? 'pro' };
  if (userId) metadata.supabase_user_id = userId;
  if (partner) {
    metadata.partner = partner;
    metadata.partner_name = partnerName(partner);
  }
  const session = await createBrandedCheckout({
    ...(customerId ? { customer: customerId } : {}),
    payment_method_types: ['card'],
    billing_address_collection: 'auto',
    line_items: [{ price: priceId, quantity: 1 }],
    mode: 'subscription',
    allow_promotion_codes: true,
    consent_collection: { payment_method_reuse_agreement: { position: 'hidden' } },
    custom_text: { submit: { message: PAYMENT_AGREEMENT[lang] } },
    // On the session too: the webhook reads it on checkout.session.completed
    metadata,
    subscription_data: { metadata },
    success_url: successUrl,
    cancel_url: cancelUrl,
    locale: lang,
    currency: 'eur',
  });
  return session.url!;
}

export async function createBillingPortalSession({
  customerId,
  returnUrl,
  lang = 'fr',
  cancelSubscriptionId,
}: {
  customerId: string;
  returnUrl: string;
  lang?: 'fr' | 'en' | 'it';
  /** Opens the page directly on the cancellation of this subscription. */
  cancelSubscriptionId?: string;
}): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
    locale: lang,
    ...(cancelSubscriptionId
      ? {
          flow_data: {
            type: 'subscription_cancel' as const,
            subscription_cancel: { subscription: cancelSubscriptionId },
            after_completion: { type: 'redirect' as const, redirect: { return_url: returnUrl } },
          },
        }
      : {}),
  });
  return session.url;
}

/** True for a RegenX plan. The Stripe account is shared with other shops, so the price must be checked. */
export function isRegenxSubscription(sub: Stripe.Subscription): boolean {
  const known = [
    ...Object.values(STRIPE_PLANS).map((p) => p.priceId),
    process.env.STRIPE_PRICE_ID,
  ].filter(Boolean);
  return sub.items.data.some((i) => known.includes(i.price.id));
}

export function isPaidStatus(status: string): boolean {
  return status === 'active' || status === 'trialing';
}

/** Finds the paid RegenX subscription bought with this email, if any. */
export async function findPaidSubscriptionByEmail(email: string): Promise<Stripe.Subscription | null> {
  const customers = await stripe.customers.list({ email: email.trim().toLowerCase(), limit: 20 });
  for (const customer of customers.data) {
    const subs = await stripe.subscriptions.list({ customer: customer.id, status: 'all', limit: 20 });
    const paid = subs.data.find((s) => isPaidStatus(s.status) && isRegenxSubscription(s));
    if (paid) return paid;
  }
  return null;
}

/**
 * Email used for a completed RegenX checkout. It is saved in lower case on the Stripe customer,
 * because Stripe searches are case-sensitive and accounts use lower case.
 */
export async function emailOfPaidCheckout(sessionId: string): Promise<string | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['subscription'] });
  const sub = session.subscription as Stripe.Subscription | null;
  if (session.status !== 'complete' || !sub || !isPaidStatus(sub.status) || !isRegenxSubscription(sub)) return null;
  const raw = session.customer_details?.email;
  if (!raw) return null;
  await normalizeCustomerEmail(session.customer as string, raw);
  return raw.trim().toLowerCase();
}

export async function normalizeCustomerEmail(customerId: string, email: string): Promise<void> {
  const lower = email.trim().toLowerCase();
  if (lower !== email) await stripe.customers.update(customerId, { email: lower });
}

/**
 * Stops at once every running RegenX subscription of a person who deletes their account.
 * Throws if Stripe cannot be reached: the account must then be kept, or the client would go on paying.
 */
export async function cancelAllSubscriptions({ email, customerId, userId }: { email?: string | null; customerId?: string | null; userId: string }): Promise<void> {
  const customerIds = new Set<string>();
  if (customerId) customerIds.add(customerId);
  if (email) {
    const found = await stripe.customers.list({ email: email.trim().toLowerCase(), limit: 100 });
    found.data.forEach((c) => customerIds.add(c.id));
  }
  for (const id of Array.from(customerIds)) {
    const subs = await stripe.subscriptions.list({ customer: id, status: 'all', limit: 100 });
    for (const sub of subs.data) {
      const owner = sub.metadata?.supabase_user_id;
      const ended = sub.status === 'canceled' || sub.status === 'incomplete_expired';
      if (ended || !isRegenxSubscription(sub) || (owner && owner !== userId)) continue;
      await stripe.subscriptions.cancel(sub.id);
    }
  }
}
