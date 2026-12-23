import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
  typescript: true,
});

// Les 3 forfaits RegenX
export const STRIPE_PLANS = {
  starter: {
    priceId: process.env.STRIPE_PRICE_ID_STARTER!,
    name: 'RegenX Starter',
    price: 2900, // 29€ en centimes
    currency: 'eur',
    interval: 'month' as Stripe.Price.Recurring.Interval,
    features: [
      'IA Coach 2h/jour',
      'Programmes sport de base',
      'Plans nutritionnels simples',
      'Suivi progression basique',
      'App mobile incluse',
    ],
  },
  pro: {
    priceId: process.env.STRIPE_PRICE_ID_PRO!,
    name: 'RegenX Pro',
    price: 9900, // 99€ en centimes
    currency: 'eur',
    interval: 'month' as Stripe.Price.Recurring.Interval,
    features: [
      'IA Coach illimitée 24h/24',
      'Programmes sport personnalisés',
      'Plans nutritionnels adaptés',
      'Suivi progression avancé',
      'Support prioritaire',
    ],
  },
  equipe: {
    priceId: process.env.STRIPE_PRICE_ID_EQUIPE!,
    name: 'RegenX Équipe',
    price: 14900, // 149€ en centimes
    currency: 'eur',
    interval: 'month' as Stripe.Price.Recurring.Interval,
    features: [
      'Tout le forfait Pro',
      'Tableau de bord coach',
      'Suivi équipe en temps réel',
      'Rapports de performance',
      'Support dédié 24h/24',
    ],
  },
} as const;

export type PlanKey = keyof typeof STRIPE_PLANS;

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

export async function createCheckoutSession({
  customerId,
  priceId,
  userId,
  successUrl,
  cancelUrl,
  lang = 'fr',
  plan,
}: {
  /** Absent when the client pays before creating an account: Stripe then asks for the email. */
  customerId?: string;
  priceId: string;
  userId?: string;
  successUrl: string;
  cancelUrl: string;
  lang?: 'fr' | 'en' | 'it';
  plan?: string;
}): Promise<string> {
  const metadata: Record<string, string> = { app: 'regenx', lang, plan: plan ?? 'pro' };
  if (userId) metadata.supabase_user_id = userId;
  const session = await stripe.checkout.sessions.create({
    ...(customerId ? { customer: customerId } : {}),
    payment_method_types: ['card'],
    billing_address_collection: 'auto',
    line_items: [{ price: priceId, quantity: 1 }],
    mode: 'subscription',
    allow_promotion_codes: true,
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
}: {
  customerId: string;
  returnUrl: string;
  lang?: 'fr' | 'en' | 'it';
}): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
    locale: lang,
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
