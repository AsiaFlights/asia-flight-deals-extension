// Asia Flight Deals: settings, cached deals and the requests to cheapasiaflights.com (the only server it talks to).
export const API = 'https://cheapasiaflights.com';
export const LANGS = ['en', 'es', 'th', 'vi', 'id', 'ms'];
export const CURRENCIES = ['usd', 'eur', 'gbp', 'aud', 'sgd', 'thb', 'vnd', 'idr', 'myr', 'php'];
const FRESH = 30 * 60 * 1000;
const CITIES_FRESH = 24 * 60 * 60 * 1000;

/** The browser's language if the deals come in it, else English. */
export function defaultLang() {
  const ui = (globalThis.chrome?.i18n?.getUILanguage?.() || navigator.language || 'en').slice(0, 2).toLowerCase();
  return LANGS.includes(ui) ? ui : 'en';
}

export async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  const s = settings || {};
  return {
    from: /^[A-Z]{3}$/.test(s.from || '') ? s.from : '',
    lang: LANGS.includes(s.lang) ? s.lang : defaultLang(),
    currency: CURRENCIES.includes(s.currency) ? s.currency : '',
  };
}

export const saveSettings = (settings) => chrome.storage.local.set({ settings });

const dealsUrl = (s) => {
  const q = new URLSearchParams({ lang: s.lang, from: s.from, source: 'chrome' });
  if (s.currency) q.set('currency', s.currency);
  return `${API}/api/widget/deals.json?${q}`;
};

/** Deals for these settings: the cached copy if it is fresh, else a new one (the old copy if the request fails). */
export async function getDeals(s, { force = false } = {}) {
  const url = dealsUrl(s);
  const { deals } = await chrome.storage.local.get('deals');
  if (!force && deals?.url === url && Date.now() - deals.time < FRESH) return deals.data;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    if (!Array.isArray(data.items)) throw new Error('bad data');
    await chrome.storage.local.set({ deals: { url, time: Date.now(), data } });
    return data;
  } catch (error) {
    if (deals?.url === url) return deals.data;
    throw error;
  }
}

/** Cities to fly from, in a language, cached for a day. */
export async function getCities(lang) {
  const { cities } = await chrome.storage.local.get('cities');
  if (cities?.lang === lang && Date.now() - cities.time < CITIES_FRESH) return cities.list;
  try {
    const res = await fetch(`${API}/api/widget/cities.json?lang=${lang}`);
    const list = (await res.json()).cities.filter((c) => /^[A-Z]{3}$/.test(c.code));
    await chrome.storage.local.set({ cities: { lang, time: Date.now(), list } });
    return list;
  } catch {
    return cities?.list || [];
  }
}

/** Only links to our own site and search are opened. */
export function safeLink(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && ['cheapasiaflights.com', 'www.cheapasiaflights.com', 'go.cheapasiaflights.com'].includes(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

/** Cheapest price in a list, to notice when it drops. */
export const cheapest = (data) => Math.min(...(data?.items || []).map((i) => i.amount).filter((n) => typeof n === 'number'));
