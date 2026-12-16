// This tag belongs to the public portfolio. Deploy previews must never send traffic to it.
const id = process.env.NEXT_PUBLIC_GA_ID?.trim();
export const googleId =
  typeof window !== 'undefined' &&
  window.location.origin === 'https://portfolio.canepro.me' &&
  id &&
  /^G-[A-Z0-9]+$/.test(id) &&
  id !== 'G-XXXXXXXXXX'
    ? id
    : null;

type TagWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
  [flag: `ga-disable-${string}`]: boolean | undefined;
};

let enabled = false;
let configured = false;

export function setGoogleConsent(allow: boolean) {
  if (!googleId || enabled === allow) return;
  const browser = window as TagWindow;
  enabled = allow;
  browser[`ga-disable-${googleId}`] = !allow;

  if (!allow) {
    browser.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    // Only expire the host-only cookies created by this portfolio.
    try {
      for (const name of ['_ga', `_ga_${googleId.slice(2)}`]) {
        document.cookie = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
      }
    } catch {
      // A browser that blocks cookies can still opt out.
    }
    return;
  }

  if (configured) {
    browser.gtag?.('consent', 'update', { analytics_storage: 'granted' });
    return;
  }

  // Install Google's queue synchronously, before React requests the external script.
  const queue = (browser.dataLayer ??= []);
  browser.gtag = function () {
    queue.push(arguments);
  };
  browser.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  browser.gtag('js', new Date());
  browser.gtag('config', googleId, {
    // Disable automatic history views and form collection on the web stream as well.
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: 'none',
    page_location: location.origin + location.pathname,
    page_referrer: '',
  });
  configured = true;
}

export function googleEvent(name: string, parameters: Record<string, unknown>) {
  if (!enabled) return false;
  const browser = window as TagWindow;
  if (!browser.gtag) return false;
  try {
    browser.gtag('event', name, {
      ...parameters,
      // Search terms and fragments must stay out of analytics.
      page_location: location.origin + location.pathname,
      page_referrer: '',
    });
    return true;
  } catch {
    // A blocked tag must not turn successful contact delivery into an error.
    return false;
  }
}
