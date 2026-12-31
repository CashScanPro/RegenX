'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dumbbell, Play, CheckCircle, RefreshCw, Sparkles, Plus, Minus, Save, History } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const GOLD = '#C8922A';
const GOLD_LIGHT = '#E8B84B';

type Exercise = { nom: string; series: string; repos: string; note?: string };
type Session = { jour: string; nom: string; exercices: Exercise[] };
type Plan = { titre: string; conseils?: string; progression?: string; seances: Session[] };
type SetLog = { reps: number; kg: number };
type Log = { id: string; name: string; exercises: SetLog[]; completed_at: string };

const COPY = {
  fr: {
    loading: 'Chargement de ton programme…',
    generating: 'Création de ton programme personnalisé du mois par l’IA… (environ 30 secondes)',
    aiBadge: 'Programme IA du mois',
    progression: 'Progression du mois',
    advice: 'Conseils du coach',
    regenerate: 'Nouveau programme',
    confirmRegen: 'Générer un nouveau programme pour ce mois ? L’actuel sera remplacé.',
    exercises: 'exercices',
    exercise: 'Exercice',
    setsReps: 'Séries×Reps',
    rest: 'Repos',
    note: 'Note coach',
    log: 'Noter',
    set: 'Série',
    reps: 'Reps',
    kg: 'Charge (kg)',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    saved: 'Séance enregistrée ✓',
    last: 'Dernière fois',
    history: 'Historique',
    noHistory: 'Pas encore de performance notée.',
    errSave: 'Erreur lors de l’enregistrement',
    errGen: 'La génération du programme a échoué. Programme standard affiché.',
    errBasic: 'Avec le forfait Basique, le programme peut être refait une fois par mois. Passe au Pro pour le refaire jusqu’à 3 fois par jour.',
    errLimit: 'Limite de 3 générations par jour atteinte. Réessaie demain.',
    notConfigured: 'Programme IA bientôt disponible. Programme standard affiché.',
    subscription: 'Programme IA personnalisé réservé aux abonnés. Programme standard affiché.',
    locale: 'fr-FR',
  },
  en: {
    loading: 'Loading your program…',
    generating: 'The AI is building your personalized program for this month… (about 30 seconds)',
    aiBadge: 'AI program of the month',
    progression: 'This month’s progression',
    advice: 'Coach’s advice',
    regenerate: 'New program',
    confirmRegen: 'Generate a new program for this month? The current one will be replaced.',
    exercises: 'exercises',
    exercise: 'Exercise',
    setsReps: 'Sets×Reps',
    rest: 'Rest',
    note: 'Coach note',
    log: 'Log',
    set: 'Set',
    reps: 'Reps',
    kg: 'Load (kg)',
    save: 'Save',
    saving: 'Saving…',
    saved: 'Workout saved ✓',
    last: 'Last time',
    history: 'History',
    noHistory: 'No performance logged yet.',
    errSave: 'Error while saving',
    errGen: 'Program generation failed. Standard program shown.',
    errBasic: 'On the Basic plan, the program can be redone once a month. Go Pro to redo it up to 3 times a day.',
    errLimit: 'Limit of 3 generations per day reached. Try again tomorrow.',
    notConfigured: 'AI program coming soon. Standard program shown.',
    subscription: 'Personalized AI program for subscribers only. Standard program shown.',
    locale: 'en-GB',
  },
  it: {
    loading: 'Caricamento del tuo programma…',
    generating: 'L’IA sta creando il tuo programma personalizzato del mese… (circa 30 secondi)',
    aiBadge: 'Programma IA del mese',
    progression: 'Progressione del mese',
    advice: 'Consigli del coach',
    regenerate: 'Nuovo programma',
    confirmRegen: 'Generare un nuovo programma per questo mese? Quello attuale verrà sostituito.',
    exercises: 'esercizi',
    exercise: 'Esercizio',
    setsReps: 'Serie×Rip.',
    rest: 'Recupero',
    note: 'Nota del coach',
    log: 'Annota',
    set: 'Serie',
    reps: 'Rip.',
    kg: 'Carico (kg)',
    save: 'Salva',
    saving: 'Salvataggio…',
    saved: 'Allenamento salvato ✓',
    last: 'Ultima volta',
    history: 'Storico',
    noHistory: 'Nessuna prestazione annotata.',
    errSave: 'Errore durante il salvataggio',
    errGen: 'La generazione del programma non è riuscita. Viene mostrato il programma standard.',
    errBasic: 'Con il piano Base puoi rifare il programma una volta al mese. Passa a Pro per rifarlo fino a 3 volte al giorno.',
    errLimit: 'Limite di 3 generazioni al giorno raggiunto. Riprova domani.',
    notConfigured: 'Programma IA presto disponibile. Viene mostrato il programma standard.',
    subscription: 'Programma IA personalizzato riservato agli abbonati. Viene mostrato il programma standard.',
    locale: 'it-IT',
  },
};

function defaultSets(series: string): number {
  const n = parseInt(String(series).split(/[×x]/)[0], 10);
  return Number.isFinite(n) && n > 0 && n <= 10 ? n : 3;
}
function defaultReps(series: string): string {
  const m = String(series).split(/[×x]/)[1];
  const n = parseInt(m ?? '', 10);
  return Number.isFinite(n) ? String(n) : '';
}
function formatSets(sets: SetLog[]) {
  return sets.map((s) => `${s.reps}×${s.kg}kg`).join(' · ');
}

function ExerciseLogger({
  ex,
  logs,
  onSaved,
  c,
}: {
  ex: Exercise;
  logs: Log[];
  onSaved: (log: Log) => void;
  c: (typeof COPY)['fr'];
}) {
  const last = logs[0];
  const [rows, setRows] = useState<{ reps: string; kg: string }[]>(() => {
    const n = last?.exercises?.length || defaultSets(ex.series);
    return Array.from({ length: n }, (_, i) => ({
      reps: last?.exercises?.[i] ? String(last.exercises[i].reps) : defaultReps(ex.series),
      kg: last?.exercises?.[i] ? String(last.exercises[i].kg) : '',
    }));
  });
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showHistory, setShowHistory] = useState(false);

  async function save() {
    setStatus('saving');
    try {
      const sets = rows
        .map((r) => ({ reps: Number(r.reps), kg: Number(r.kg || 0) }))
        .filter((r) => r.reps > 0);
      const res = await fetch('/api/workout-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exercise: ex.nom, sets }),
      });
      if (!res.ok) throw new Error();
      const j = await res.json();
      onSaved(j.log);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  const inputStyle = { width: '64px', background: '#161616', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '0.4rem 0.5rem', fontSize: '0.85rem' };

  return (
    <div style={{ padding: '0.9rem 1.5rem 1.1rem', background: 'rgba(200,146,42,0.04)', borderTop: '1px solid rgba(200,146,42,0.12)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto auto auto', gap: '0.5rem 0.75rem', alignItems: 'center', justifyContent: 'start' }}>
        <span style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)' }}>{c.set}</span>
        <span style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)' }}>{c.reps}</span>
        <span style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)' }}>{c.kg}</span>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'contents' }}>
            <span style={{ fontSize: '0.8rem', color: GOLD, fontWeight: 700 }}>{i + 1}</span>
            <input type="number" inputMode="numeric" min={0} value={r.reps} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, reps: e.target.value } : x)))} style={inputStyle} />
            <input type="number" inputMode="decimal" min={0} step={0.5} value={r.kg} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, kg: e.target.value } : x)))} style={inputStyle} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.8rem', alignItems: 'center' }}>
        <button type="button" onClick={() => setRows([...rows, { ...(rows[rows.length - 1] ?? { reps: '', kg: '' }) }])} className="rx-btn-ghost" style={{ padding: '0.35rem 0.6rem' }} aria-label="+">
          <Plus style={{ width: '14px', height: '14px' }} />
        </button>
        <button type="button" disabled={rows.length <= 1} onClick={() => setRows(rows.slice(0, -1))} className="rx-btn-ghost" style={{ padding: '0.35rem 0.6rem' }} aria-label="-">
          <Minus style={{ width: '14px', height: '14px' }} />
        </button>
        <button type="button" onClick={save} disabled={status === 'saving'} className="rx-btn-gold" style={{ padding: '0.45rem 0.9rem' }}>
          <Save style={{ width: '14px', height: '14px' }} /> {status === 'saving' ? c.saving : c.save}
        </button>
        <button type="button" onClick={() => setShowHistory(!showHistory)} className="rx-btn-ghost" style={{ padding: '0.45rem 0.9rem' }}>
          <History style={{ width: '14px', height: '14px' }} /> {c.history}
        </button>
        {status === 'saved' && <span style={{ fontSize: '0.78rem', color: '#4ade80' }}>{c.saved}</span>}
        {status === 'error' && <span style={{ fontSize: '0.78rem', color: '#f87171' }}>{c.errSave}</span>}
      </div>
      {showHistory && (
        <div style={{ marginTop: '0.8rem', fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          {logs.length === 0 && <span>{c.noHistory}</span>}
          {logs.slice(0, 10).map((l) => (
            <span key={l.id}>
              <strong style={{ color: GOLD_LIGHT }}>{new Date(l.completed_at).toLocaleDateString(c.locale, { day: 'numeric', month: 'short' })}</strong> — {formatSets(l.exercises)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AiWorkoutPlan({ fallbackPlan, planKey }: { fallbackPlan: Plan; planKey: string }) {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [plan, setPlan] = useState<Plan | null>(null);
  const [state, setState] = useState<'loading' | 'generating' | 'ready' | 'fallback'>('loading');
  const [notice, setNotice] = useState<string | null>(null);
  const [canGenerate, setCanGenerate] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const generate = useCallback(async (regenerate = false) => {
    setState('generating');
    setNotice(null);
    try {
      const res = await fetch('/api/plans/workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regenerate }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.plan) {
        setPlan(j.plan);
        setState('ready');
        return;
      }
      setNotice(j.code === 'BASIC_LIMIT' ? c.errBasic : j.code === 'LIMIT' ? c.errLimit : j.code === 'SUBSCRIPTION_REQUIRED' ? c.subscription : j.code === 'NOT_CONFIGURED' ? c.notConfigured : c.errGen);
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
        const [pRes, lRes] = await Promise.all([fetch('/api/plans/workout'), fetch('/api/workout-logs')]);
        const p = await pRes.json().catch(() => ({}));
        const l = await lRes.json().catch(() => ({}));
        if (cancelled) return;
        setLogs(Array.isArray(l.logs) ? l.logs : []);
        setCanGenerate(Boolean(p.canGenerate));
        if (p.plan) {
          setPlan(p.plan);
          setState('ready');
        } else if (p.canGenerate) {
          generate(false);
        } else {
          setNotice(p.reason === 'subscription' ? c.subscription : p.reason === 'not_configured' ? c.notConfigured : null);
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
  }, [lang, planKey]);

  const logsByExercise = useMemo(() => {
    const m: Record<string, Log[]> = {};
    for (const l of logs) (m[l.name.toLowerCase()] ||= []).push(l);
    return m;
  }, [logs]);

  const noticeBox = notice ? (
    <div style={{ marginBottom: '1.25rem', padding: '0.8rem 1.2rem', borderRadius: '12px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>{notice}</div>
  ) : null;

  if (state === 'loading' || state === 'generating') {
    return (
      <div style={{ padding: '3rem 1.5rem', textAlign: 'center', backgroundColor: '#111111', border: '1px solid rgba(200,146,42,0.2)', borderRadius: '14px', color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
        <Sparkles className="animate-pulse" style={{ width: '26px', height: '26px', color: GOLD, margin: '0 auto 1rem' }} />
        {state === 'loading' ? c.loading : c.generating}
      </div>
    );
  }

  const shown: Plan = state === 'ready' && plan ? plan : fallbackPlan;
  const isAi = state === 'ready' && !!plan;

  return (
    <div>
      {noticeBox}
      {isAi && (
      <div style={{ background: 'linear-gradient(135deg, rgba(200,146,42,0.10) 0%, rgba(200,146,42,0.02) 100%)', border: '1px solid rgba(200,146,42,0.25)', borderRadius: '14px', padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: GOLD }}>
              <Sparkles style={{ width: '13px', height: '13px' }} /> {c.aiBadge}
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.3rem' }}>{shown.titre}</div>
          </div>
          {canGenerate && (
            <button type="button" className="rx-btn-ghost" onClick={() => { if (confirm(c.confirmRegen)) generate(true); }}>
              <RefreshCw style={{ width: '14px', height: '14px' }} /> {c.regenerate}
            </button>
          )}
        </div>
        {shown.progression && (
          <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.8rem' }}>
            <strong style={{ color: GOLD_LIGHT }}>{c.progression} :</strong> {shown.progression}
          </p>
        )}
        {shown.conseils && (
          <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.4rem' }}>
            <strong style={{ color: GOLD_LIGHT }}>{c.advice} :</strong> {shown.conseils}
          </p>
        )}
      </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {shown.seances.map((seance, idx) => (
          <div key={idx} style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg, rgba(200,146,42,0.06) 0%, transparent 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, ' + GOLD + ', ' + GOLD_LIGHT + ')', borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Dumbbell style={{ width: '15px', height: '15px', color: '#0a0a0a' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(200,146,42,0.7)', marginBottom: '2px' }}>{seance.jour}</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>{seance.nom}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Play style={{ width: '14px', height: '14px', color: GOLD }} />
                <span style={{ fontSize: '0.75rem', color: GOLD, fontWeight: 600 }}>{seance.exercices.length} {c.exercises}</span>
              </div>
            </div>
            <div>
              {seance.exercices.map((ex, exIdx) => {
                const key = `${idx}-${exIdx}`;
                const exLogs = logsByExercise[ex.nom.toLowerCase()] ?? [];
                return (
                  <div key={exIdx} style={{ borderBottom: exIdx < seance.exercices.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.8rem 1.5rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: '1 1 220px', minWidth: 0 }}>
                        <CheckCircle style={{ width: '14px', height: '14px', color: exLogs.length ? '#4ade80' : 'rgba(200,146,42,0.4)', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{ex.nom}</div>
                          {ex.note && <div style={{ fontSize: '0.72rem', color: 'rgba(200,146,42,0.7)', fontStyle: 'italic' }}>{ex.note}</div>}
                          {exLogs[0] && (
                            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.55)', marginTop: '2px' }}>
                              {c.last} : {formatSets(exLogs[0].exercises)}
                            </div>
                          )}
                        </div>
                      </div>
                      <span title={c.setsReps} style={{ fontSize: '0.85rem', fontWeight: 700, color: GOLD, fontFamily: 'monospace' }}>{ex.series}</span>
                      <span title={c.rest} style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', fontFamily: 'monospace', minWidth: '44px', textAlign: 'center' }}>{ex.repos}</span>
                      <button type="button" className={open === key ? 'rx-btn-gold' : 'rx-btn-ghost'} style={{ padding: '0.35rem 0.8rem' }} onClick={() => setOpen(open === key ? null : key)}>
                        {c.log}
                      </button>
                    </div>
                    {open === key && (
                      <ExerciseLogger
                        ex={ex}
                        logs={exLogs}
                        c={c}
                        onSaved={(log) => setLogs((prev) => [log, ...prev])}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
