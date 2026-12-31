import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getMemberPlan } from '@/lib/access';
import { getServerLang } from '@/lib/i18n-server';
import { isClaudeConfigured } from '@/lib/claude';
import { loadProfile, getModeAndLevel, workoutKey, monthKey, monthStart, generateWorkoutPlan } from '@/lib/plans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_GENERATIONS_PER_DAY = 3;
// Basique: one plan per month plus one change
const BASIC_GENERATIONS_PER_MONTH = 2;
const DIFFICULTY = { debutant: 'beginner', intermediaire: 'intermediate', avance: 'advanced' } as const;

async function context() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const profile = await loadProfile(supabase, user.id);
  const { mode, level } = getModeAndLevel(user, profile);
  const lang = await getServerLang();
  return { supabase, user, profile, mode, level, lang, key: workoutKey(lang, mode, level) };
}

// GET: current month's AI programme (or null)
export async function GET() {
  const ctx = await context();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data } = await ctx.supabase
    .from('workouts')
    .select('id, exercises, created_at')
    .eq('user_id', ctx.user.id)
    .eq('ai_generated', true)
    .eq('notes', ctx.key)
    .order('created_at', { ascending: false })
    .limit(1);
  const active = Boolean(await getMemberPlan(ctx.user));
  return NextResponse.json({
    plan: data?.[0]?.exercises ?? null,
    createdAt: data?.[0]?.created_at ?? null,
    canGenerate: active && isClaudeConfigured(),
    reason: !active ? 'subscription' : !isClaudeConfigured() ? 'not_configured' : null,
  });
}

// POST: generate this month's programme (body: { regenerate?: boolean })
export async function POST(req: NextRequest) {
  const ctx = await context();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const memberPlan = await getMemberPlan(ctx.user);
  if (!memberPlan) {
    return NextResponse.json({ error: 'Subscription required', code: 'SUBSCRIPTION_REQUIRED' }, { status: 402 });
  }
  if (!isClaudeConfigured()) {
    return NextResponse.json({ error: 'AI not configured', code: 'NOT_CONFIGURED' }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));

  const { data: existing } = await ctx.supabase
    .from('workouts')
    .select('id, exercises')
    .eq('user_id', ctx.user.id)
    .eq('ai_generated', true)
    .eq('notes', ctx.key)
    .limit(1);
  if (existing?.[0] && !body?.regenerate) {
    return NextResponse.json({ plan: existing[0].exercises });
  }

  if (memberPlan === 'starter') {
    const { count: used } = await ctx.supabase
      .from('workouts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', ctx.user.id)
      .eq('ai_generated', true)
      .like('notes', `plan:${monthKey()}|${ctx.lang}|%`);
    if ((used ?? 0) >= BASIC_GENERATIONS_PER_MONTH) {
      return NextResponse.json({ error: 'Basique limit reached', code: 'BASIC_LIMIT' }, { status: 429 });
    }
  }

  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await ctx.supabase
    .from('workouts')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', ctx.user.id)
    .eq('ai_generated', true)
    .gte('created_at', since);
  if ((count ?? 0) >= MAX_GENERATIONS_PER_DAY) {
    return NextResponse.json({ error: 'Daily limit reached', code: 'LIMIT' }, { status: 429 });
  }

  try {
    const plan = await generateWorkoutPlan(ctx.profile, ctx.mode, ctx.level, ctx.lang);
    if (existing?.[0]) {
      await ctx.supabase.from('workouts').update({ notes: ctx.key + '|old' }).eq('id', existing[0].id);
    }
    const { error } = await ctx.supabase.from('workouts').insert({
      user_id: ctx.user.id,
      name: String(plan.titre || 'Programme').slice(0, 200),
      description: 'plan',
      type: 'strength',
      difficulty: DIFFICULTY[ctx.level],
      exercises: plan,
      ai_generated: true,
      scheduled_for: monthStart(),
      notes: ctx.key,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ plan });
  } catch (e) {
    console.error('workout plan generation failed', e);
    return NextResponse.json({ error: 'Generation failed', code: 'FAILED' }, { status: 500 });
  }
}
