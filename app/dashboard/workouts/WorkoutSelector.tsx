'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Dumbbell, TreePine, Home, Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const GOLD = '#C8922A';

type PlanType = 'salle' | 'exterieur' | 'maison';
type Level = 'debutant' | 'intermediaire' | 'avance';

const COPY = {
  fr: {
    typeLabel: "Type d'entraînement",
    levelLabel: 'Niveau',
    salle: 'Salle de muscu',
    salleDesc: 'Programmes avec machines et charges libres',
    street: 'Street Workout',
    streetDesc: 'Programmes au poids du corps / calisthenics',
    home: 'Maison',
    homeDesc: 'Programmes à domicile avec peu ou pas de matériel',
    debutant: 'Débutant',
    intermediaire: 'Intermédiaire',
    avance: 'Avancé',
    errSave: "Erreur lors de l'enregistrement",
    errUnknown: 'Erreur inconnue',
  },
  en: {
    typeLabel: 'Training type',
    levelLabel: 'Level',
    salle: 'Gym workout',
    salleDesc: 'Programs with machines and free weights',
    street: 'Street Workout',
    streetDesc: 'Bodyweight / calisthenics programs',
    home: 'Home',
    homeDesc: 'At-home programs with little or no equipment',
    debutant: 'Beginner',
    intermediaire: 'Intermediate',
    avance: 'Advanced',
    errSave: 'Error while saving',
    errUnknown: 'Unknown error',
  },
  it: {
    typeLabel: 'Tipo di allenamento',
    levelLabel: 'Livello',
    salle: 'Sala pesi',
    salleDesc: 'Programmi con macchine e pesi liberi',
    street: 'Street Workout',
    streetDesc: 'Programmi a corpo libero / calisthenics',
    home: 'Casa',
    homeDesc: 'Programmi a casa con poca o nessuna attrezzatura',
    debutant: 'Principiante',
    intermediaire: 'Intermedio',
    avance: 'Avanzato',
    errSave: 'Errore durante il salvataggio',
    errUnknown: 'Errore sconosciuto',
  },
};

export default function WorkoutSelector({ initialPlanType, initialLevel }: { initialPlanType: PlanType; initialLevel: Level }) {
  const router = useRouter();
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [planType, setPlanType] = useState<PlanType>(initialPlanType);
  const [level, setLevel] = useState<Level>(initialLevel);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  const MODES: { value: PlanType; label: string; desc: string }[] = [
    { value: 'salle', label: c.salle, desc: c.salleDesc },
    { value: 'exterieur', label: c.street, desc: c.streetDesc },
    { value: 'maison', label: c.home, desc: c.homeDesc },
  ];

  const LEVELS: { value: Level; label: string }[] = [
    { value: 'debutant', label: c.debutant },
    { value: 'intermediaire', label: c.intermediaire },
    { value: 'avance', label: c.avance },
  ];

  async function save(nextPlan: PlanType, nextLevel: Level) {
    setError('');
    try {
      const res = await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType: nextPlan, level: nextLevel }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error((lang === 'fr' && j.error) || c.errSave);
      }
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : c.errUnknown);
    }
  }

  function chooseMode(value: PlanType) {
    setPlanType(value);
    save(value, level);
  }

  function chooseLevel(value: Level) {
    setLevel(value);
    save(planType, value);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
      <div>
        <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'rgba(255,255,255,0.78)', marginBottom: '0.6rem' }}>{c.typeLabel}</p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {MODES.map((m) => {
            const active = planType === m.value;
            const Icon = m.value === 'salle' ? Dumbbell : m.value === 'maison' ? Home : TreePine;
            return (
              <button key={m.value} onClick={() => chooseMode(m.value)} disabled={isPending} style={{ flex: '1 1 220px', textAlign: 'left', cursor: 'pointer', padding: '1rem', borderRadius: '12px', border: active ? '2px solid ' + GOLD : '1px solid rgba(255,255,255,0.12)', background: active ? 'rgba(200,146,42,0.12)' : 'rgba(17,17,17,0.85)', backdropFilter: 'blur(8px)', color: '#fff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                  <Icon style={{ width: '18px', height: '18px', color: active ? GOLD : 'rgba(255,255,255,0.80)' }} />
                  <span style={{ fontWeight: 700 }}>{m.label}</span>
                  {active && <Check style={{ width: '16px', height: '16px', color: GOLD, marginLeft: 'auto' }} />}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.78)' }}>{m.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'rgba(255,255,255,0.78)', marginBottom: '0.6rem' }}>{c.levelLabel}</p>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {LEVELS.map((l) => {
            const active = level === l.value;
            return (
              <button key={l.value} onClick={() => chooseLevel(l.value)} disabled={isPending} style={{ cursor: 'pointer', padding: '0.6rem 1.2rem', borderRadius: '999px', border: active ? '2px solid ' + GOLD : '1px solid rgba(255,255,255,0.12)', background: active ? 'rgba(200,146,42,0.15)' : 'rgba(17,17,17,0.85)', backdropFilter: 'blur(8px)', color: active ? GOLD : 'rgba(255,255,255,0.85)', fontWeight: active ? 700 : 500 }}>
                {l.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p style={{ color: '#ef4444', fontSize: '0.8rem' }}>{error}</p>}
    </div>
  );
}
