import { cookies } from 'next/headers';
import type { Lang } from './i18n';

/** Language for server components, read from the cookie set by LanguageProvider. French is the default. */
export function getServerLang(): Lang {
  return cookies().get('regenx_lang')?.value === 'en' ? 'en' : 'fr';
}
