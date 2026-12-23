'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Brain, Dumbbell, Apple, TrendingUp, User, Zap, Send } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const COPY = {
  fr: {
    nav: {"/dashboard": "Vue d’ensemble", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Entraînements", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progression", "/account": "Mon compte"},
    greeting: "Salut ! Je suis ton coach RegenX IA. Pose-moi tes questions sur le sport, la nutrition ou la récupération.",
    subReq: "Abonnement requis.",
    serverErr: "Erreur serveur.",
    soon: "Coach IA bientôt disponible.",
    logoAlt: "RegenX — Retour à l’accueil",
    title: "Coach IA RegenX",
    online: "En ligne",
    sub: "Abonnement →",
    ph: "Pose ta question...",
  },
  en: {
    nav: {"/dashboard": "Overview", "/dashboard/coach": "AI Coach", "/dashboard/workouts": "Workouts", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progress", "/account": "My account"},
    greeting: "Hi! I'm your RegenX AI coach. Ask me anything about training, nutrition or recovery.",
    subReq: "Subscription required.",
    serverErr: "Server error.",
    soon: "AI Coach coming soon.",
    logoAlt: "RegenX — Back to home",
    title: "RegenX AI Coach",
    online: "Online",
    sub: "Subscription →",
    ph: "Ask your question...",
  },
  it: {
    nav: {"/dashboard": "Panoramica", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Allenamenti", "/dashboard/nutrition": "Nutrizione", "/dashboard/progress": "Progressi", "/account": "Il mio account"},
    greeting: "Ciao! Sono il tuo coach IA RegenX. Fammi le tue domande su sport, nutrizione o recupero.",
    subReq: "Abbonamento richiesto.",
    serverErr: "Errore del server.",
    soon: "Coach IA presto disponibile.",
    logoAlt: "RegenX — Torna alla home",
    title: "Coach IA RegenX",
    online: "Online",
    sub: "Abbonamento →",
    ph: "Fai la tua domanda...",
  },
};
type Msg = { role: 'user' | 'assistant'; content: string };
const GOLD = '#C8922A';
const GOLD_LIGHT = '#E8B84B';
const SERIF = 'var(--font-playfair), Georgia, serif';
const navItems = [
{ href: '/dashboard', label: 'Vue d’ensemble', icon: Zap },
{ href: '/dashboard/coach', label: 'Coach IA', icon: Brain },
{ href: '/dashboard/workouts', label: 'Entraînements', icon: Dumbbell },
{ href: '/dashboard/nutrition', label: 'Nutrition', icon: Apple },
{ href: '/dashboard/progress', label: 'Progression', icon: TrendingUp },
{ href: '/account', label: 'Mon compte', icon: User },
];
export default function CoachPage() {
  const { lang } = useTranslation();
  const c = COPY[lang];
const [messages, setMessages] = useState<Msg[]>([
{ role: 'assistant', content: 'Salut ! Je suis ton coach RegenX IA. Pose-moi tes questions sur le sport, la nutrition ou la récupération.' }
]);
const [input, setInput] = useState('');
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setMessages((m) => (m.length === 1 && m[0].role === 'assistant' ? [{ role: 'assistant', content: c.greeting }] : m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
async function send() {
if (!input.trim() || loading) return;
setError(null);
const userMsg: Msg = { role: 'user', content: input.trim() };
const next = [...messages, userMsg];
setMessages([...next, { role: 'assistant', content: '' }]);
setInput(''); setLoading(true);
try {
const res = await fetch('/api/ai/coach', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ messages: next }) });
if (res.status === 402) { setError(c.subReq); setMessages(next); setLoading(false); return; }
      if (res.status === 503) { setError(c.soon); setMessages(next); setLoading(false); return; }
if (!res.ok || !res.body) { setError(c.serverErr); setLoading(false); return; }
const reader = res.body.getReader(); const decoder = new TextDecoder(); let acc = '';
while (true) { const { done, value } = await reader.read(); if (done) break; acc += decoder.decode(value,{stream:true}); setMessages(m=>{const c=[...m];c[c.length-1]={role:'assistant',content:acc};return c;}); }
} catch (e: unknown) { setError(e instanceof Error ? e.message : 'Erreur'); }
setLoading(false);
}
return (
<div className="min-h-screen flex" style={{ backgroundColor: '#0a0a0a', backgroundImage: "linear-gradient(rgba(10,9,7,0.42), rgba(8,7,6,0.60)), url('/Regenx-lieu.webp')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed', backgroundRepeat: 'no-repeat' }}>
<aside className="rx-sidebar fixed top-0 left-0 h-full flex-col z-20 hidden lg:flex" style={{ width: '260px', borderRight: '1px solid rgba(200,146,42,0.18)' }}>
<div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid rgba(200,146,42,0.12)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
<Link href="/dashboard" style={{ display: 'flex', alignItems: 'center' }}>
<Image src="/logo RengenX.webp" alt={c.logoAlt} width={88} height={88} style={{ objectFit: 'contain' }} />
</Link>
</div>
<nav style={{ flex: 1, padding: '1.5rem 0.9rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
{navItems.map(item => (
<Link key={item.href} href={item.href} className={'rx-nav-link' + (item.href === '/dashboard/coach' ? ' active' : '')}>
<item.icon style={{ width: '16px', height: '16px', flexShrink: 0 }} strokeWidth={1.5} />
{(c.nav as Record<string, string>)[item.href] ?? item.label}
</Link>
))}
</nav>
</aside>
<div className="flex flex-col flex-1" style={{ marginLeft: '0' }}>
<div className="lg:ml-[260px] flex flex-col flex-1">
<header className="sticky top-0 z-10 px-6 py-4 flex items-center gap-4" style={{ background: 'rgba(10,9,7,0.72)', backdropFilter: 'blur(18px) saturate(130%)', WebkitBackdropFilter: 'blur(18px) saturate(130%)', borderBottom: '1px solid rgba(200,146,42,0.18)' }}>
<div style={{ width: '44px', height: '44px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(232,184,75,0.22), rgba(200,146,42,0.12))', border: '1px solid rgba(200,146,42,0.4)' }}>
<Brain style={{ width: '20px', height: '20px', color: GOLD_LIGHT }} strokeWidth={1.5} />
</div>
<div>
<h1 style={{ color: '#fff', fontFamily: SERIF, fontWeight: 600, fontSize: '1.25rem', letterSpacing: '0.01em' }}>{c.title}</h1>
<p style={{ color: GOLD, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.2em', display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '2px' }}>
<span style={{ width: '6px', height: '6px', borderRadius: '50%', background: GOLD, display: 'inline-block' }} className="animate-pulse"></span> {c.online}
</p>
</div>
</header>
<div className="flex-1 overflow-y-auto px-4 py-6" style={{ maxHeight: 'calc(100vh - 150px)' }}>
<div className="max-w-3xl mx-auto" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
{messages.map((m, i) => (
<div key={i} className={'flex gap-3 ' + (m.role === 'user' ? 'justify-end' : 'justify-start')}>
{m.role === 'assistant' && (
<div style={{ width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '4px', background: 'linear-gradient(135deg, rgba(232,184,75,0.20), rgba(200,146,42,0.10))', border: '1px solid rgba(200,146,42,0.4)' }}>
<Brain style={{ width: '17px', height: '17px', color: GOLD_LIGHT }} strokeWidth={1.5} />
</div>
)}
<div className="whitespace-pre-wrap" style={Object.assign({ maxWidth: '80%', padding: '0.95rem 1.2rem', borderRadius: '10px', fontSize: '0.88rem', lineHeight: 1.7, fontWeight: 300 }, m.role === 'user' ? { background: 'linear-gradient(135deg, ' + GOLD_LIGHT + ', ' + GOLD + ')', color: '#0a0a0a', fontWeight: 500, boxShadow: '0 8px 24px -10px rgba(200,146,42,0.5)' } : { background: 'linear-gradient(160deg, rgba(28,24,18,0.55), rgba(12,11,10,0.62))', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', border: '1px solid rgba(200,146,42,0.16)', color: '#e8e2d6' })}>
{m.content || (loading && i === messages.length - 1 ? <span className="flex gap-1 items-center"><span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: GOLD, animationDelay: '0ms' }}></span><span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: GOLD, animationDelay: '150ms' }}></span><span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: GOLD, animationDelay: '300ms' }}></span></span> : '')}
</div>
{m.role === 'user' && (
<div style={{ width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '4px', fontWeight: 600, color: GOLD, background: 'rgba(200,146,42,0.12)', border: '1px solid rgba(200,146,42,0.3)' }}>T</div>
)}
</div>
))}
{error && (
<div style={{ padding: '1rem', borderRadius: '10px', fontSize: '0.85rem', color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
<span>{error}</span>{error === c.subReq && <Link href="/pricing" style={{ color: GOLD, fontWeight: 600, fontSize: '0.78rem' }}>{c.sub}</Link>}
</div>
)}
<div ref={endRef} />
</div>
</div>
<div style={{ padding: '1.25rem', borderTop: '1px solid rgba(200,146,42,0.18)', background: 'rgba(10,9,7,0.72)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}>
<div className="max-w-3xl mx-auto flex gap-3">
<input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()} placeholder={c.ph} disabled={loading} className="flex-1 focus:outline-none disabled:opacity-50 rx-input" />
<button onClick={send} disabled={loading || !input.trim()} className="rx-btn disabled:opacity-40" style={{ padding: '0 1.4rem' }}>
<Send style={{ width: '17px', height: '17px' }} />
</button>
</div>
</div>
</div>
</div>
</div>
);
}
