const MEASUREMENT_ID = 'G-VEPY05EEQX';
const STORAGE_KEY = 'asterisk-analytics-consent-v1';
type Choice = 'granted' | 'denied';
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  asteriskAnalyticsInitialized?: boolean;
  'ga-disable-G-VEPY05EEQX'?: boolean;
};
let consent: Choice = 'denied';
let configured = false;
const confirmedRequests = new Set<string>();

function storedChoice(): Choice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch { return null; }
}

function sourcePage() {
  return document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href
    ? new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href).pathname
    : '/';
}

function pageLocation() {
  const location = new URL(sourcePage(), window.location.origin);
  // Only acquisition parameters: never forward arbitrary queries or fragments.
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content']) {
    const value = new URLSearchParams(window.location.search).get(key);
    if (value && /^[a-zA-Z0-9_-]{1,100}$/.test(value)) location.searchParams.set(key, value);
  }
  return location.href;
}

function emit(name: string, buttonLocation: string) {
  if (consent !== 'granted' || !configured) return;
  (window as AnalyticsWindow).gtag?.('event', name, {
    source_page: sourcePage(), button_location: buttonLocation,
  });
}

// Call only after the commercial submission provider confirms success.
// The opaque request token is used locally for deduplication, never sent to GA.
export function trackConfirmedLead(requestToken: string) {
  if (consent !== 'granted' || confirmedRequests.has(requestToken)) return;
  confirmedRequests.add(requestToken);
  emit('generate_lead', 'contact_form');
}

export function initializeAnalytics() {
  const win = window as AnalyticsWindow;
  if (win.asteriskAnalyticsInitialized) return;
  win.asteriskAnalyticsInitialized = true;
  win.dataLayer = win.dataLayer || [];
  win.gtag = function () { win.dataLayer!.push(arguments); };
  win.gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  win.gtag('set', 'ads_data_redaction', true);

  const panel = document.querySelector<HTMLElement>('[data-consent-panel]')!;
  const status = document.querySelector<HTMLElement>('[data-consent-status]')!;
  function start() {
    if (configured) return;
    configured = true;
    win['ga-disable-G-VEPY05EEQX'] = false;
    win.gtag!('consent', 'update', { analytics_storage: 'granted' });
    win.gtag!('js', new Date());
    let referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch { /* no referrer */ }
    win.gtag!('config', MEASUREMENT_ID, {
      send_page_view: true,
      page_location: pageLocation(), page_referrer: referrer,
      allow_google_signals: false, allow_ad_personalization_signals: false,
    });
    const script = document.createElement('script');
    script.id = 'asterisk-ga4';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    document.head.append(script);
  }
  function choose(value: Choice) {
    const wasConfigured = configured;
    consent = value;
    try { localStorage.setItem(STORAGE_KEY, value); } catch { /* choice applies to this page */ }
    panel.hidden = true;
    if (value === 'granted') start();
    else {
      win['ga-disable-G-VEPY05EEQX'] = true;
      // Remove GA cookies for both host-only and parent-domain scopes.
      const domains = window.location.hostname.split('.');
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (name !== '_ga' && !name.startsWith('_ga_')) continue;
        const expired = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
        document.cookie = expired;
        for (let index = 0; index < domains.length - 1; index++) {
          document.cookie = `${expired}; domain=${domains.slice(index).join('.')}`;
        }
      }
      // Unload the Google runtime: basic mode must not retain cookieless tracking.
      if (wasConfigured) window.location.reload();
    }
  }
  document.querySelector('[data-consent-accept]')!.addEventListener('click', () => choose('granted'));
  document.querySelector('[data-consent-reject]')!.addEventListener('click', () => choose('denied'));
  document.querySelector('[data-consent-preferences]')!.addEventListener('click', () => {
    status.textContent = consent === 'granted' ? 'Actualmente: analítica autorizada.' : 'Actualmente: analítica desactivada.';
    panel.hidden = false;
    panel.querySelector<HTMLButtonElement>('button')?.focus();
  });
  consent = storedChoice() || 'denied';
  panel.hidden = storedChoice() !== null;
  if (consent === 'granted') start();

  document.addEventListener('click', (event) => {
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!anchor || consent !== 'granted') return;
    const destination = new URL(anchor.href, window.location.href);
    const section = anchor.closest('section');
    const location = anchor.closest('footer') ? 'footer'
      : anchor.closest('nav') ? 'navigation'
      : section?.id === 'asterisksuite' ? 'asterisksuite_section'
      : section?.id === 'contacto' ? 'contact_section'
      : section ? 'page_section' : 'floating_button';
    if (['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(destination.hostname)) emit('whatsapp_click', location);
    if (destination.hostname === 'docs.asterisksuite.cloud') emit('documentation_click', location);
    const isErpPage = destination.origin === window.location.origin && destination.pathname.replace(/\/+$/, '') === '/asterisksuite';
    if (anchor.dataset.analyticsErp === 'true' || isErpPage || (destination.origin === window.location.origin && destination.hash === '#asterisksuite')) emit('asterisksuite_click', location);
  });
}
