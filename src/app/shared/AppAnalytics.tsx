'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { analytics } from '@/lib/analytics';
import { googleId, setGoogleConsent } from '@/lib/google-analytics';

const preference = 'portfolio-ga';
type Choice = 'allow' | 'decline';

function readChoice() {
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
  const [choice, setChoice] = useState<Choice | null>();

  function applyChoice(next: Choice | null) {
    setGoogleConsent(next === 'allow');
    setChoice(next);
  }

  function choose(next: Choice) {
    try {
      localStorage.setItem(preference, next);
    } catch {
      // Keep the choice in memory for this page if storage is unavailable.
    }
    applyChoice(next);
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
    if (!init.custom) {
      init.custom = true;
      analytics.initializeTracking();
    }
    if (googleId) applyChoice(readChoice());

    function sync(event: StorageEvent) {
      if (googleId && (!event.key || event.key === preference)) applyChoice(readChoice());
    }

    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      if (googleId) applyChoice(readChoice());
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
    if (pathname) analytics.trackPageView(pathname, document.title);
  }, [pathname, choice]);

  if (!googleId || choice === undefined) return null;

  return (
    <section aria-label="Google Analytics" className="border-t border-border text-sm">
      <div className="site-frame flex flex-wrap items-center justify-between gap-4 py-5">
        <p className="max-w-xl text-muted-foreground" id="analytics-purpose">
          Allow Google Analytics cookies to measure visits, clicks, downloads, page speed and
          successful contact requests? Your message stays private.
        </p>
        <div className="flex gap-2" role="group" aria-labelledby="analytics-purpose">
          {(['allow', 'decline'] as const).map(option => (
            <Button
              key={option}
              type="button"
              variant="outline"
              className="h-11 min-w-24 underline-offset-4 aria-pressed:border-ring aria-pressed:text-ring aria-pressed:underline"
              aria-pressed={choice === option}
              onClick={() => choose(option)}
            >
              {option === 'allow' ? 'Allow' : 'Decline'}
            </Button>
          ))}
        </div>
      </div>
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
