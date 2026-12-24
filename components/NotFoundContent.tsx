'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: {
    eyebrow: 'Erreur 404',
    title: 'Page introuvable',
    desc: 'Cette page n’existe pas ou a été déplacée.',
    home: 'Retour à l’accueil',
    contact: 'Nous contacter',
  },
  en: {
    eyebrow: 'Error 404',
    title: 'Page not found',
    desc: 'This page does not exist or has been moved.',
    home: 'Back to home',
    contact: 'Contact us',
  },
  it: {
    eyebrow: 'Errore 404',
    title: 'Pagina non trovata',
    desc: 'Questa pagina non esiste o è stata spostata.',
    home: 'Torna alla home',
    contact: 'Contattaci',
  },
};

/** 404 page in the visitor's language. French is the default. */
export function NotFoundContent() {
  const { lang } = useTranslation();
  const c = COPY[lang];

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '5rem 1.5rem 3rem', textAlign: 'center', backgroundColor: '#0a0a0a', color: '#fff' }}>
      <div style={{ maxWidth: '560px' }}>
        <Image src="/logo RengenX.webp" alt="RegenX" width={130} height={130} style={{ objectFit: 'contain', margin: '0 auto 1.5rem' }} />
        <div className="rx-eyebrow" style={{ marginBottom: '1rem' }}>{c.eyebrow}</div>
        <h1 style={{ fontFamily: 'var(--font-playfair), Georgia, serif', fontSize: 'clamp(2rem, 6vw, 3rem)', fontWeight: 500, lineHeight: 1.15, marginBottom: '1rem', color: '#F7EFDD' }}>{c.title}</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '2.25rem' }}>{c.desc}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
          <Link href="/" className="rx-btn" style={{ textDecoration: 'none' }}>{c.home}</Link>
          <Link href="/contact" className="rx-btn-ghost" style={{ textDecoration: 'none' }}>{c.contact}</Link>
        </div>
      </div>
    </main>
  );
}
