import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type SetLog = { reps: number; kg: number };

// GET: recent exercise logs (sets × reps × load) of the user
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('workouts')
    .select('id, name, exercises, completed_at')
    .eq('user_id', user.id)
    .eq('description', 'log')
    .order('completed_at', { ascending: false })
    .limit(300);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ logs: data ?? [] });
}

// POST: save one exercise log — body { exercise: string, sets: [{ reps, kg }] }
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const exercise = typeof body?.exercise === 'string' ? body.exercise.trim().slice(0, 200) : '';
  const rawSets: unknown[] = Array.isArray(body?.sets) ? body.sets.slice(0, 20) : [];
  const sets: SetLog[] = rawSets
    .map((s) => {
      const o = s as { reps?: unknown; kg?: unknown };
      return { reps: Math.round(Number(o.reps)), kg: Math.round(Number(o.kg ?? 0) * 10) / 10 };
    })
    .filter((s) => Number.isFinite(s.reps) && s.reps > 0 && s.reps <= 500 && Number.isFinite(s.kg) && s.kg >= 0 && s.kg <= 1000);

  if (!exercise || sets.length === 0) {
    return NextResponse.json({ error: 'Invalid log' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('workouts')
    .insert({
      user_id: user.id,
      name: exercise,
      description: 'log',
      type: 'strength',
      exercises: sets,
      ai_generated: false,
      completed_at: new Date().toISOString(),
    })
    .select('id, name, exercises, completed_at')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ log: data });
}
