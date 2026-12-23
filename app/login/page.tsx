'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, ArrowRight, Crown, Dumbbell, LineChart, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { authErrorMessage } from '@/lib/auth-errors';

const COPY = {
  fr: {
    eyebrow: 'Espace membre',
    title: 'Connexion',
    password: 'Mot de passe',
    forgot: 'Oublié ?',
    hidePw: 'Masquer le mot de passe',
    showPw: 'Afficher le mot de passe',
    loading: 'Connexion…',
    submit: 'Se connecter',
    notMember: 'Pas encore membre ?',
    createAccount: 'Créer un compte',
    f1a: 'Coaching IA', f1b: '100% personnalisé',
    f2a: 'Programmes', f2b: 'sur-mesure',
    f3a: 'Suivi & analyses', f3b: 'en temps réel',
    f4a: 'Sécurisé &', f4b: 'confidentiel',
    emailPh: 'votre@email.com',
  },
  en: {
    eyebrow: 'Member area',
    title: 'Log in',
    password: 'Password',
    forgot: 'Forgot?',
    hidePw: 'Hide password',
    showPw: 'Show password',
    loading: 'Logging in…',
    submit: 'Log in',
    notMember: 'Not a member yet?',
    createAccount: 'Create an account',
    f1a: 'AI coaching', f1b: '100% personalized',
    f2a: 'Custom', f2b: 'programs',
    f3a: 'Real-time tracking', f3b: '& analytics',
    f4a: 'Secure &', f4b: 'confidential',
    emailPh: 'your@email.com',
  },
  it: {
    eyebrow: 'Area membri',
    title: 'Accedi',
    password: 'Password',
    forgot: 'Dimenticata?',
    hidePw: 'Nascondi la password',
    showPw: 'Mostra la password',
    loading: 'Accesso in corso…',
    submit: 'Accedi',
    notMember: 'Non sei ancora membro?',
    createAccount: 'Crea un account',
    f1a: 'Coaching IA', f1b: '100% personalizzato',
    f2a: 'Programmi', f2b: 'su misura',
    f3a: 'Monitoraggio', f3b: 'e analisi in tempo reale',
    f4a: 'Sicuro e', f4b: 'riservato',
    emailPh: 'tua@email.com',
  },
};

export default function LoginPage() {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(authErrorMessage(error.message, lang)); setLoading(false); }
    else { router.push('/dashboard'); router.refresh(); }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
          justifyContent: 'center',
        padding: '2rem',
        backgroundImage: "linear-gradient(rgba(8,8,10,0.45), rgba(8,8,10,0.55)), url('/Regenx-lieu.webp')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(15,15,17,0.78)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid var(--border)',
          borderRadius: '10px',
          padding: '2.6rem 2.4rem',
          boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
        }}
      >
        <p className="rx-eyebrow" style={{ marginBottom: '0.6rem' }}>{c.eyebrow}</p>
        <h1 className="font-display" style={{ fontSize: '2.4rem', color: 'var(--txt)', marginBottom: '1.8rem' }}>
          {c.title}
        </h1>

        {error && (
          <div style={{ background: 'rgba(220,60,60,0.12)', border: '1px solid rgba(220,60,60,0.4)', color: '#f3b4b4', padding: '0.7rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.2rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label className="rx-eyebrow" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.65rem' }}>Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={c.emailPh}
            className="rx-input"
            style={{ width: '100%', marginBottom: '1.3rem' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label className="rx-eyebrow" style={{ fontSize: '0.65rem' }}>{c.password}</label>
            <Link href="/forgot-password" style={{ color: 'var(--gold)', fontSize: '0.78rem', textTransform: 'none', letterSpacing: 'normal' }}>{c.forgot}</Link>
          </div>
          <div style={{ position: 'relative', marginBottom: '1.8rem' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rx-input"
              style={{ width: '100%', paddingRight: '3rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? c.hidePw : c.showPw}
              style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--txt-muted)' }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" disabled={loading} className="rx-btn" style={{ width: '100%' }}>
            <ArrowRight size={18} />
            {loading ? c.loading : c.submit}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.6rem', color: 'var(--txt-muted)', fontSize: '0.88rem' }}>
          {c.notMember}{' '}
          <Link href="/register" style={{ color: 'var(--gold)', fontWeight: 500 }}>{c.createAccount}</Link>
        </p>

        <div className="rx-rule" style={{ margin: '1.8rem 0 1.4rem' }} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.3rem', textAlign: 'center' }}>
          <div>
            <Crown size={18} style={{ color: 'var(--gold)', margin: '0 auto 0.5rem' }} />
            <p style={{ fontSize: '0.52rem', letterSpacing: '0.02em', textTransform: 'uppercase', color: 'var(--txt-muted)', lineHeight: 1.4 }}>{c.f1a}<br/>{c.f1b}</p>
          </div>
          <div>
            <Dumbbell size={18} style={{ color: 'var(--gold)', margin: '0 auto 0.5rem' }} />
            <p style={{ fontSize: '0.52rem', letterSpacing: '0.02em', textTransform: 'uppercase', color: 'var(--txt-muted)', lineHeight: 1.4 }}>{c.f2a}<br/>{c.f2b}</p>
          </div>
          <div>
            <LineChart size={18} style={{ color: 'var(--gold)', margin: '0 auto 0.5rem' }} />
            <p style={{ fontSize: '0.52rem', letterSpacing: '0.02em', textTransform: 'uppercase', color: 'var(--txt-muted)', lineHeight: 1.4 }}>{c.f3a}<br/>{c.f3b}</p>
          </div>
          <div>
            <ShieldCheck size={18} style={{ color: 'var(--gold)', margin: '0 auto 0.5rem' }} />
            <p style={{ fontSize: '0.52rem', letterSpacing: '0.02em', textTransform: 'uppercase', color: 'var(--txt-muted)', lineHeight: 1.4 }}>{c.f4a}<br/>{c.f4b}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
