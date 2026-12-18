import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSubscriptionActive } from '@/lib/supabase/server';
import { claudeStream, isClaudeConfigured, type ChatMessage } from '@/lib/claude';
import { coachContext, COACH_SYSTEM } from '@/lib/plans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const active = await isSubscriptionActive(user.id);
    if (!active) {
      return NextResponse.json({ error: 'Subscription required', code: 'SUBSCRIPTION_REQUIRED' }, { status: 402 });
    }
    if (!isClaudeConfigured()) {
      return NextResponse.json({ error: 'AI not configured', code: 'NOT_CONFIGURED' }, { status: 503 });
    }

    const { messages } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Invalid messages' }, { status: 400 });
    }

    // The client profile, recent tracking and performances are loaded server-side
    const context = await coachContext(supabase, user);
    const stream = await claudeStream({
      system: `${COACH_SYSTEM}\n\n${context}`,
      messages: messages as ChatMessage[],
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (e: unknown) {
    console.error('coach error', e);
    return NextResponse.json({ error: 'Coach error' }, { status: 500 });
  }
}
