import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getMemberPlan } from '@/lib/access';
import { getServerLang } from '@/lib/i18n-server';
import { isClaudeConfigured } from '@/lib/claude';
import { loadProfile, nutritionKey, generateNutritionPlan } from '@/lib/plans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_GENERATIONS_PER_DAY = 3;
const DIETS = ['balanced', 'keto', 'vegan', 'vegetarian', 'paleo', 'mediterranean'];

async function context() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const lang = await getServerLang();
  return { supabase, user, lang, key: nutritionKey(lang) };
}

// GET: this week's AI menu (or null)
export async function GET() {
  const ctx = await context();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data } = await ctx.supabase
    .from('nutrition_plans')
    .select('id, meals, created_at')
    .eq('user_id', ctx.user.id)
    .eq('ai_generated', true)
    .eq('name', ctx.key)
    .order('created_at', { ascending: false })
    .limit(1);
  const memberPlan = await getMemberPlan(ctx.user);
  // AI menus are a Pro feature: Basique members see the standard menu
  if (memberPlan === 'starter') {
    return NextResponse.json({ plan: null, createdAt: null, canGenerate: false, reason: 'pro' });
  }
  const active = memberPlan === 'pro';
  return NextResponse.json({
    plan: data?.[0]?.meals ?? null,
    createdAt: data?.[0]?.created_at ?? null,
    canGenerate: active && isClaudeConfigured(),
    reason: !active ? 'subscription' : !isClaudeConfigured() ? 'not_configured' : null,
  });
}

// POST: generate this week's menu (body: { regenerate?: boolean })
export async function POST(req: NextRequest) {
  const ctx = await context();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const memberPlan = await getMemberPlan(ctx.user);
  if (!memberPlan) {
    return NextResponse.json({ error: 'Subscription required', code: 'SUBSCRIPTION_REQUIRED' }, { status: 402 });
  }
  if (memberPlan !== 'pro') {
    return NextResponse.json({ error: 'Pro plan required', code: 'PRO_REQUIRED' }, { status: 403 });
  }
  if (!isClaudeConfigured()) {
    return NextResponse.json({ error: 'AI not configured', code: 'NOT_CONFIGURED' }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));

  const { data: existing } = await ctx.supabase
    .from('nutrition_plans')
    .select('id, meals')
    .eq('user_id', ctx.user.id)
    .eq('ai_generated', true)
    .eq('name', ctx.key)
    .limit(1);
  if (existing?.[0] && !body?.regenerate) {
    return NextResponse.json({ plan: existing[0].meals });
  }

  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await ctx.supabase
    .from('nutrition_plans')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', ctx.user.id)
    .eq('ai_generated', true)
    .gte('created_at', since);
  if ((count ?? 0) >= MAX_GENERATIONS_PER_DAY) {
    return NextResponse.json({ error: 'Daily limit reached', code: 'LIMIT' }, { status: 429 });
  }

  try {
    const profile = await loadProfile(ctx.supabase, ctx.user.id);
    const plan = await generateNutritionPlan(profile, ctx.lang);
    if (existing?.[0]) {
      await ctx.supabase.from('nutrition_plans').update({ name: ctx.key + '|old', active: false }).eq('id', existing[0].id);
    }
    await ctx.supabase.from('nutrition_plans').update({ active: false }).eq('user_id', ctx.user.id).eq('ai_generated', true);
    const { error } = await ctx.supabase.from('nutrition_plans').insert({
      user_id: ctx.user.id,
      name: ctx.key,
      description: 'weekly',
      type: DIETS.includes(profile.diet) ? profile.diet : 'balanced',
      calories_target: plan.calories,
      protein_g: plan.proteines,
      carbs_g: plan.glucides,
      fat_g: plan.lipides,
      meals: plan,
      active: true,
      ai_generated: true,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ plan });
  } catch (e) {
    console.error('nutrition plan generation failed', e);
    return NextResponse.json({ error: 'Generation failed', code: 'FAILED' }, { status: 500 });
  }
}
