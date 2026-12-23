'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';

const HOME = {
  en: 'RegenX — AI Fitness Coach & Personalized Sports Nutrition',
  it: 'RegenX — Coach fitness IA e nutrizione sportiva personalizzata',
};

const TITLES: Record<string, { en: string; it: string }> = {
  '/login': { en: 'Log in', it: 'Accedi' },
  '/register': { en: 'Sign up', it: 'Registrazione' },
  '/pricing': { en: 'Pricing', it: 'Prezzi' },
  '/contact': { en: 'Contact', it: 'Contatti' },
  '/forgot-password': { en: 'Forgot password', it: 'Password dimenticata' },
  '/reset-password': { en: 'New password', it: 'Nuova password' },
  '/auth/confirm': { en: 'Confirmation', it: 'Conferma' },
  '/retractation': { en: 'Right of withdrawal', it: 'Diritto di recesso' },
  '/gdpr': { en: 'My GDPR rights', it: 'I miei diritti GDPR' },
  '/terms': { en: 'Terms of Use', it: 'Condizioni generali d’uso' },
  '/privacy': { en: 'Privacy Policy', it: 'Informativa sulla privacy' },
  '/mentions-legales': { en: 'Legal Notice', it: 'Note legali' },
  '/account': { en: 'My account', it: 'Il mio account' },
  '/dashboard': { en: 'Member area', it: 'Area membri' },
  '/dashboard/coach': { en: 'AI Coach', it: 'Coach IA' },
  '/dashboard/workouts': { en: 'Workouts', it: 'Allenamenti' },
  '/dashboard/nutrition': { en: 'Nutrition', it: 'Nutrizione' },
  '/dashboard/progress': { en: 'My Progress', it: 'I miei progressi' },
  '/dashboard/onboarding': { en: 'My fitness profile', it: 'Il mio profilo sportivo' },
};

/** Browser tab title in English / Italian. In French the server title (used by Google) is left as is. */
export function PageTitle() {
  const { lang } = useTranslation();
  const pathname = usePathname();

  useEffect(() => {
    if (lang === 'fr') return;
    const page = TITLES[pathname];
    const wanted = page ? `${page[lang]} | RegenX` : HOME[lang];
    let original = document.title;
    const apply = () => {
      if (document.title === wanted) return;
      original = document.title;
      document.title = wanted;
    };
    apply();
    // Next.js can set the server title again after a navigation
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      if (document.title === wanted) document.title = original;
    };
  }, [lang, pathname]);

  return null;
}
