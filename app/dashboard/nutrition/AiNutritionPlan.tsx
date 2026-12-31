'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Flame, Fish, Leaf, Droplets, Clock, Sparkles, RefreshCw } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const GOLD = '#C8922A';
const GOLD_LIGHT = '#E8B84B';

type Meal = { moment: string; nom: string; ingredients: string[]; kcal: number; proteines: number };
type Day = { jour: string; repas: Meal[] };
type Plan = { calories: number; proteines: number; glucides: number; lipides: number; conseils?: string; jours: Day[] };

const COPY = {
  fr: {
    loading: 'Chargement de ton menu…',
    generating: 'Création de ton menu personnalisé de la semaine par l’IA… (environ 30 secondes)',
    aiBadge: 'Menu IA de la semaine',
    advice: 'Conseils du coach',
    regenerate: 'Nouveau menu',
    confirmRegen: 'Générer un nouveau menu pour cette semaine ? L’actuel sera remplacé.',
    calories: 'Calories',
    protein: 'Protéines',
    carbs: 'Glucides',
    fat: 'Lipides',
    perDay: 'objectif / jour',
    ingredients: 'Ingrédients',
    errGen: 'La génération du menu a échoué. Menu standard affiché.',
    proOnly: 'Menu standard affiché. Avec le forfait Pro, l’IA crée chaque semaine un menu adapté à ton profil, à tes objectifs et à ton alimentation.',
    goPro: 'Passer au Pro',
    errLimit: 'Limite de 3 générations par jour atteinte. Réessaie demain.',
    notConfigured: 'Menu IA bientôt disponible. Menu standard affiché.',
    subscription: 'Menu IA personnalisé réservé aux abonnés. Menu standard affiché.',
    disclaimer: 'Ces menus sont indicatifs et ne remplacent pas l’avis d’un médecin ou d’un diététicien, en particulier en cas de pathologie.',
  },
  en: {
    loading: 'Loading your meal plan…',
    generating: 'The AI is building your personalized meal plan for this week… (about 30 seconds)',
    aiBadge: 'AI meal plan of the week',
    advice: 'Coach’s advice',
    regenerate: 'New meal plan',
    confirmRegen: 'Generate a new meal plan for this week? The current one will be replaced.',
    calories: 'Calories',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    perDay: 'daily target',
    ingredients: 'Ingredients',
    errGen: 'Meal plan generation failed. Standard plan shown.',
    proOnly: 'Standard menu shown. With the Pro plan, the AI creates a menu every week tailored to your profile, goals and diet.',
    goPro: 'Go Pro',
    errLimit: 'Limit of 3 generations per day reached. Try again tomorrow.',
    notConfigured: 'AI meal plan coming soon. Standard plan shown.',
    subscription: 'Personalized AI meal plan for subscribers only. Standard plan shown.',
    disclaimer: 'These meal plans are for guidance only and do not replace the advice of a doctor or dietitian, especially if you have a medical condition.',
  },
  it: {
    loading: 'Caricamento del tuo menu…',
    generating: 'L’IA sta creando il tuo menu personalizzato della settimana… (circa 30 secondi)',
    aiBadge: 'Menu IA della settimana',
    advice: 'Consigli del coach',
    regenerate: 'Nuovo menu',
    confirmRegen: 'Generare un nuovo menu per questa settimana? Quello attuale verrà sostituito.',
    calories: 'Calorie',
    protein: 'Proteine',
    carbs: 'Carboidrati',
    fat: 'Grassi',
    perDay: 'obiettivo giornaliero',
    ingredients: 'Ingredienti',
    errGen: 'La generazione del menu non è riuscita. Viene mostrato il piano standard.',
    proOnly: 'Viene mostrato il menu standard. Con il piano Pro, l’IA crea ogni settimana un menu su misura per il tuo profilo, i tuoi obiettivi e la tua alimentazione.',
    goPro: 'Passa a Pro',
    errLimit: 'Limite di 3 generazioni al giorno raggiunto. Riprova domani.',
    notConfigured: 'Menu IA presto disponibile. Viene mostrato il piano standard.',
    subscription: 'Menu IA personalizzato riservato agli abbonati. Viene mostrato il piano standard.',
    disclaimer: 'Questi menu sono puramente indicativi e non sostituiscono il parere di un medico o di un dietista, soprattutto in caso di patologia.',
  },
};

export default function AiNutritionPlan({ children }: { children: ReactNode }) {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [plan, setPlan] = useState<Plan | null>(null);
  const [state, setState] = useState<'loading' | 'generating' | 'ready' | 'fallback'>('loading');
  const [notice, setNotice] = useState<string | null>(null);
  const [canGenerate, setCanGenerate] = useState(false);
  const [day, setDay] = useState(0);

  const generate = useCallback(async (regenerate = false) => {
    setState('generating');
    setNotice(null);
    try {
      const res = await fetch('/api/plans/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regenerate }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.plan) {
        setPlan(j.plan);
        setDay(0);
        setState('ready');
        return;
      }
      setNotice(j.code === 'PRO_REQUIRED' ? c.proOnly : j.code === 'LIMIT' ? c.errLimit : j.code === 'SUBSCRIPTION_REQUIRED' ? c.subscription : j.code === 'NOT_CONFIGURED' ? c.notConfigured : c.errGen);
    } catch {
      setNotice(c.errGen);
    }
    setState(plan ? 'ready' : 'fallback');
  }, [c, plan]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setState('loading');
      try {
        const res = await fetch('/api/plans/nutrition');
        const p = await res.json().catch(() => ({}));
        if (cancelled) return;
        setCanGenerate(Boolean(p.canGenerate));
        if (p.plan) {
          setPlan(p.plan);
          const today = (new Date().getDay() + 6) % 7; // Monday = 0
          setDay(Math.min(today, (p.plan.jours?.length ?? 1) - 1));
          setState('ready');
        } else if (p.canGenerate) {
          generate(false);
        } else {
          setNotice(p.reason === 'pro' ? c.proOnly : p.reason === 'subscription' ? c.subscription : p.reason === 'not_configured' ? c.notConfigured : null);
          setState('fallback');
        }
      } catch {
        if (!cancelled) setState('fallback');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const noticeBox = notice ? (
    <div style={{ marginBottom: '1.25rem', padding: '0.8rem 1.2rem', borderRadius: '12px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>{notice}{notice === c.proOnly && <> <Link href="/pricing" style={{ color: GOLD_LIGHT, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.goPro} →</Link></>}</div>
  ) : null;

  if (state === 'loading' || state === 'generating') {
    return (
      <div style={{ padding: '3rem 1.5rem', textAlign: 'center', backgroundColor: '#111111', border: '1px solid rgba(200,146,42,0.2)', borderRadius: '14px', color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
        <Sparkles className="animate-pulse" style={{ width: '26px', height: '26px', color: GOLD, margin: '0 auto 1rem' }} />
        {state === 'loading' ? c.loading : c.generating}
      </div>
    );
  }

  if (state === 'fallback' || !plan) {
    return (
      <>
        {noticeBox}
        {children}
      </>
    );
  }

  const current = plan.jours[day] ?? plan.jours[0];
  const dayKcal = current?.repas.reduce((s, m) => s + (Number(m.kcal) || 0), 0) ?? 0;
  const dayProt = current?.repas.reduce((s, m) => s + (Number(m.proteines) || 0), 0) ?? 0;

  return (
    <div>
      {noticeBox}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: c.calories, value: plan.calories + ' kcal', icon: Flame, color: GOLD },
          { label: c.protein, value: plan.proteines + 'g', icon: Fish, color: GOLD_LIGHT },
          { label: c.carbs, value: plan.glucides + 'g', icon: Leaf, color: '#6BCB77' },
          { label: c.fat, value: plan.lipides + 'g', icon: Droplets, color: '#4DA8FF' },
        ].map((m, i) => (
          <div key={i} style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <m.icon style={{ width: '14px', height: '14px', color: m.color }} />
              <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.68)' }}>{m.label}</span>
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: m.color }}>{m.value}</div>
            <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{c.perDay}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'linear-gradient(135deg, rgba(200,146,42,0.10) 0%, rgba(200,146,42,0.02) 100%)', border: '1px solid rgba(200,146,42,0.25)', borderRadius: '14px', padding: '1rem 1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: GOLD }}>
            <Sparkles style={{ width: '13px', height: '13px' }} /> {c.aiBadge}
          </div>
          {canGenerate && (
            <button type="button" className="rx-btn-ghost" onClick={() => { if (confirm(c.confirmRegen)) generate(true); }}>
              <RefreshCw style={{ width: '14px', height: '14px' }} /> {c.regenerate}
            </button>
          )}
        </div>
        {plan.conseils && (
          <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.6rem' }}>
            <strong style={{ color: GOLD_LIGHT }}>{c.advice} :</strong> {plan.conseils}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {plan.jours.map((d, i) => (
          <button key={i} type="button" onClick={() => setDay(i)} className={i === day ? 'rx-btn-gold' : 'rx-btn-ghost'} style={{ padding: '0.4rem 0.9rem' }}>
            {d.jour}
          </button>
        ))}
      </div>

      {current && (
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: GOLD, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(200,146,42,0.15)' }}>
            {current.jour} — {dayKcal} kcal · {dayProt} g {c.protein.toLowerCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {current.repas.map((r, i) => (
              <div key={i} style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <Clock style={{ width: '12px', height: '12px', color: 'rgba(200,146,42,0.5)' }} />
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)' }}>{r.moment}</span>
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700 }}>{r.nom}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1rem', fontWeight: 900, color: GOLD }}>{r.kcal}</div>
                      <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.62)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>kcal</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1rem', fontWeight: 900, color: GOLD_LIGHT }}>{r.proteines}g</div>
                      <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.62)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>prot.</div>
                    </div>
                  </div>
                </div>
                {Array.isArray(r.ingredients) && r.ingredients.length > 0 && (
                  <div style={{ padding: '0 1.5rem 1rem' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginBottom: '0.5rem' }}>{c.ingredients}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {r.ingredients.map((ing, k) => (
                        <span key={k} style={{ fontSize: '0.72rem', padding: '3px 8px', backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '2px', color: 'rgba(255,255,255,0.78)' }}>{ing}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', marginTop: '1.5rem' }}>{c.disclaimer}</p>
    </div>
  );
}
