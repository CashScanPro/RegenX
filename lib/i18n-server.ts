import { cookies } from 'next/headers';
import type { Lang } from './i18n';

/** Language for server components, read from the cookie set by LanguageProvider. French is the default. */
export async function getServerLang(): Promise<Lang> {
  const value = (await cookies()).get('regenx_lang')?.value;
  return value === 'en' || value === 'it' ? value : 'fr';
}
