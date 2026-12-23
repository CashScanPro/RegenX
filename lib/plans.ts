import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Lang } from './i18n';
import { claudeJSON } from './claude';

// ---------- Types ----------

export type Mode = 'salle' | 'exterieur' | 'maison';
export type Level = 'debutant' | 'intermediaire' | 'avance';

export type WorkoutExercise = { nom: string; series: string; repos: string; note?: string };
export type WorkoutSession = { jour: string; nom: string; exercices: WorkoutExercise[] };
export type WorkoutPlan = { titre: string; conseils?: string; progression?: string; seances: WorkoutSession[] };

export type Meal = { moment: string; nom: string; ingredients: string[]; kcal: number; proteines: number };
export type NutritionDay = { jour: string; repas: Meal[] };
export type NutritionPlan = {
  calories: number;
  proteines: number;
  glucides: number;
  lipides: number;
  conseils?: string;
  jours: NutritionDay[];
};

export type UserProfile = {
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  fitness_level: string | null;
  goals: string[];
  days_per_week: number;
  equipment: string | null;
  diet: string;
  health: string[];
};

// ---------- Profile ----------

export async function loadProfile(supabase: SupabaseClient, userId: string): Promise<UserProfile> {
  const { data } = await supabase
    .from('profiles')
    .select('date_of_birth, gender, height_cm, weight_kg, fitness_level, fitness_goals, health_conditions')
    .eq('id', userId)
    .single();

  const raw: string[] = Array.isArray(data?.fitness_goals) ? data!.fitness_goals : [];
  let days = 3;
  let equipment: string | null = null;
  let diet = 'balanced';
  const goals: string[] = [];
  for (const g of raw) {
    if (typeof g !== 'string') continue;
    if (g.startsWith('days:')) days = Number(g.slice(5)) || 3;
    else if (g.startsWith('equipment:')) equipment = g.slice(10) || null;
    else if (g.startsWith('diet:')) diet = g.slice(5) || 'balanced';
    else goals.push(g);
  }

  let age: number | null = null;
  if (data?.date_of_birth) {
    const dob = new Date(data.date_of_birth);
    if (!isNaN(dob.getTime())) {
      age = Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000));
    }
  }

  return {
    age,
    gender: data?.gender ?? null,
    height_cm: data?.height_cm != null ? Number(data.height_cm) : null,
    weight_kg: data?.weight_kg != null ? Number(data.weight_kg) : null,
    fitness_level: data?.fitness_level ?? null,
    goals,
    days_per_week: Math.min(Math.max(days, 1), 7),
    equipment,
    diet,
    health: Array.isArray(data?.health_conditions) ? data!.health_conditions.filter(Boolean) : [],
  };
}

/** Training mode and level chosen on the workouts page (stored in user metadata), with profile fallback. */
export function getModeAndLevel(user: User, profile: UserProfile): { mode: Mode; level: Level } {
  const pt = user.user_metadata?.plan_type;
  let mode: Mode = 'salle';
  if (pt === 'exterieur' || pt === 'outdoor') mode = 'exterieur';
  else if (pt === 'maison') mode = 'maison';
  else if (pt === 'salle') mode = 'salle';
  else if (profile.equipment === 'maison' || profile.equipment === 'exterieur') mode = profile.equipment;

  const lv = user.user_metadata?.level;
  let level: Level = 'debutant';
  if (lv === 'intermediaire' || lv === 'avance' || lv === 'debutant') level = lv;
  else if (profile.fitness_level === 'intermediate') level = 'intermediaire';
  else if (profile.fitness_level === 'advanced') level = 'avance';
  return { mode, level };
}

/** Plain-text summary of the profile (no name or email) for Claude. */
export function profileSummary(p: UserProfile, mode?: Mode, level?: Level): string {
  const lines = [
    `Âge : ${p.age ?? 'non renseigné'}`,
    `Sexe : ${p.gender ?? 'non renseigné'}`,
    `Taille : ${p.height_cm ?? '?'} cm — Poids : ${p.weight_kg ?? '?'} kg`,
    `Niveau : ${level ?? p.fitness_level ?? 'débutant'}`,
    `Objectifs : ${p.goals.length ? p.goals.join(', ') : 'forme générale'}`,
    `Séances par semaine : ${p.days_per_week}`,
    `Mode d'entraînement : ${mode ?? p.equipment ?? 'salle'}`,
    `Type d'alimentation : ${p.diet}`,
    `Santé / blessures / pathologies : ${p.health.length ? p.health.join(' | ') : 'aucune déclarée'}`,
  ];
  return lines.join('\n');
}

// ---------- Nutrition targets (Mifflin-St Jeor) ----------

export function nutritionTargets(p: UserProfile) {
  const w = p.weight_kg ?? 75;
  const h = p.height_cm ?? 175;
  const a = p.age ?? 35;
  const base = 10 * w + 6.25 * h - 5 * a;
  const bmr = p.gender === 'female' ? base - 161 : p.gender === 'male' ? base + 5 : base - 78;
  const factor = p.days_per_week <= 2 ? 1.375 : p.days_per_week <= 4 ? 1.55 : 1.725;
  let kcal = bmr * factor;
  if (p.goals.includes('perte_poids')) kcal -= 400;
  else if (p.goals.includes('prise_muscle')) kcal += 300;
  const floor = p.gender === 'female' ? 1400 : 1600;
  kcal = Math.max(Math.round(kcal / 50) * 50, floor);
  const proteines = Math.round(w * (p.goals.includes('prise_muscle') ? 2 : 1.8));
  const lipides = Math.round((kcal * 0.27) / 9);
  const glucides = Math.max(Math.round((kcal - proteines * 4 - lipides * 9) / 4), 80);
  return { calories: kcal, proteines, glucides, lipides };
}

// ---------- Keys / dates ----------

export function monthKey(d = new Date()) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
export function monthStart(d = new Date()) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
}
export function weekMonday(d = new Date()) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() - day + 1);
  return x.toISOString().slice(0, 10);
}
export function workoutKey(lang: Lang, mode: Mode, level: Level) {
  return `plan:${monthKey()}|${lang}|${mode}|${level}`;
}
export function nutritionKey(lang: Lang) {
  return `week:${weekMonday()}|${lang}`;
}

// ---------- Prompts ----------

const SAFETY_FR = `Règles de sécurité impératives :
- Tiens compte STRICTEMENT des pathologies, blessures et contre-indications déclarées : exclus les exercices ou aliments à risque et propose des alternatives sûres.
- Tu ne poses aucun diagnostic et ne prescris aucun traitement. Si une pathologie déclarée le justifie, ajoute dans "conseils" de faire valider le programme par un médecin.
- Pas de régime extrême, pas de jeûne prolongé, pas de supplément médicamenteux.`;

function langInstruction(lang: Lang) {
  if (lang === 'it') return 'Scrivi TUTTI i valori testuali in italiano naturale (giorni in italiano, unità metriche).';
  return lang === 'en'
    ? 'Write ALL text values in natural English (day names in English, metric units).'
    : 'Rédige TOUTES les valeurs texte en français naturel (jours en français, unités métriques).';
}

const MODE_LABEL: Record<Mode, string> = {
  salle: 'salle de musculation (machines, barres, haltères)',
  exterieur: 'street workout / calisthenics en extérieur (barres de parc, poids du corps)',
  maison: 'à la maison avec peu de matériel (poids du corps, éventuellement élastiques, chaise, sac lesté)',
};

export async function generateWorkoutPlan(p: UserProfile, mode: Mode, level: Level, lang: Lang): Promise<WorkoutPlan> {
  const system = `Tu es RegenX Coach, préparateur physique diplômé. Tu crées des programmes d'entraînement mensuels personnalisés, sûrs et progressifs.\n${SAFETY_FR}\nRéponds UNIQUEMENT avec un objet JSON valide, sans texte autour.`;
  const prompt = `Profil du client :
${profileSummary(p, mode, level)}

Crée le programme d'entraînement du mois (4 semaines) :
- Lieu / matériel : ${MODE_LABEL[mode]}
- Niveau : ${level}
- Exactement ${p.days_per_week} séance(s) par semaine, 5 à 6 exercices par séance.
- "series" au format "4×10" (ou "3×30s" pour un gainage), "repos" au format "90s".
- "progression" : comment progresser semaine après semaine sur le mois (1 à 2 phrases).
- "conseils" : 1 à 3 phrases adaptées au profil (et à la santé si déclarée).
${langInstruction(lang)}

Format JSON exact :
{"titre":"...","progression":"...","conseils":"...","seances":[{"jour":"...","nom":"...","exercices":[{"nom":"...","series":"4×10","repos":"90s","note":"..."}]}]}`;
  const plan = await claudeJSON<WorkoutPlan>({ system, prompt, maxTokens: 3500 });
  if (!plan || !Array.isArray(plan.seances) || plan.seances.length === 0) throw new Error('Invalid workout plan');
  return plan;
}

async function generateNutritionDays(
  p: UserProfile,
  t: ReturnType<typeof nutritionTargets>,
  days: string[],
  lang: Lang,
  withAdvice: boolean
): Promise<{ conseils?: string; jours: NutritionDay[] }> {
  const system = `Tu es RegenX Coach, diététicien du sport. Tu crées des menus équilibrés, simples à cuisiner et adaptés au profil.\n${SAFETY_FR}\nRespecte strictement le type d'alimentation et les allergies ou intolérances éventuellement mentionnées.\nRéponds UNIQUEMENT avec un objet JSON valide, sans texte autour.`;
  const prompt = `Profil du client :
${profileSummary(p)}

Objectifs journaliers : ${t.calories} kcal — protéines ${t.proteines} g — glucides ${t.glucides} g — lipides ${t.lipides} g.

Crée les menus pour ces jours : ${days.join(', ')}.
- 4 repas par jour (petit-déjeuner, déjeuner, collation, dîner), plats variés d'un jour à l'autre.
- "ingredients" : 3 à 6 éléments avec quantités (ex. "150 g de poulet").
- "kcal" et "proteines" : nombres entiers par repas ; le total du jour doit être proche des objectifs.
${withAdvice ? '- "conseils" : 1 à 3 phrases pour la semaine (hydratation, timing, santé si déclarée).' : ''}
${langInstruction(lang)}

Format JSON exact :
{${withAdvice ? '"conseils":"...",' : ''}"jours":[{"jour":"...","repas":[{"moment":"...","nom":"...","ingredients":["..."],"kcal":500,"proteines":35}]}]}`;
  const out = await claudeJSON<{ conseils?: string; jours: NutritionDay[] }>({ system, prompt, maxTokens: 3500 });
  if (!out || !Array.isArray(out.jours)) throw new Error('Invalid nutrition plan');
  return out;
}

export async function generateNutritionPlan(p: UserProfile, lang: Lang): Promise<NutritionPlan> {
  const t = nutritionTargets(p);
  const week = {
    fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
    en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    it: ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'],
  }[lang];
  // Two parallel requests to stay well within serverless time limits
  const [a, b] = await Promise.all([
    generateNutritionDays(p, t, week.slice(0, 4), lang, true),
    generateNutritionDays(p, t, week.slice(4), lang, false),
  ]);
  return { ...t, conseils: a.conseils, jours: [...a.jours, ...b.jours] };
}

// ---------- Coach context ----------

export async function coachContext(supabase: SupabaseClient, user: User): Promise<string> {
  const profile = await loadProfile(supabase, user.id);
  const { mode, level } = getModeAndLevel(user, profile);

  const { data: progress } = await supabase
    .from('progress_tracking')
    .select('date, weight_kg, energy_level, sleep_hours, stress_level, workout_completed, notes')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(5);

  const { data: logs } = await supabase
    .from('workouts')
    .select('name, exercises, completed_at')
    .eq('user_id', user.id)
    .eq('description', 'log')
    .order('completed_at', { ascending: false })
    .limit(15);

  const { data: plan } = await supabase
    .from('workouts')
    .select('name, exercises')
    .eq('user_id', user.id)
    .eq('ai_generated', true)
    .like('notes', `plan:${monthKey()}%`)
    .order('created_at', { ascending: false })
    .limit(1);

  const parts = [`PROFIL DU CLIENT (données privées, ne jamais les répéter inutilement) :\n${profileSummary(profile, mode, level)}`];
  if (progress?.length) {
    parts.push(
      'DERNIERS SUIVIS :\n' +
        progress
          .map((r) => `${r.date} : poids ${r.weight_kg ?? '-'} kg, énergie ${r.energy_level ?? '-'}/10, sommeil ${r.sleep_hours ?? '-'} h, stress ${r.stress_level ?? '-'}/10${r.workout_completed ? ', séance faite' : ''}${r.notes ? ` — « ${String(r.notes).slice(0, 120)} »` : ''}`)
          .join('\n')
    );
  }
  if (logs?.length) {
    parts.push(
      'DERNIÈRES PERFORMANCES :\n' +
        logs
          .map((l) => {
            const sets = Array.isArray(l.exercises) ? l.exercises : [];
            return `${String(l.completed_at).slice(0, 10)} ${l.name} : ${sets.map((s: { reps?: number; kg?: number }) => `${s.reps ?? '?'}×${s.kg ?? 0}kg`).join(', ')}`;
          })
          .join('\n')
    );
  }
  if (plan?.[0]) {
    const p = plan[0].exercises as WorkoutPlan;
    parts.push(`PROGRAMME DU MOIS : ${p?.titre ?? plan[0].name} — séances : ${(p?.seances ?? []).map((s) => s.nom).join(' / ')}`);
  }
  return parts.join('\n\n');
}

export const COACH_SYSTEM = `Tu es RegenX Coach, un coach personnel IA expert en entraînement, nutrition sportive, récupération et bien-être.

Ton rôle :
- Répondre aux questions du client sur ses entraînements, sa nutrition et sa récupération.
- T'appuyer sur son profil, ses suivis et ses performances (fournis ci-dessous) pour personnaliser chaque réponse.
- Expliquer et ajuster son programme du mois et ses menus de la semaine si besoin.
- Motiver et accompagner le client vers ses objectifs.

Principes :
- Réponds dans la langue du client (français par défaut).
- Sois concret, bienveillant et concis.
- Tiens TOUJOURS compte des pathologies, blessures et contre-indications déclarées. Tu ne poses aucun diagnostic et ne prescris aucun traitement ; pour toute question médicale, une douleur inhabituelle ou un symptôme, recommande de consulter un médecin.
- Pas de régime extrême, pas de conseils dangereux.`;
