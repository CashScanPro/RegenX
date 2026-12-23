'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { authErrorMessage } from '@/lib/auth-errors';

const COPY = {
  fr: {
    err: "Une erreur est survenue.",
    edit: "Modifier mon profil",
    first: "Prénom",
    firstPh: "Votre prénom",
    last: "Nom",
    lastPh: "Votre nom",
    saving: "Enregistrement…",
    save: "Enregistrer",
    done: "Profil mis à jour.",
  },
  en: {
    err: "Something went wrong.",
    edit: "Edit my profile",
    first: "First name",
    firstPh: "Your first name",
    last: "Last name",
    lastPh: "Your last name",
    saving: "Saving…",
    save: "Save",
    done: "Profile updated.",
  },
  it: {
    err: "Si è verificato un errore.",
    edit: "Modifica il mio profilo",
    first: "Nome",
    firstPh: "Il tuo nome",
    last: "Cognome",
    lastPh: "Il tuo cognome",
    saving: "Salvataggio…",
    save: "Salva",
    done: "Profilo aggiornato.",
  },
};

const GOLD = '#C8922A';
const SERIF = 'var(--font-playfair), Georgia, serif';

type ProfileFormProps = {
  initialFirstName: string;
  initialLastName: string;
};

export function ProfileForm({ initialFirstName, initialLastName }: ProfileFormProps) {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const router = useRouter();
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setErrorMsg('');

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      data: {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      },
    });

    if (error) {
      setStatus('error');
      setErrorMsg(authErrorMessage(error.message, lang));
      return;
    }

    setStatus('success');
    router.refresh();
    setTimeout(() => setStatus('idle'), 2500);
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.7rem 0.85rem',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '0.9rem',
    fontWeight: 300,
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: '0.45rem',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.75rem' }}>
      <div className="rx-eyebrow" style={{ color: 'rgba(255,255,255,0.3)', marginBottom: '1.5rem' }}>{c.edit}</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <label htmlFor="firstName" style={labelStyle}>{c.first}</label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder={c.firstPh}
            style={inputStyle}
          />
        </div>
        <div>
          <label htmlFor="lastName" style={labelStyle}>{c.last}</label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder={c.lastPh}
            style={inputStyle}
          />
        </div>
      </div>

      <button
        type="submit"
        className="rx-btn"
        disabled={status === 'saving'}
        style={{ cursor: status === 'saving' ? 'wait' : 'pointer', opacity: status === 'saving' ? 0.7 : 1 }}
      >
        {status === 'saving' ? c.saving : c.save}
      </button>

      {status === 'success' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', fontSize: '0.82rem', color: '#4ade80', fontWeight: 400 }}>
          <Check style={{ width: '15px', height: '15px' }} strokeWidth={2} />
          {c.done}
        </div>
      )}

      {status === 'error' && (
        <div style={{ marginTop: '1rem', fontSize: '0.82rem', color: '#f87171', fontWeight: 300 }}>
          {errorMsg}
        </div>
      )}
    </form>
  );
}
