import { NextRequest, NextResponse } from 'next/server';
import { emailOfPaidCheckout, findPaidSubscriptionByEmail } from '@/lib/stripe';
import { hasFreeAccess } from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/eligibility
 * Body: { sessionId } after a payment -> returns the email used to pay
 *       { email }     from the sign-up form -> says whether this email may create an account
 * The member area checks the subscription again, so this is guidance, not the lock itself.
 */
export async function POST(req: NextRequest) {
  try {
    const { sessionId, email } = await req.json();
    if (typeof sessionId === 'string' && /^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
      const paidEmail = await emailOfPaidCheckout(sessionId);
      return NextResponse.json({ allowed: Boolean(paidEmail), email: paidEmail });
    }
    if (typeof email === 'string' && email.includes('@') && email.length < 255) {
      const allowed = hasFreeAccess(email) || Boolean(await findPaidSubscriptionByEmail(email));
      return NextResponse.json({ allowed });
    }
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (err) {
    console.error('[Eligibility]', err);
    return NextResponse.json({ error: 'Check failed' }, { status: 500 });
  }
}
