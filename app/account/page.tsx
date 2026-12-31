import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Brain, Dumbbell, Apple, TrendingUp, User, LogOut, Zap, Crown, Shield, FileText, ChevronRight, Check, ClipboardList } from 'lucide-react';
import { ProfileForm } from '@/components/ProfileForm';
import { canEnterMemberArea, getMemberPlan } from '@/lib/access';
import { getServerLang } from '@/lib/i18n-server';

const COPY = {
  fr: {
    nav: {"/dashboard": "Vue d’ensemble", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Entraînements", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progression", "/account": "Mon compte", "/dashboard/onboarding": "Mon profil"},
    athlete: "Athlète",
    locale: "fr-FR",
    logoAlt: "RegenX — Retour à l’accueil",
    logout: "Déconnexion",
    eyebrow: "★ Espace Membre",
    title: "Mon compte",
    profile: "Profil",
    since: "Membre depuis",
    status: "Statut",
    active: "Actif",
    inactive: "Inactif",
    noPlan: { name: "Aucun abonnement", desc: "Choisissez un forfait pour accéder à l’espace membre.", features: [] as string[] },
    subscription: "Abonnement",
    plans: {
      starter: { name: "Basique", desc: "Programme du mois créé par l’IA et suivi", features: ["Programme d’entraînement du mois créé par l’IA", "Suivi des séances, des charges et de la progression", "Menus standards", "1 modification du programme par mois"] },
      pro: { name: "Pro", desc: "Coach IA 24h/24, programme et menus personnalisés", features: ["Tout le forfait Basique", "Coach IA 24h/24 pour toutes vos questions", "Menus de la semaine créés par l’IA selon votre profil", "Programme et menus modifiables jusqu’à 3 fois par jour", "Support prioritaire"] },
    },
    manage: "Gérer l’abonnement",
    data: "Données & confidentialité",
    legal: "Mentions légales",
    privacy: "Politique de confidentialité",
    terms: "CGU",
  },
  en: {
    nav: {"/dashboard": "Overview", "/dashboard/coach": "AI Coach", "/dashboard/workouts": "Workouts", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progress", "/account": "My account", "/dashboard/onboarding": "My profile"},
    athlete: "Athlete",
    locale: "en-GB",
    logoAlt: "RegenX — Back to home",
    logout: "Log out",
    eyebrow: "★ Member area",
    title: "My account",
    profile: "Profile",
    since: "Member since",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    noPlan: { name: "No subscription", desc: "Choose a plan to access the member area.", features: [] as string[] },
    subscription: "Subscription",
    plans: {
      starter: { name: "Basic", desc: "AI-created monthly program and tracking", features: ["Monthly training program created by the AI", "Workout, load and progress tracking", "Standard menus", "1 program change per month"] },
      pro: { name: "Pro", desc: "24/7 AI Coach, personalized program and menus", features: ["Everything in Basic", "24/7 AI Coach for all your questions", "Weekly menus created by the AI for your profile", "Program and menus can be changed up to 3 times a day", "Priority support"] },
    },
    manage: "Manage subscription",
    data: "Data & privacy",
    legal: "Legal notice",
    privacy: "Privacy policy",
    terms: "Terms of use",
  },
  it: {
    nav: {"/dashboard": "Panoramica", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Allenamenti", "/dashboard/nutrition": "Nutrizione", "/dashboard/progress": "Progressi", "/account": "Il mio account", "/dashboard/onboarding": "Il mio profilo"},
    athlete: "Atleta",
    locale: "it-IT",
    logoAlt: "RegenX — Torna alla home",
    logout: "Esci",
    eyebrow: "★ Area membri",
    title: "Il mio account",
    profile: "Profilo",
    since: "Membro dal",
    status: "Stato",
    active: "Attivo",
    inactive: "Non attivo",
    noPlan: { name: "Nessun abbonamento", desc: "Scegli un piano per accedere all’area membri.", features: [] as string[] },
    subscription: "Abbonamento",
    plans: {
      starter: { name: "Base", desc: "Programma del mese creato dall’IA e monitoraggio", features: ["Programma di allenamento del mese creato dall’IA", "Monitoraggio di allenamenti, carichi e progressi", "Menu standard", "1 modifica del programma al mese"] },
      pro: { name: "Pro", desc: "Coach IA 24 ore su 24, programma e menu personalizzati", features: ["Tutto il piano Base", "Coach IA 24 ore su 24 per tutte le tue domande", "Menu della settimana creati dall’IA in base al tuo profilo", "Programma e menu modificabili fino a 3 volte al giorno", "Assistenza prioritaria"] },
    },
    manage: "Gestisci l’abbonamento",
    data: "Dati e privacy",
    legal: "Note legali",
    privacy: "Informativa sulla privacy",
    terms: "Condizioni d’uso",
  },
};
const GOLD = '#C8922A';
const GOLD_LIGHT = '#E8B84B';
const SERIF = 'var(--font-playfair), Georgia, serif';
const navItems = [
{ href: '/dashboard', label: 'Vue d’ensemble', icon: Zap },
  { href: '/dashboard/onboarding', label: 'Mon profil', icon: ClipboardList },
{ href: '/dashboard/coach', label: 'Coach IA', icon: Brain },
{ href: '/dashboard/workouts', label: 'Entraînements', icon: Dumbbell },
{ href: '/dashboard/nutrition', label: 'Nutrition', icon: Apple },
{ href: '/dashboard/progress', label: 'Progression', icon: TrendingUp },
{ href: '/account', label: 'Mon compte', icon: User },
];
export default async function AccountPage() {
  const lang = await getServerLang();
  const c = COPY[lang];
const supabase = await createClient();
const { data: { user } } = await supabase.auth.getUser();
if (!user) redirect('/login');
// Attaches a subscription paid before sign-up, if needed
await canEnterMemberArea(user);
const memberPlan = await getMemberPlan(user);
const plan = memberPlan ? c.plans[memberPlan] : c.noPlan;
const email = user.email || '';
const rawFirstName = user.user_metadata?.first_name || '';
const rawLastName = user.user_metadata?.last_name || '';
const firstName = rawFirstName || email.split('@')[0] || c.athlete;
const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);
const createdAt = new Date(user.created_at).toLocaleDateString(c.locale, { day: 'numeric', month: 'long', year: 'numeric' });
const avatarLetter = displayName.charAt(0).toUpperCase();
return (
<div className="flex min-h-screen" style={{ backgroundColor: '#0a0a0a', color: '#fff' }}>
<aside className="rx-sidebar" style={{ width: '260px', flexShrink: 0, position: 'fixed', top: 0, left: 0, height: '100vh', backgroundColor: '#0d0d0d', borderRight: '1px solid rgba(200,146,42,0.15)', display: 'flex', flexDirection: 'column', zIndex: 40 }}>
<div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid rgba(200,146,42,0.12)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
<Link href="/dashboard" style={{ display: 'flex', alignItems: 'center' }}>
<Image src="/logo RengenX.webp" alt={c.logoAlt} width={88} height={88} style={{ objectFit: 'contain' }} />
</Link>
</div>
<nav style={{ flex: 1, padding: '1.5rem 0.9rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
{navItems.map(item => (
<Link key={item.href} href={item.href} className={'rx-nav-link' + (item.href === '/account' ? ' active' : '')}>
<item.icon style={{ width: '16px', height: '16px', flexShrink: 0 }} strokeWidth={1.5} />
{(c.nav as Record<string, string>)[item.href] ?? item.label}
</Link>
))}
</nav>
<div style={{ padding: '1rem 0.9rem', borderTop: '1px solid rgba(200,146,42,0.12)' }}>
<form action="/api/auth/logout" method="POST">
<button type="submit" className="rx-nav-link" style={{ width: '100%', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
<LogOut style={{ width: '16px', height: '16px' }} strokeWidth={1.5} /> {c.logout}
</button>
</form>
</div>
</aside>
<main style={{ marginLeft: '260px', flex: 1, padding: '4rem 3.5rem' }}>
<div className="rx-fade-up" style={{ marginBottom: '3rem' }}>
<div className="rx-eyebrow" style={{ marginBottom: '1rem' }}>{c.eyebrow}</div>
<h1 style={{ fontFamily: SERIF, fontSize: 'clamp(2.5rem, 4vw, 3.25rem)', fontWeight: 500, letterSpacing: '0.005em', color: '#F7EFDD' }}>{c.title}</h1>
</div>
<div className="rx-rule" style={{ marginBottom: '2.5rem', maxWidth: '960px' }} />
<div className="rx-account-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '1.5rem', maxWidth: '960px' }}>
<div className="rx-card rx-fade-up">
<div className="rx-eyebrow" style={{ color: 'rgba(255,255,255,0.3)', marginBottom: '1.75rem' }}>{c.profile}</div>
<div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem' }}>
<div style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, ' + GOLD + ', ' + GOLD_LIGHT + ')', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontSize: '1.6rem', fontWeight: 600, color: '#0a0a0a', flexShrink: 0, boxShadow: '0 4px 16px rgba(200,146,42,0.3)' }}>
{avatarLetter}
</div>
<div style={{ minWidth: 0 }}>
<div style={{ fontFamily: SERIF, fontSize: '1.35rem', fontWeight: 600, color: '#fff' }}>{displayName}</div>
<div style={{ overflowWrap: 'anywhere', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 300 }}>{email}</div>
</div>
</div>
<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
{[[c.since, createdAt], [c.status, memberPlan ? c.active : c.inactive]].map(([l, v]) => (
<div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
<span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 300 }}>{l}</span>
<span style={{ fontSize: '0.85rem', fontWeight: 500, color: l === c.status && memberPlan ? '#4ade80' : '#fff' }}>{v}</span>
</div>
))}
</div>
<ProfileForm initialFirstName={rawFirstName} initialLastName={rawLastName} />
</div>
<div className="rx-card rx-fade-up" style={{ background: 'linear-gradient(135deg, rgba(200,146,42,0.08), rgba(17,17,17,0.4))', borderColor: 'rgba(200,146,42,0.28)' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.75rem' }}>
<Crown style={{ width: '17px', height: '17px', color: GOLD }} strokeWidth={1.5} />
<div className="rx-eyebrow">{c.subscription}</div>
</div>
<div style={{ marginBottom: '1.75rem' }}>
<div style={{ fontFamily: SERIF, fontSize: '2rem', fontWeight: 600, color: GOLD, letterSpacing: '0.01em' }}>{plan.name}</div>
<div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', marginTop: '6px', fontWeight: 300 }}>{plan.desc}</div>
</div>
<div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '2rem' }}>
{plan.features.map(f => (
<div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)', fontWeight: 300 }}>
<Check style={{ width: '15px', height: '15px', color: GOLD, flexShrink: 0 }} strokeWidth={1.6} />{f}
</div>
))}
</div>
<Link href="/pricing" className="rx-btn" style={{ width: '100%', textDecoration: 'none' }}>
{c.manage} <ChevronRight style={{ width: '15px', height: '15px' }} />
</Link>
</div>
<div className="rx-card rx-fade-up" style={{ gridColumn: '1 / -1' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
<Shield style={{ width: '15px', height: '15px', color: 'rgba(255,255,255,0.35)' }} strokeWidth={1.5} />
<div className="rx-eyebrow" style={{ color: 'rgba(255,255,255,0.3)' }}>{c.data}</div>
</div>
<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
{[[c.legal, '/mentions-legales'], [c.privacy, '/privacy'], [c.terms, '/terms']].map(([l, h]) => (
<Link key={l} href={h} className="rx-btn-ghost" style={{ textDecoration: 'none' }}>
<FileText style={{ width: '14px', height: '14px' }} />{l}
</Link>
))}
</div>
</div>
</div>
</main>
</div>
);
}
