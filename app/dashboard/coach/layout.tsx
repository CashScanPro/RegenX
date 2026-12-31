import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Brain } from 'lucide-react';
import { getUser } from '@/lib/supabase/server';
import { getMemberPlan } from '@/lib/access';
import { getServerLang } from '@/lib/i18n-server';

const COPY = {
  fr: { title: 'Le coach IA est inclus dans le forfait Pro', desc: 'Posez vos questions à tout moment : il connaît votre profil, votre programme et vos dernières performances.', cta: 'Passer au Pro', back: 'Retour à mon espace' },
  en: { title: 'The AI Coach is included in the Pro plan', desc: 'Ask your questions at any time: it knows your profile, your program and your latest results.', cta: 'Go Pro', back: 'Back to my space' },
  it: { title: 'Il Coach IA è incluso nel piano Pro', desc: 'Fai le tue domande in qualsiasi momento: conosce il tuo profilo, il tuo programma e i tuoi ultimi risultati.', cta: 'Passa a Pro', back: 'Torna alla mia area' },
};

/** The AI coach is for Pro members; Basique members see what it offers. */
export default async function CoachLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect('/login');
  if ((await getMemberPlan(user)) === 'pro') return <>{children}</>;
  const c = COPY[await getServerLang()];
  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backgroundColor: '#0a0a0a', color: '#fff' }}>
      <div className="rx-card" style={{ maxWidth: '520px', width: '100%', textAlign: 'center', borderColor: 'rgba(200,146,42,0.4)' }}>
        <Brain style={{ width: '34px', height: '34px', color: '#E8B84B', margin: '0 auto 1.25rem' }} strokeWidth={1.5} />
        <h1 style={{ fontFamily: 'var(--font-playfair), Georgia, serif', fontSize: '1.6rem', fontWeight: 600, color: '#F7EFDD', marginBottom: '0.9rem' }}>{c.title}</h1>
        <p style={{ fontSize: '0.92rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.75)', marginBottom: '1.75rem' }}>{c.desc}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
          <Link href="/pricing" className="rx-btn" style={{ textDecoration: 'none' }}>{c.cta}</Link>
          <Link href="/dashboard" className="rx-btn-ghost" style={{ textDecoration: 'none' }}>{c.back}</Link>
        </div>
      </div>
    </main>
  );
}
