import type { Metadata } from 'next';
import Link from 'next/link';
import { getServerLang } from '@/lib/i18n-server';
import { ManageSubscription } from '@/components/ManageSubscription';

export const metadata: Metadata = {
  title: 'Résilier votre contrat',
  description: 'Résiliez votre abonnement RegenX en ligne, gratuitement et sans justification.',
};

const COPY = {
  fr: {
    title: 'Résilier votre contrat',
    intro: 'Vous pouvez arrêter votre abonnement RegenX à tout moment, gratuitement et sans donner de raison.',
    steps: ['Cliquez sur le bouton ci-dessous, une fois connecté à votre compte.', 'Vérifiez votre abonnement et la date de fin.', 'Confirmez : vous gardez votre accès jusqu’à cette date et vous n’êtes plus prélevé.'],
    noAccess: 'Vous n’arrivez pas à vous connecter ?', write: 'Écrivez-nous', withEmail: 'avec l’email de votre paiement : nous résilions pour vous.',
    withdrawal: 'Abonné depuis moins de 14 jours ? Vous pouvez aussi demander un remboursement avec le', withdrawalLink: 'droit de rétractation', back: 'Retour à l’accueil',
  },
  en: {
    title: 'Cancel your contract',
    intro: 'You can stop your RegenX subscription at any time, free of charge and without giving a reason.',
    steps: ['Click the button below once you are logged in to your account.', 'Check your subscription and its end date.', 'Confirm: you keep your access until that date and you are no longer charged.'],
    noAccess: 'Can’t log in?', write: 'Write to us', withEmail: 'with the email you paid with: we will cancel for you.',
    withdrawal: 'Subscribed less than 14 days ago? You can also ask for a refund under the', withdrawalLink: 'right of withdrawal', back: 'Back to home',
  },
  it: {
    title: 'Disdici il contratto',
    intro: 'Puoi interrompere il tuo abbonamento RegenX in qualsiasi momento, gratuitamente e senza fornire motivazioni.',
    steps: ['Clicca sul pulsante qui sotto dopo aver effettuato l’accesso al tuo account.', 'Controlla il tuo abbonamento e la data di fine.', 'Conferma: mantieni l’accesso fino a quella data e non ti verrà addebitato altro.'],
    noAccess: 'Non riesci ad accedere?', write: 'Scrivici', withEmail: 'con l’email usata per il pagamento: disdiciamo noi per te.',
    withdrawal: 'Sei abbonato da meno di 14 giorni? Puoi anche chiedere un rimborso con il', withdrawalLink: 'diritto di recesso', back: 'Torna alla home',
  },
};

export default async function CancelPage() {
  const c = COPY[await getServerLang()];
  const link = { color: '#E8B84B', textDecoration: 'underline' } as const;
  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', color: '#fff', padding: '6rem 1.25rem 4rem' }}>
      <div style={{ maxWidth: '560px', margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-playfair), Georgia, serif', fontSize: 'clamp(1.9rem, 6vw, 2.6rem)', fontWeight: 600, color: '#F7EFDD', marginBottom: '1rem' }}>{c.title}</h1>
        <p style={{ lineHeight: 1.7, color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem' }}>{c.intro}</p>
        <ol style={{ listStyle: 'decimal', paddingLeft: '1.25rem', lineHeight: 1.8, color: 'rgba(255,255,255,0.8)', marginBottom: '2rem' }}>
          {c.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <ManageSubscription cancelOnly />
        <p style={{ marginTop: '2rem', fontSize: '0.9rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.7)' }}>
          {c.noAccess} <Link href="/contact" style={link}>{c.write}</Link> {c.withEmail}
        </p>
        <p style={{ marginTop: '0.75rem', fontSize: '0.9rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.7)' }}>
          {c.withdrawal} <Link href="/retractation" style={link}>{c.withdrawalLink}</Link>.
        </p>
        <p style={{ marginTop: '2rem' }}><Link href="/" style={link}>{c.back}</Link></p>
      </div>
    </main>
  );
}
