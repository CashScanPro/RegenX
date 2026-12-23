'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle, Mail, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: {
    welcome: "Bienvenue chez RegenX",
    title: "Compte créé",
    sent: "Un email de confirmation a été envoyé",
    to: "à",
    click: "Cliquez sur le lien pour activer votre compte.",
    check: "Vérifiez votre boite mail",
    spam: "Pensez à vérifier les spams.",
    access: "ACCÉDER À LA CONNEXION",
    home: "Retour à l’accueil",
    s1: "Inscription",
    s2: "Confirmation",
    s3: "Accès",
  },
  en: {
    welcome: "Welcome to RegenX",
    title: "Account created",
    sent: "A confirmation email has been sent",
    to: "to",
    click: "Click the link to activate your account.",
    check: "Check your inbox",
    spam: "Remember to check your spam folder.",
    access: "GO TO LOGIN",
    home: "Back to home",
    s1: "Sign up",
    s2: "Confirmation",
    s3: "Access",
  },
  it: {
    welcome: "Benvenuto in RegenX",
    title: "Account creato",
    sent: "Un’email di conferma è stata inviata",
    to: "a",
    click: "Clicca sul link per attivare il tuo account.",
    check: "Controlla la tua casella di posta",
    spam: "Ricordati di controllare anche lo spam.",
    access: "VAI AL LOGIN",
    home: "Torna alla home",
    s1: "Registrazione",
    s2: "Conferma",
    s3: "Accesso",
  },
};

function ConfirmContent() {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: '#0a0a0a' }}
    >
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(200,146,42,0.07) 0%, transparent 70%)' }}
      />
      <div className="relative z-10 w-full max-w-md">
        <div className="flex justify-center mb-12">
          <Link href="/">
            <Image src="/logo RengenX.png" alt="RegenX" width={100} height={100} className="object-contain" />
          </Link>
        </div>
        <div className="text-center px-10 py-12" style={{ backgroundColor: '#111111', border: '1px solid rgba(200,146,42,0.2)', borderRadius: '4px' }}>
          <div className="inline-flex items-center justify-center w-20 h-20 mb-8" style={{ background: 'radial-gradient(circle, rgba(200,146,42,0.15), rgba(200,146,42,0.03))', border: '1px solid rgba(200,146,42,0.4)', borderRadius: '50%' }}>
            <CheckCircle className="w-9 h-9" style={{ color: '#C8922A' }} />
          </div>
          <div className="text-xs font-semibold tracking-[0.25em] uppercase mb-3" style={{ color: '#C8922A' }}>{c.welcome}</div>
          <h1 className="text-3xl font-black mb-2 text-white" style={{ letterSpacing: '-0.02em' }}>{c.title}</h1>
          <p className="text-sm mb-8" style={{ color: 'rgba(255,255,255,0.45)', lineHeight: '1.7' }}>
            {c.sent}{email && <> {c.to} <span className="text-white font-medium">{email}</span></>}.
            <br />{c.click}
          </p>
          <div className="flex items-center gap-4 p-4 mb-8 text-left" style={{ backgroundColor: 'rgba(200,146,42,0.05)', border: '1px solid rgba(200,146,42,0.15)', borderRadius: '4px' }}>
            <div className="flex-shrink-0 flex items-center justify-center w-9 h-9" style={{ backgroundColor: 'rgba(200,146,42,0.1)', border: '1px solid rgba(200,146,42,0.2)', borderRadius: '4px' }}>
              <Mail className="w-4 h-4" style={{ color: '#C8922A' }} />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">{c.check}</div>
              <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{c.spam}</div>
            </div>
          </div>
          <Link href="/login" className="flex items-center justify-center gap-2 w-full py-3.5 text-sm font-bold transition-all" style={{ background: 'linear-gradient(135deg, #C8922A, #E8B84B)', color: '#0a0a0a', borderRadius: '4px', letterSpacing: '0.05em', textDecoration: 'none' }}>
            <ArrowRight className="w-4 h-4" /> {c.access}
          </Link>
          <Link href="/" className="block mt-5 text-xs transition-colors" style={{ color: 'rgba(255,255,255,0.25)', textDecoration: 'none' }}>
            {c.home}
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-2">
          {[{ label: c.s1, done: true }, { label: c.s2, done: false }, { label: c.s3, done: false }].map((item, idx) => (
            <div key={item.label} className="flex flex-col items-center text-center py-4" style={{ backgroundColor: '#111111', border: item.done ? '1px solid rgba(200,146,42,0.3)' : '1px solid rgba(255,255,255,0.06)', borderRadius: '4px' }}>
              <div className="w-6 h-6 flex items-center justify-center text-xs font-black mb-2" style={{ backgroundColor: item.done ? 'rgba(200,146,42,0.2)' : 'rgba(255,255,255,0.05)', border: item.done ? '1px solid rgba(200,146,42,0.5)' : '1px solid rgba(255,255,255,0.1)', borderRadius: '50%', color: item.done ? '#C8922A' : 'rgba(255,255,255,0.3)' }}>
                {item.done ? <CheckCircle className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <div className="text-xs font-medium" style={{ color: item.done ? '#C8922A' : 'rgba(255,255,255,0.3)' }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a' }} />}>
      <ConfirmContent />
    </Suspense>
  );
}
