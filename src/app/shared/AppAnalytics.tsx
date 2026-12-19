'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

import GoogleConsentBar, {
  type ConsentChoice,
  type ConsentSaveState,
} from '@/app/shared/GoogleConsentBar';
import { analytics } from '@/lib/analytics';
import { googleId, setGoogleConsent } from '@/lib/google-analytics';

const preference = 'portfolio-ga';

function readChoice(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(preference);
    if (value === 'allow' || value === 'decline') return value;
  } catch {
    // Storage is optional. No recorded consent means no Google requests.
  }
  return null;
}

const init = {
  faro: false,
  custom: false,
};

export default function AppAnalytics() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<ConsentChoice | null>();
  const [editing, setEditing] = useState(false);
  const [saveState, setSaveState] = useState<ConsentSaveState>(null);
  const sessionChoiceRef = useRef<ConsentChoice | null>(null);

  function choose(next: ConsentChoice) {
    let nextSaveState: ConsentSaveState = 'saved';
    try {
      localStorage.setItem(preference, next);
    } catch {
      // Keep the choice in memory for this visit if storage is unavailable.
      nextSaveState = 'session-only';
    }
    sessionChoiceRef.current = nextSaveState === 'session-only' ? next : null;
    setGoogleConsent(next === 'allow');
    setChoice(next);
    setEditing(false);
    setSaveState(nextSaveState);
  }

  function openEditor() {
    setSaveState(prev => (prev === 'saved' ? null : prev));
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
  }

  // 1) Grafana Faro init (once)
  useEffect(() => {
    if (init.faro) return;
    init.faro = true;

    // Don't emit noisy console errors outside real production (local dev, deploy previews, etc.).
    // This keeps the UI clean while still allowing Faro in the final deployed site.
    if (typeof window !== 'undefined' && window.location.hostname !== 'vincent-mogah.netlify.app') {
      return;
    }

    import('@grafana/faro-web-sdk')
      .then(({ getWebInstrumentations, initializeFaro }) => {
        import('@grafana/faro-web-tracing').then(({ TracingInstrumentation }) => {
          try {
            const faroUrl = process.env.NEXT_PUBLIC_FARO_URL;
            if (!faroUrl || typeof faroUrl !== 'string' || faroUrl.trim() === '') return;
            try {
              const parsed = new URL(faroUrl);
              if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;
            } catch {
              return;
            }

            initializeFaro({
              url: faroUrl,
              app: { name: 'Portfolio', version: '1.0.0', environment: 'production' },
              sessionTracking: { samplingRate: 1, persistent: true },
              instrumentations: [...getWebInstrumentations(), new TracingInstrumentation()],
            });
          } catch {
            // Best-effort only; do not break page rendering.
          }
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function syncChoice(next: ConsentChoice | null, nextSaveState: ConsentSaveState = null) {
      setGoogleConsent(next === 'allow');
      setChoice(next);
      setEditing(false);
      setSaveState(nextSaveState);
    }

    if (!init.custom) {
      init.custom = true;
      analytics.initializeTracking();
    }
    if (googleId) syncChoice(readChoice());

    function sync(event: StorageEvent) {
      if (googleId && (!event.key || event.key === preference)) {
        sessionChoiceRef.current = null;
        syncChoice(readChoice());
      }
    }

    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      if (googleId) {
        if (sessionChoiceRef.current !== null) {
          syncChoice(sessionChoiceRef.current, 'session-only');
        } else {
          syncChoice(readChoice());
        }
      }
      analytics.trackPageView(location.pathname, document.title, true);
    }

    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  useEffect(() => {
    setSaveState(prev => (prev === 'saved' ? null : prev));
    setEditing(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname) analytics.trackPageView(pathname, document.title);
  }, [pathname, choice]);

  if (!googleId || choice === undefined) return null;

  return (
    <>
      <GoogleConsentBar
        choice={choice}
        editing={editing}
        saveState={saveState}
        onChoose={choose}
        onEdit={openEditor}
        onCancel={cancelEditing}
      />
      {choice === 'allow' && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${googleId}`}
          strategy="afterInteractive"
          referrerPolicy="no-referrer"
        />
      )}
    </>
  );
}
