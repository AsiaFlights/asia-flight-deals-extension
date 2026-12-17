// Every three hours: check the deals and mark the icon "↓" when the cheapest flight is cheaper than the last one shown.
import { cheapest, getDeals, getSettings } from './shared.js';

const CHECK = 'check-deals';

async function schedule() {
  if (!(await chrome.alarms.get(CHECK))) await chrome.alarms.create(CHECK, { periodInMinutes: 180, delayInMinutes: 1 });
}
chrome.runtime.onInstalled.addListener(schedule);
chrome.runtime.onStartup.addListener(schedule);

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== CHECK) return;
  const settings = await getSettings();
  const data = await getDeals(settings, { force: true }).catch(() => null);
  const { seen } = await chrome.storage.local.get('seen');
  const now = cheapest(data);
  const key = `${settings.from}|${settings.currency}`;
  if (Number.isFinite(now) && seen?.key === key && now < seen.price) {
    await chrome.action.setBadgeBackgroundColor({ color: '#f91925' });
    await chrome.action.setBadgeText({ text: '↓' });
  }
});
