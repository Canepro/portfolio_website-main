'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { analytics } from '@/lib/analytics';
import { googleId, setGoogleConsent } from '@/lib/google-analytics';

const preference = 'portfolio-ga';
type Choice = 'allow' | 'decline';
type SaveState = 'saved' | 'session-only' | null;
type FocusTarget = 'change' | Choice | null;

function readChoice() {
  try {
    const value = localStorage.getItem(preference);
    if (value === 'allow' || value === 'decline') return value;
  } catch {
    // Storage is optional. No recorded consent means no Google requests.
  }
  return null;
}

function formatStatus(choice: Choice, saveState: SaveState) {
  const state = choice === 'allow' ? 'allowed' : 'declined';
  if (saveState === 'saved') return `Preference saved. Google Analytics cookies are ${state}.`;
  if (saveState === 'session-only') return `Google Analytics cookies are ${state} for this page.`;
  return `Google Analytics cookies are ${state}.`;
}

const init = {
  faro: false,
  custom: false,
};

export default function AppAnalytics() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<Choice | null>();
  const [editing, setEditing] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>(null);
  const [announcement, setAnnouncement] = useState('');
  const focusTargetRef = useRef<FocusTarget>(null);
  const changeButtonRef = useRef<HTMLButtonElement>(null);
  const allowButtonRef = useRef<HTMLButtonElement>(null);
  const declineButtonRef = useRef<HTMLButtonElement>(null);

  function choose(next: Choice) {
    let nextSaveState: SaveState = 'saved';
    try {
      localStorage.setItem(preference, next);
    } catch {
      // Keep the choice in memory for this page if storage is unavailable.
      nextSaveState = 'session-only';
    }
    setGoogleConsent(next === 'allow');
    setChoice(next);
    setEditing(false);
    setSaveState(nextSaveState);
    setAnnouncement(formatStatus(next, nextSaveState));
    focusTargetRef.current = 'change';
  }

  function openEditor() {
    setAnnouncement('');
    setSaveState(prev => (prev === 'saved' ? null : prev));
    setEditing(true);
    focusTargetRef.current = choice ?? 'allow';
  }

  function cancelEditing() {
    setEditing(false);
    focusTargetRef.current = 'change';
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
    function syncChoice() {
      const next = readChoice();
      setGoogleConsent(next === 'allow');
      setChoice(next);
      setEditing(false);
      setSaveState(null);
      setAnnouncement('');
    }

    if (!init.custom) {
      init.custom = true;
      analytics.initializeTracking();
    }
    if (googleId) syncChoice();

    function sync(event: StorageEvent) {
      if (googleId && (!event.key || event.key === preference)) syncChoice();
    }

    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      if (googleId) syncChoice();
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

  useEffect(() => {
    const target = focusTargetRef.current;
    if (!target) return;
    focusTargetRef.current = null;
    if (target === 'change') {
      changeButtonRef.current?.focus();
    } else if (target === 'allow') {
      allowButtonRef.current?.focus();
    } else {
      declineButtonRef.current?.focus();
    }
  }, [choice, editing]);

  if (!googleId || choice === undefined) return null;

  const showPrompt = choice === null || editing;

  return (
    <section
      aria-label="Google Analytics"
      className="border-t border-border text-sm"
      onKeyDown={event => {
        if (event.key === 'Escape' && editing && choice !== null) {
          event.preventDefault();
          cancelEditing();
        }
      }}
    >
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      {showPrompt ? (
        <div className="site-frame flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="max-w-xl text-muted-foreground" id="analytics-purpose">
            Allow Google Analytics cookies to measure visits, clicks, downloads, page speed and
            successful contact requests? Your message stays private.
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="analytics-purpose">
            {(['allow', 'decline'] as const).map(option => (
              <Button
                key={option}
                ref={option === 'allow' ? allowButtonRef : declineButtonRef}
                type="button"
                variant={choice === option ? 'default' : 'outline'}
                className="h-11 min-w-24"
                aria-pressed={choice === option}
                onClick={() => choose(option)}
              >
                {option === 'allow' ? 'Allow' : 'Decline'}
              </Button>
            ))}
            {editing && choice !== null && (
              <Button
                type="button"
                variant="ghost"
                className="h-11 px-4 text-muted-foreground hover:text-foreground"
                onClick={cancelEditing}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="site-frame flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4">
          <p className="text-muted-foreground">{formatStatus(choice, saveState)}</p>
          <Button
            ref={changeButtonRef}
            type="button"
            variant="outline"
            className="h-11 px-4"
            aria-label="Change Google Analytics cookie preference"
            onClick={openEditor}
          >
            Change
          </Button>
        </div>
      )}
      {choice === 'allow' && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${googleId}`}
          strategy="afterInteractive"
          referrerPolicy="no-referrer"
        />
      )}
    </section>
  );
}
