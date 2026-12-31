'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Loader2 } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: { manage: 'Gérer l’abonnement', cancel: 'Résilier votre contrat', none: 'Aucun abonnement payant n’est lié à ce compte.', failed: 'La page n’a pas pu s’ouvrir. Réessayez dans un instant.', login: 'Connectez-vous pour continuer', plans: 'Voir les forfaits' },
  en: { manage: 'Manage subscription', cancel: 'Cancel your contract', none: 'No paid subscription is linked to this account.', failed: 'The page could not be opened. Please try again in a moment.', login: 'Log in to continue', plans: 'See the plans' },
  it: { manage: 'Gestisci l’abbonamento', cancel: 'Disdici il contratto', none: 'Nessun abbonamento a pagamento è collegato a questo account.', failed: 'Impossibile aprire la pagina. Riprova tra un istante.', login: 'Accedi per continuare', plans: 'Vedi i piani' },
};

/** Opens Stripe's secure page to change plan or cancel. `cancelOnly` keeps just the cancellation button. */
export function ManageSubscription({ cancelOnly = false }: { cancelOnly?: boolean }) {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [busy, setBusy] = useState<'manage' | 'cancel' | null>(null);
  const [problem, setProblem] = useState<'none' | 'failed' | 'login' | null>(null);

  async function open(action: 'manage' | 'cancel') {
    setBusy(action);
    setProblem(null);
    try {
      const res = await fetch('/api/stripe/billing-portal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) { window.location.href = data.url; return; }
      setProblem(res.status === 401 ? 'login' : res.status === 404 ? 'none' : 'failed');
    } catch {
      setProblem('failed');
    }
    setBusy(null);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {!cancelOnly && (
        <button type="button" onClick={() => open('manage')} disabled={busy !== null} className="rx-btn" style={{ width: '100%' }}>
          {c.manage} {busy === 'manage' ? <Loader2 className="animate-spin" style={{ width: '15px', height: '15px' }} /> : <ChevronRight style={{ width: '15px', height: '15px' }} />}
        </button>
      )}
      <button type="button" onClick={() => open('cancel')} disabled={busy !== null} className={cancelOnly ? 'rx-btn' : 'rx-btn-ghost'} style={{ width: '100%', justifyContent: 'center' }}>
        {c.cancel} {busy === 'cancel' && <Loader2 className="animate-spin" style={{ width: '15px', height: '15px' }} />}
      </button>
      {problem && (
        <p role="alert" style={{ fontSize: '0.82rem', lineHeight: 1.6, color: '#F2E8D2' }}>
          {problem === 'login' ? <Link href="/login" style={{ color: '#E8B84B', textDecoration: 'underline' }}>{c.login}</Link> : c[problem]}
          {problem === 'none' && <> <Link href="/pricing" style={{ color: '#E8B84B', textDecoration: 'underline' }}>{c.plans}</Link></>}
        </p>
      )}
    </div>
  );
}
