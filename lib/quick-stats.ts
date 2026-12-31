import type { SupabaseClient } from '@supabase/supabase-js';
import type { Lang } from './i18n';
import { loadProfile, monthStart, nutritionTargets } from './plans';

const NONE = '—';

/** The four figures of the dashboard: workouts this month, calories, weight, goal. A dash when unknown. */
export async function quickStats(supabase: SupabaseClient, userId: string, goalLabels: Record<string, string>, lang: Lang): Promise<string[]> {
  const from = monthStart();
  const [profile, logs, tracking, lastWeight] = await Promise.all([
    loadProfile(supabase, userId),
    supabase.from('workouts').select('completed_at').eq('user_id', userId).eq('description', 'log').gte('completed_at', from).limit(1000),
    supabase.from('progress_tracking').select('date').eq('user_id', userId).eq('workout_completed', true).gte('date', from.slice(0, 10)).limit(100),
    supabase.from('progress_tracking').select('weight_kg').eq('user_id', userId).not('weight_kg', 'is', null).order('date', { ascending: false }).limit(1),
  ]);

  // Each exercise is one log: a day with at least one counts as one workout
  const days = new Set<string>();
  logs.data?.forEach((r) => days.add(String(r.completed_at).slice(0, 10)));
  tracking.data?.forEach((r) => days.add(String(r.date)));

  const weight = lastWeight.data?.[0]?.weight_kg ?? profile.weight_kg;
  // Without height and weight the target would be a guess
  const calories = profile.weight_kg && profile.height_cm ? `${nutritionTargets(profile).calories} kcal` : NONE;
  const number = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang === 'it' ? 'it-IT' : 'fr-FR', { maximumFractionDigits: 1 });
  return [String(days.size), calories, weight ? `${number.format(Number(weight))} kg` : NONE, goalLabels[profile.goals[0]] ?? NONE];
}
