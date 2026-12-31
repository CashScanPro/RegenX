import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Brain, Dumbbell, Apple, TrendingUp, User, LogOut, ChevronRight, Zap, Crown, ClipboardList } from 'lucide-react';
import { getMemberPlan } from '@/lib/access';
import { quickStats } from '@/lib/quick-stats';
import { getServerLang } from '@/lib/i18n-server';

const COPY = {
  fr: {
    nav: {"/dashboard": "Vue d’ensemble", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Entraînements", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progression", "/account": "Mon compte", "/dashboard/onboarding": "Mon profil"},
    qa: {"/dashboard/coach": ["Coach IA", "Parlez à votre coach"], "/dashboard/workouts": ["Entraînement", "Programme du jour"], "/dashboard/nutrition": ["Nutrition", "Plan alimentaire"], "/dashboard/progress": ["Progression", "Suivez vos gains"]},
    athlete: "Athlète",
    logoAlt: "RegenX — Retour à l’accueil",
    logout: "Déconnexion",
    eyebrow: "★ Espace Membre Premium",
    hello: "Bonjour,",
    waiting: "Votre programme personnalisé vous attend.",
    premium: "Membre Pro",
    premiumDesc: "Accès illimité à toutes les fonctionnalités",
    talk: "Parler à mon coach",
    basic: "Membre Basique",
    basicDesc: "Programme du mois et suivi. Le Pro ajoute le coach IA et les menus personnalisés.",
    program: "Voir mon programme",
    quick: "Vue rapide",
    stats: ["Entraînements ce mois", "Calories par jour", "Poids actuel", "Objectif"],
    goals: {"perte_poids": "Perte de poids", "prise_muscle": "Prise de muscle", "force": "Force", "endurance": "Endurance", "mobilite": "Mobilité", "forme_generale": "Forme générale"} as Record<string, string>,
  },
  en: {
    nav: {"/dashboard": "Overview", "/dashboard/coach": "AI Coach", "/dashboard/workouts": "Workouts", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progress", "/account": "My account", "/dashboard/onboarding": "My profile"},
    qa: {"/dashboard/coach": ["AI Coach", "Talk to your coach"], "/dashboard/workouts": ["Workout", "Today's program"], "/dashboard/nutrition": ["Nutrition", "Meal plan"], "/dashboard/progress": ["Progress", "Track your gains"]},
    athlete: "Athlete",
    logoAlt: "RegenX — Back to home",
    logout: "Log out",
    eyebrow: "★ Premium member area",
    hello: "Hello,",
    waiting: "Your personalized program is waiting for you.",
    premium: "Pro Member",
    premiumDesc: "Unlimited access to all features",
    talk: "Talk to my coach",
    basic: "Basic Member",
    basicDesc: "Monthly program and tracking. Pro adds the AI Coach and personalized menus.",
    program: "See my program",
    quick: "Quick view",
    stats: ["Workouts this month", "Calories per day", "Current weight", "Goal"],
    goals: {"perte_poids": "Weight loss", "prise_muscle": "Muscle gain", "force": "Strength", "endurance": "Endurance", "mobilite": "Mobility", "forme_generale": "General fitness"} as Record<string, string>,
  },
  it: {
    nav: {"/dashboard": "Panoramica", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Allenamenti", "/dashboard/nutrition": "Nutrizione", "/dashboard/progress": "Progressi", "/account": "Il mio account", "/dashboard/onboarding": "Il mio profilo"},
    qa: {"/dashboard/coach": ["Coach IA", "Parla con il tuo coach"], "/dashboard/workouts": ["Allenamento", "Programma di oggi"], "/dashboard/nutrition": ["Nutrizione", "Piano alimentare"], "/dashboard/progress": ["Progressi", "Segui i tuoi risultati"]},
    athlete: "Atleta",
    logoAlt: "RegenX — Torna alla home",
    logout: "Esci",
    eyebrow: "★ Area membri Premium",
    hello: "Ciao,",
    waiting: "Il tuo programma personalizzato ti aspetta.",
    premium: "Membro Pro",
    premiumDesc: "Accesso illimitato a tutte le funzionalità",
    talk: "Parla con il mio coach",
    basic: "Membro Base",
    basicDesc: "Programma del mese e monitoraggio. Pro aggiunge il Coach IA e i menu personalizzati.",
    program: "Vedi il mio programma",
    quick: "Panoramica rapida",
    stats: ["Allenamenti questo mese", "Calorie al giorno", "Peso attuale", "Obiettivo"],
    goals: {"perte_poids": "Perdita di peso", "prise_muscle": "Aumento muscolare", "force": "Forza", "endurance": "Resistenza", "mobilite": "Mobilità", "forme_generale": "Forma generale"} as Record<string, string>,
  },
};

const GOLD = '#C8922A';
const GOLD_LIGHT = '#E8B84B';

const navItems = [
{ href: '/dashboard', label: 'Vue d’ensemble', icon: Zap },
  { href: '/dashboard/onboarding', label: 'Mon profil', icon: ClipboardList },
{ href: '/dashboard/coach', label: 'Coach IA', icon: Brain },
{ href: '/dashboard/workouts', label: 'Entraînements', icon: Dumbbell },
{ href: '/dashboard/nutrition', label: 'Nutrition', icon: Apple },
{ href: '/dashboard/progress', label: 'Progression', icon: TrendingUp },
{ href: '/account', label: 'Mon compte', icon: User },
];

const quickActions = [
{ href: '/dashboard/coach', icon: Brain, label: 'Coach IA', sub: 'Parlez à votre coach', gold: true },
{ href: '/dashboard/workouts', icon: Dumbbell, label: 'Entraînement', sub: 'Programme du jour' },
{ href: '/dashboard/nutrition', icon: Apple, label: 'Nutrition', sub: 'Plan alimentaire' },
{ href: '/dashboard/progress', icon: TrendingUp, label: 'Progression', sub: 'Suivez vos gains' },
];

export default async function DashboardPage() {
  const lang = await getServerLang();
  const c = COPY[lang];
const supabase = await createClient();
const { data: { user } } = await supabase.auth.getUser();
if (!user) redirect('/login');
const isPro = (await getMemberPlan(user)) === 'pro';
const values = await quickStats(supabase, user.id, c.goals, lang);

const firstName = user.user_metadata?.first_name || user.email?.split('@')[0] || c.athlete;
const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

return (
<div className="flex min-h-screen" style={{ backgroundColor: '#0a0a0a', backgroundImage: "linear-gradient(rgba(10,9,7,0.72), rgba(8,7,6,0.88)), url('/Regenx-lieu.webp')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed', backgroundRepeat: 'no-repeat', color: '#fff' }}>
{/* Sidebar */}
<aside className="rx-sidebar" style={{ width: '260px', flexShrink: 0, position: 'fixed', top: 0, left: 0, height: '100vh', borderRight: '1px solid rgba(200,146,42,0.18)', display: 'flex', flexDirection: 'column', zIndex: 40 }}>
<div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid rgba(200,146,42,0.12)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
<Link href="/dashboard" style={{ display: 'flex', alignItems: 'center' }}>
<Image src="/logo RengenX.webp" alt={c.logoAlt} width={88} height={88} style={{ objectFit: 'contain' }} />
</Link>
</div>

<nav style={{ flex: 1, padding: '1.5rem 0.9rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
{navItems.map(item => (
<Link key={item.href} href={item.href} className={'rx-nav-link' + (item.href === '/dashboard' ? ' active' : '')}>
<item.icon style={{ width: '16px', height: '16px', flexShrink: 0 }} strokeWidth={1.5} />
{(c.nav as Record<string, string>)[item.href] ?? item.label}
</Link>
))}
</nav>

<div style={{ padding: '1rem 0.9rem', borderTop: '1px solid rgba(200,146,42,0.12)' }}>
<form action="/api/auth/logout" method="POST">
<button type="submit" className="rx-nav-link" style={{ width: '100%', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
<LogOut style={{ width: '16px', height: '16px' }} strokeWidth={1.5} />
{c.logout}
</button>
</form>
</div>
</aside>

{/* Main content */}
<main style={{ marginLeft: '260px', flex: 1, padding: '4.5rem 4rem', maxWidth: '1500px' }}>
{/* Header */}
<div className="rx-fade-up" style={{ marginBottom: '3.5rem' }}>
<div className="rx-eyebrow" style={{ marginBottom: '1.1rem' }}>{c.eyebrow}</div>
<h1 style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: 'clamp(2.5rem, 4.5vw, 3.75rem)', fontWeight: 500, letterSpacing: '0.005em', lineHeight: 1.1, marginBottom: '0.85rem', color: '#F7EFDD' }}>
{c.hello} <span className="rx-gold-text" style={{ fontStyle: 'italic' }}>{displayName}</span>
</h1>
<p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.98rem', fontWeight: 300, letterSpacing: '0.02em' }}>
{c.waiting}
</p>
</div>

<div className="rx-rule" style={{ marginBottom: '2.75rem' }} />

{/* Premium banner */}
<div className="rx-card rx-fade-up" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem', padding: '2.1rem 2.4rem', background: 'linear-gradient(135deg, rgba(200,146,42,0.18) 0%, rgba(28,22,12,0.55) 55%, rgba(12,11,10,0.62) 100%)', borderColor: 'rgba(200,146,42,0.4)' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: '1.35rem' }}>
<div style={{ width: '54px', height: '54px', borderRadius: '8px', background: 'linear-gradient(135deg, ' + GOLD_LIGHT + ', ' + GOLD + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 24px -6px rgba(200,146,42,0.6)' }}>
<Crown style={{ width: '24px', height: '24px', color: '#0a0a0a' }} strokeWidth={1.5} />
</div>
<div>
<div style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: '1.35rem', fontWeight: 600, color: GOLD, letterSpacing: '0.01em' }}>{isPro ? c.premium : c.basic}</div>
<div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', fontWeight: 300, marginTop: '2px' }}>{isPro ? c.premiumDesc : c.basicDesc}</div>
</div>
</div>
<Link href={isPro ? '/dashboard/coach' : '/dashboard/workouts'} className="rx-btn" style={{ textDecoration: 'none' }}>
{isPro ? c.talk : c.program} <ChevronRight style={{ width: '15px', height: '15px' }} />
</Link>
</div>

{/* Quick actions */}
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
{quickActions.map(action => (
<Link key={action.href} href={action.href} className="rx-card rx-fade-up" style={{ display: 'flex', flexDirection: 'column', textDecoration: 'none', gap: '1.5rem', minHeight: '180px', ...(action.gold ? { background: 'linear-gradient(150deg, rgba(200,146,42,0.16) 0%, rgba(20,16,10,0.55) 60%, rgba(12,11,10,0.62) 100%)', borderColor: 'rgba(200,146,42,0.4)' } : {}) }}>
<div style={{ width: '52px', height: '52px', background: action.gold ? 'linear-gradient(135deg, rgba(232,184,75,0.22), rgba(200,146,42,0.12))' : 'rgba(255,255,255,0.04)', border: '1px solid ' + (action.gold ? 'rgba(200,146,42,0.45)' : 'rgba(255,255,255,0.1)'), borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
<action.icon style={{ width: '21px', height: '21px', color: action.gold ? GOLD_LIGHT : 'rgba(255,255,255,0.6)' }} strokeWidth={1.4} />
</div>
<div>
<div style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: '1.4rem', fontWeight: 600, color: action.gold ? GOLD : '#fff', marginBottom: '5px', letterSpacing: '0.01em' }}>{(c.qa as Record<string, string[]>)[action.href]?.[0] ?? action.label}</div>
<div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.45)', fontWeight: 300 }}>{(c.qa as Record<string, string[]>)[action.href]?.[1] ?? action.sub}</div>
</div>
<ChevronRight style={{ width: '16px', height: '16px', color: action.gold ? GOLD : 'rgba(255,255,255,0.3)', marginTop: 'auto', alignSelf: 'flex-end' }} />
</Link>
))}
</div>

{/* Stats bar */}
<div className="rx-card rx-fade-up" style={{ display: 'flex', flexWrap: 'wrap', gap: '3.5rem', padding: '2.25rem 2.4rem' }}>
<div className="rx-eyebrow" style={{ color: 'rgba(255,255,255,0.32)', width: '100%', marginBottom: '0.5rem' }}>
{c.quick}
</div>
{c.stats.map((l, i) => (
<div key={l}>
<div className="rx-gold-text" style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: '2.1rem', fontWeight: 600, letterSpacing: '0.01em' }}>{values[i]}</div>
<div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.42)', marginTop: '7px', textTransform: 'uppercase', letterSpacing: '0.15em' }}>{l}</div>
</div>
))}
</div>
</main>
</div>
);
}
