'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

const LANG_COOKIE = 'regenx_lang';

function writeLangCookie(l: Lang) {
  document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

export type Lang = 'fr' | 'en';

export interface Translation {
  nav: { features: string; pricing: string; testimonials: string; login: string; subscribe: string };
  hero: { titleLine1: string; titleLine2: string; desc: string; ctaStart: string; ctaFeatures: string; badge1: string; badge2: string; badge3: string; partnersLabel: string };
  stats: { s1: string; s2: string; s3: string; s4: string };
  features: { eyebrow: string; title: string; items: { title: string; desc: string }[] };
  testimonials: { eyebrow: string; title: string; items: { role: string; text: string }[] };
  pricing: { eyebrow: string; title: string; perMonth: string; subscribe: string; note: string; plans: { name: string; desc: string; badge?: string; features: string[] }[] };
  cta: { eyebrow: string; title: string; desc: string; button: string };  pricingPage: { back: string; eyebrow: string; titleLine1: string; titleLine2: string; subtitle: string; popular: string; perMonth: string; cta: string; legalNote: string; plans: { tagline: string; features: string[] }[]; badges: { label: string; sub: string }[] };
  footer: { terms: string; privacy: string; legal: string; contact: string; copyright: string };
  cookies: { title: string; desc: string; learnMore: string; accept: string; decline: string; privacy: string; legal: string; gdpr: string };
  register: { successEyebrow: string; successTitle: string; successDesc: string; successLogin: string; panelEyebrow: string; panelTitleLine1: string; panelTitleLine2: string; panelDesc: string; formEyebrow: string; formTitle: string; emailLabel: string; emailPlaceholder: string; passwordLabel: string; passwordPlaceholder: string; submit: string; submitting: string; alreadyMember: string; loginLink: string; termsPrefix: string; termsLink: string };
}

const fr: Translation = {
  pricingPage: {
    back: 'Retour',
    eyebrow: 'Tarification',
    titleLine1: 'Choisissez votre niveau',
    titleLine2: 'de performance',
    subtitle: 'Sans engagement — Résiliable à tout moment — Remboursé sous 14 jours',
    popular: 'Populaire',
    perMonth: '/mois',
    cta: 'Commencer',
    legalNote: 'TVA non applicable, art. 293 B du CGI — Sans engagement — Remboursement sous 14 jours — Conforme RGPD',
    plans: [
      { tagline: 'Pour débuter votre transformation', features: ['Coach IA 2h/jour', 'Programmes sport de base', 'Plans nutritionnels simples', 'Suivi basique', 'App mobile incluse', 'Conforme RGPD'] },
      { tagline: 'L’expérience premium complète', features: ['Coach IA illimitée 24h/24', 'Programmes personnalisés', 'Plans nutritionnels adaptés', 'Suivi avancé', 'App mobile incluse', 'Support prioritaire', 'Conforme RGPD'] },
      { tagline: 'Pour coachs & équipes sportives', features: ['Tout le forfait Pro', 'Tableau de bord coach', 'Suivi équipe temps réel', 'Rapports de performance', 'Support dédié 24h/24', 'Conforme RGPD'] },
    ],
    badges: [
      { label: 'Conforme RGPD', sub: 'Hébergé en Europe' },
      { label: 'Sans engagement', sub: 'Résiliable à tout moment' },
      { label: 'Remboursement', sub: 'Sous 14 jours' },
      { label: 'IA Exclusive', sub: 'Coach 100% personnalisé' },
    ],
  },
  nav: {
    features: 'Fonctionnalités',
    pricing: 'Tarifs',
    testimonials: 'Témoignages',
    login: 'Connexion',
    subscribe: 'S’abonner',
  },
  hero: {
    titleLine1: 'Ton coach fitness',
    titleLine2: '100 % personnalisé',
    desc: 'RegenX génère tes programmes d’entraînement et tes plans nutritionnels sur mesure, afin de t’offrir une expérience de coaching unique, précise et évolutive. Notre collaboration avec Eric Favre, marque leader présente dans plus de 70 pays, apporte à nos utilisateurs l’expérience d’un acteur majeur de la nutrition sportive internationale. Une alliance entre innovation technologique, expertise sportive et excellence nutritionnelle, pour transformer durablement tes performances.',
    ctaStart: 'Commencer maintenant',
    ctaFeatures: 'Fonctionnalités',
    badge1: 'Remboursement 14 jours',
    badge2: 'Sans engagement',
    badge3: 'Conforme RGPD',
    partnersLabel: 'En partenariat avec, cliquez sur les logos pour découvrir les boutiques de nos partenaires',
  },
  stats: {
    s1: 'Athlètes accompagnés · réseau partenaire (Eric Favre)',
    s2: 'Programmes personnalisés par IA',
    s3: 'Satisfait ou remboursé',
    s4: 'Hébergement & données RGPD',
  },
  features: {
    eyebrow: 'Fonctionnalités',
    title: 'Tout ce dont tu as besoin',
    items: [
      { title: 'Coach IA Personnalisé', desc: 'Ton programme s’adapte en temps réel à tes objectifs, ton niveau et tes préférences grâce à l’IA.' },
      { title: 'Programmes Entraînement', desc: 'Des séances générées automatiquement : musculation, cardio, HIIT, mobilité à la maison ou en salle.' },
      { title: 'Plans Nutritionnels', desc: 'Menus hebdomadaires équilibrés avec macros calculés selon ton profil et tes restrictions alimentaires.' },
      { title: 'Suivi de Progression', desc: 'Visualise tes gains, ta charge d’entraînement et tes tendances nutritionnelles semaine après semaine.' },
      { title: 'App Mobile iOS & Android', desc: 'Accède à tout depuis ton téléphone. Mode hors-ligne disponible pour t’entraîner n’importe où.' },
      { title: 'Données 100 % RGPD', desc: 'Hébergement en Europe, chiffrement de bout en bout. Tes données t’appartiennent.' },
    ],
  },
  testimonials: {
    eyebrow: 'Témoignages',
    title: 'Ils ont transformé leur corps',
    items: [
      { role: 'Coureuse amateur', text: 'En 3 mois avec RegenX, j’ai amélioré mon 10km de 8 minutes. Le coach IA ajuste mes séances chaque semaine.' },
      { role: 'Coach fitness', text: 'J’utilise RegenX pour créer les programmes de mes 6 clients. Gain de temps énorme et résultats au rendez-vous.' },
      { role: 'Prise de masse', text: '+4 kg de muscle en 4 mois. Le plan nutritionnel est précis et les recettes sont vraiment bonnes.' },
    ],
  },
  pricing: {
    eyebrow: 'Tarification',
    title: 'Simple & transparent',
    perMonth: '/mois',
    subscribe: 'S’abonner',
    note: 'TVA non applicable, art. 293 B du CGI — Sans engagement — Remboursement sous 14 jours — Conforme RGPD',
    plans: [
      { name: 'Starter', desc: 'Pour débuter votre transformation', features: ['IA Coach 2h/jour', 'Programmes sport de base', 'Plans nutritionnels simples', 'Suivi progression basique', 'App mobile incluse'] },
      { name: 'Pro', desc: 'L’expérience premium complète', badge: 'Populaire', features: ['IA Coach illimitée 24h/24', 'Programmes sport personnalisés', 'Plans nutritionnels adaptés', 'Suivi progression avancé', 'Support prioritaire'] },
      { name: 'Équipe', desc: 'Pour coachs et équipes sportives', features: ['Tout le forfait Pro', 'Tableau de bord coach', 'Suivi équipe en temps réel', 'Rapports de performance', 'Support dédié 24h/24'] },
    ],
  },
  cta: {
    eyebrow: '★ Rejoignez l’élite',
    title: 'Prêt à commencer ?',
    desc: 'Rejoins la communauté RegenX et transforme ton corps.',
    button: 'S’abonner maintenant',
  },
  footer: {
    terms: 'CGU',
    privacy: 'Confidentialité',
    legal: 'Mentions légales',
    contact: 'Contact',
    copyright: '© 2026 RegenX — Hébergé en EU — Conforme RGPD',
  },
  register: {
    successEyebrow: 'Bienvenue',
    successTitle: 'Compte créé',
    successDesc: 'Vérifiez votre email pour activer votre compte.',
    successLogin: 'Se connecter',
    panelEyebrow: '★ Club Premium',
    panelTitleLine1: 'Rejoignez',
    panelTitleLine2: 'l’élite.',
    panelDesc: 'Coach IA illimité. Programmes sur mesure. Résultats garantis.',
    formEyebrow: 'Création de compte',
    formTitle: 'Inscription',
    emailLabel: 'Email',
    emailPlaceholder: 'votre@email.com',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: '8 caractères minimum',
    submit: 'Créer mon compte',
    submitting: 'Inscription…',
    alreadyMember: 'Déjà membre ?',
    loginLink: 'Se connecter',
    termsPrefix: 'En créant un compte, vous acceptez nos',
    termsLink: 'CGU',
  },
  cookies: { title: 'Nous utilisons des cookies', desc: 'RegenX utilise uniquement des cookies strictement necessaires (authentification) et des analytics anonymises heberges en Europe (PostHog EU). Aucun cookie publicitaire ou tiers.', learnMore: 'En savoir plus', accept: 'Accepter', decline: 'Refuser', privacy: 'Politique de confidentialite', legal: 'Mentions legales', gdpr: 'Droits RGPD' },
};

const en: Translation = {
  pricingPage: {
    back: 'Back',
    eyebrow: 'Pricing',
    titleLine1: 'Choose your level',
    titleLine2: 'of performance',
    subtitle: 'No commitment — Cancel anytime — Refund within 14 days',
    popular: 'Popular',
    perMonth: '/month',
    cta: 'Get started',
    legalNote: 'VAT not applicable, art. 293 B of the French Tax Code — No commitment — Refund within 14 days — GDPR compliant',
    plans: [
      { tagline: 'To start your transformation', features: ['AI Coach 2h/day', 'Basic training programs', 'Simple nutrition plans', 'Basic tracking', 'Mobile app included', 'GDPR compliant'] },
      { tagline: 'The complete premium experience', features: ['Unlimited 24/7 AI Coach', 'Personalized programs', 'Tailored nutrition plans', 'Advanced tracking', 'Mobile app included', 'Priority support', 'GDPR compliant'] },
      { tagline: 'For coaches & sports teams', features: ['Everything in Pro', 'Coach dashboard', 'Real-time team tracking', 'Performance reports', 'Dedicated 24/7 support', 'GDPR compliant'] },
    ],
    badges: [
      { label: 'GDPR compliant', sub: 'Hosted in Europe' },
      { label: 'No commitment', sub: 'Cancel anytime' },
      { label: 'Refund', sub: 'Within 14 days' },
      { label: 'Exclusive AI', sub: '100% personalized coach' },
    ],
  },
  nav: {
    features: 'Features',
    pricing: 'Pricing',
    testimonials: 'Testimonials',
    login: 'Log in',
    subscribe: 'Subscribe',
  },
  hero: {
    titleLine1: 'Your fitness coach',
    titleLine2: '100% personalized',
    desc: 'RegenX generates your custom training programs and nutrition plans to give you a unique, precise and evolving coaching experience. Our collaboration with Eric Favre, a leading brand present in more than 70 countries, brings our users the experience of a major player in international sports nutrition. An alliance of technological innovation, sports expertise and nutritional excellence, to transform your performance for good.',
    ctaStart: 'Start now',
    ctaFeatures: 'Features',
    badge1: '14-day refund',
    badge2: 'No commitment',
    badge3: 'GDPR compliant',
    partnersLabel: 'In partnership with — click the logos to discover our partners’ shops',
  },
  stats: {
    s1: 'Athletes supported · partner network (Eric Favre)',
    s2: 'AI-personalized programs',
    s3: 'Satisfied or refunded',
    s4: 'GDPR hosting & data',
  },
  features: {
    eyebrow: 'Features',
    title: 'Everything you need',
    items: [
      { title: 'Personalized AI Coach', desc: 'Your program adapts in real time to your goals, level and preferences thanks to AI.' },
      { title: 'Training Programs', desc: 'Automatically generated sessions: strength, cardio, HIIT, mobility at home or at the gym.' },
      { title: 'Nutrition Plans', desc: 'Balanced weekly menus with macros calculated from your profile and dietary restrictions.' },
      { title: 'Progress Tracking', desc: 'See your gains, training load and nutrition trends week after week.' },
      { title: 'iOS & Android Mobile App', desc: 'Access everything from your phone. Offline mode available to train anywhere.' },
      { title: '100% GDPR Data', desc: 'Hosted in Europe, end-to-end encryption. Your data belongs to you.' },
    ],
  },
  testimonials: {
    eyebrow: 'Testimonials',
    title: 'They transformed their bodies',
    items: [
      { role: 'Amateur runner', text: 'In 3 months with RegenX, I cut 8 minutes off my 10K. The AI coach adjusts my sessions every week.' },
      { role: 'Fitness coach', text: 'I use RegenX to build programs for my 6 clients. A huge time saver, and the results are there.' },
      { role: 'Mass gain', text: '+4 kg of muscle in 4 months. The nutrition plan is precise and the recipes are really good.' },
    ],
  },
  pricing: {
    eyebrow: 'Pricing',
    title: 'Simple & transparent',
    perMonth: '/month',
    subscribe: 'Subscribe',
    note: 'VAT not applicable, art. 293 B of the French Tax Code — No commitment — Refund within 14 days — GDPR compliant',
    plans: [
      { name: 'Starter', desc: 'To start your transformation', features: ['AI Coach 2h/day', 'Basic training programs', 'Simple nutrition plans', 'Basic progress tracking', 'Mobile app included'] },
      { name: 'Pro', desc: 'The complete premium experience', badge: 'Popular', features: ['Unlimited 24/7 AI Coach', 'Personalized training programs', 'Tailored nutrition plans', 'Advanced progress tracking', 'Priority support'] },
      { name: 'Team', desc: 'For coaches and sports teams', features: ['Everything in Pro', 'Coach dashboard', 'Real-time team tracking', 'Performance reports', 'Dedicated 24/7 support'] },
    ],
  },
  cta: {
    eyebrow: '★ Join the elite',
    title: 'Ready to start?',
    desc: 'Join the RegenX community and transform your body.',
    button: 'Subscribe now',
  },
  footer: {
    terms: 'Terms',
    privacy: 'Privacy',
    legal: 'Legal notice',
    contact: 'Contact',
    copyright: '© 2026 RegenX — Hosted in the EU — GDPR compliant',
  },
  register: {
    successEyebrow: 'Welcome',
    successTitle: 'Account created',
    successDesc: 'Check your email to activate your account.',
    successLogin: 'Log in',
    panelEyebrow: '★ Premium Club',
    panelTitleLine1: 'Join',
    panelTitleLine2: 'the elite.',
    panelDesc: 'Unlimited AI coach. Custom programs. Guaranteed results.',
    formEyebrow: 'Create an account',
    formTitle: 'Sign up',
    emailLabel: 'Email',
    emailPlaceholder: 'your@email.com',
    passwordLabel: 'Password',
    passwordPlaceholder: '8 characters minimum',
    submit: 'Create my account',
    submitting: 'Signing up…',
    alreadyMember: 'Already a member?',
    loginLink: 'Log in',
    termsPrefix: 'By creating an account, you accept our',
    termsLink: 'Terms',
  },
  cookies: { title: 'We use cookies', desc: 'RegenX only uses strictly necessary cookies (authentication) and anonymized analytics hosted in Europe (PostHog EU). No advertising or third-party cookies.', learnMore: 'Learn more', accept: 'Accept', decline: 'Decline', privacy: 'Privacy policy', legal: 'Legal notice', gdpr: 'GDPR rights' },
};

export const translations: Record<Lang, Translation> = { fr, en };

type LangContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translation;
};

const LangContext = createContext<LangContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');
  const router = useRouter();

  useEffect(() => {
    const stored = (typeof window !== 'undefined' && localStorage.getItem('regenx_lang')) as Lang | null;
    if (stored === 'fr' || stored === 'en') {
      setLangState(stored);
      document.documentElement.lang = stored;
    }
    // Keep the cookie in sync so server-rendered pages use the same language
    const effective: Lang = stored === 'en' ? 'en' : 'fr';
    const match = document.cookie.match(/(?:^|; )regenx_lang=(fr|en)/);
    const cookieLang = match ? match[1] : null;
    if (cookieLang !== effective) {
      writeLangCookie(effective);
      if (effective === 'en' || cookieLang === 'en') router.refresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    if (typeof window !== 'undefined') {
      localStorage.setItem('regenx_lang', l);
      document.documentElement.lang = l;
      writeLangCookie(l);
      router.refresh();
    }
  }

  const t = translations[lang];

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useTranslation must be used within LanguageProvider');
  return ctx;
}
