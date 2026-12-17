import { CURRENCIES, LANGS, cheapest, getCities, getDeals, getSettings, safeLink, saveSettings } from './shared.js';
import { LANG_NAMES, STRINGS } from './strings.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
/** How many flights fit in the popup (Chrome caps it at 600 px high). */
const SHOWN = 7;
const UTM = 'utm_source=chrome-extension&utm_medium=extension&utm_campaign=deals-popup';

let settings;
let t = STRINGS.en;

function applyText() {
  t = STRINGS[settings.lang];
  document.documentElement.lang = settings.lang;
  $('gear').title = t.settings;
  $('gear').setAttribute('aria-label', t.settings);
  $('l-from').textContent = t.from;
  $('l-lang').textContent = t.lang;
  $('l-currency').textContent = t.currency;
  $('done').textContent = t.done;
  $('search').textContent = t.search;
  $('note').textContent = t.note;
  const search = new URL('https://go.cheapasiaflights.com/');
  if (settings.from) search.searchParams.set('origin_iata', settings.from);
  $('search').href = search.href;
  $('hint').replaceChildren(t.hint + ' ', el('button', { type: 'button', textContent: t.pick, onclick: () => toggleSettings(true) }));
  $('hint').hidden = !!settings.from;
}

async function fillSettings() {
  $('lang').replaceChildren(...LANGS.map((code) => el('option', { value: code, textContent: LANG_NAMES[code], selected: code === settings.lang })));
  $('currency').replaceChildren(
    el('option', { value: '', textContent: t.currencyDefault, selected: !settings.currency }),
    ...CURRENCIES.map((code) => el('option', { value: code, textContent: code.toUpperCase(), selected: code === settings.currency })),
  );
  const cities = await getCities(settings.lang);
  $('from').replaceChildren(
    el('option', { value: '', textContent: t.today, selected: !settings.from }),
    ...cities.map((c) => el('option', { value: c.code, textContent: `${c.name}${c.country ? `, ${c.country}` : ''} (${c.code})`, selected: c.code === settings.from })),
  );
}

function toggleSettings(open = $('settings').hidden) {
  $('settings').hidden = !open;
  $('gear').setAttribute('aria-expanded', String(open));
  if (open) fillSettings();
}

function showLoading() {
  $('status').hidden = true;
  $('list').replaceChildren(...Array.from({ length: 5 }, () => el('li', { className: 'skeleton' })));
}

async function showDeals(force = false) {
  showLoading();
  let data;
  try {
    data = await getDeals(settings, { force });
  } catch {
    $('list').replaceChildren();
    $('status').replaceChildren(t.error, el('br'), el('button', { type: 'button', className: 'primary', textContent: t.retry, onclick: () => showDeals(true) }));
    $('status').hidden = false;
    return;
  }
  $('title').textContent = data.title || 'Asia Flight Deals';
  const items = data.items.map((item) => ({ ...item, href: safeLink(item.href) })).filter((item) => item.href).slice(0, SHOWN);
  $('list').replaceChildren(
    ...items.map((item) =>
      el(
        'li',
        {},
        el(
          'a',
          { href: item.href, target: '_blank', rel: item.href.startsWith('https://go.') ? 'noopener sponsored' : 'noopener' },
          el('span', { className: 'route' }, el('b', { textContent: item.label }), el('small', { textContent: item.facts })),
          el('span', { className: 'price', textContent: item.price }),
        ),
      ),
    ),
  );
  $('status').textContent = items.length ? '' : data.empty || t.empty;
  $('status').hidden = !!items.length;
  const more = safeLink(data.more?.href || '');
  $('more').hidden = !more;
  if (more) {
    $('more').href = more;
    $('more').textContent = `${data.more.label} →`;
  }
  // What the user has now seen: the background check compares new prices with this.
  await chrome.storage.local.set({ seen: { key: `${settings.from}|${settings.currency}`, price: cheapest(data) } });
}

$('gear').addEventListener('click', () => toggleSettings());
$('lang').addEventListener('change', async () => {
  settings.lang = $('lang').value;
  applyText();
  await fillSettings();
});
$('settings').addEventListener('submit', async (event) => {
  event.preventDefault();
  settings = { from: $('from').value, lang: $('lang').value, currency: $('currency').value };
  await saveSettings(settings);
  applyText();
  toggleSettings(false);
  showDeals();
});

settings = await getSettings();
applyText();
$('more').href = `https://cheapasiaflights.com/deals/?${UTM}`;
chrome.action?.setBadgeText({ text: '' });
showDeals();
