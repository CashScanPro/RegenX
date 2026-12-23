'use client';

import { useEffect, useState } from 'react';
import { Download, X, Share } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const GOLD = '#C8922A';
const DISMISS_KEY = 'regenx_install_dismissed';

const COPY = {
  fr: {
    install: 'Installer l’application',
    iosTitle: 'Installer RegenX sur ton iPhone',
    iosStep: 'Appuie sur Partager puis « Sur l’écran d’accueil ».',
    close: 'Fermer',
  },
  en: {
    install: 'Install the app',
    iosTitle: 'Install RegenX on your iPhone',
    iosStep: 'Tap Share, then “Add to Home Screen”.',
    close: 'Close',
  },
  it: {
    install: 'Installa l’app',
    iosTitle: 'Installa RegenX sul tuo iPhone',
    iosStep: 'Tocca Condividi, poi «Aggiungi alla schermata Home».',
    close: 'Chiudi',
  },
};

/** Floating "Install the app" button (Android / Chrome / Edge) and iPhone instructions (Safari). */
export function InstallAppButton() {
  const { lang } = useTranslation();
  const c = COPY[lang];
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIos, setShowIos] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      const dismissed = localStorage.getItem(DISMISS_KEY) === '1';
      if (standalone || dismissed) return;
    } catch {
      // ignore
    }
    setHidden(false);

    const ua = navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    if (isIos) setShowIos(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  function dismiss() {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice.catch(() => null);
    setDeferred(null);
    if (choice?.outcome === 'accepted') setHidden(true);
  }

  if (hidden || (!deferred && !showIos)) return null;

  const pill: React.CSSProperties = {
    position: 'fixed',
    right: '16px',
    bottom: '16px',
    zIndex: 45,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(12,11,9,0.95)',
    border: '1px solid ' + GOLD,
    borderRadius: '999px',
    padding: '0.55rem 0.6rem 0.55rem 1rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    color: '#F2E8D2',
    fontSize: '0.85rem',
    fontFamily: "'Jost', sans-serif",
    maxWidth: 'calc(100vw - 32px)',
  };

  return (
    <div style={pill} role="region" aria-label={c.install}>
      {deferred ? (
        <button type="button" onClick={install} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: GOLD, fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', padding: 0 }}>
          <Download style={{ width: '16px', height: '16px' }} /> {c.install}
        </button>
      ) : (
        <button type="button" onClick={() => setIosOpen(!iosOpen)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: GOLD, fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', padding: 0, textAlign: 'left' }}>
          <Share style={{ width: '16px', height: '16px', flexShrink: 0 }} />
          <span>
            {iosOpen ? (
              <>
                <strong style={{ display: 'block' }}>{c.iosTitle}</strong>
                <span style={{ color: '#F2E8D2', fontWeight: 400 }}>{c.iosStep}</span>
              </>
            ) : (
              c.install
            )}
          </span>
        </button>
      )}
      <button type="button" onClick={dismiss} aria-label={c.close} style={{ background: 'none', border: 'none', color: 'rgba(242,232,210,0.6)', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}>
        <X style={{ width: '15px', height: '15px' }} />
      </button>
    </div>
  );
}
