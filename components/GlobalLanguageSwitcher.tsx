'use client';

import { usePathname } from 'next/navigation';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

/** FR / EN / IT button at the top right of every page. The home page already has it in its menu. */
export function GlobalLanguageSwitcher() {
  const pathname = usePathname();
  if (pathname === '/') return null;

  return (
    <div className="rx-lang-global">
      <LanguageSwitcher />
    </div>
  );
}
