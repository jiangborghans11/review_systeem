// The second call of the free review campaign (SW Restaurants): results, and what comes next.
//   GET  /api/call2?c=<code>          → the first five working days with free times, from two days after the last mail
//   POST /api/call2 { c, start }      → puts it in the calendar (or moves it) and invites the restaurant
// The link code of the restaurant is the key: the edge function `sw-restaurants` says who it is and what was agreed.
const crypto = require('crypto');
const { getIcsBusy } = require('./_ics');
const { cfg, gapi, computeSlots, getBusy, getHolidays, zonedToUtc, utcToZoned, json, readBody, clean } = require('./_google');

const ENDPOINT = process.env.SW_RESTAURANTS_URL || 'https://urlpudzyeumiunaireeh.supabase.co/functions/v1/sw-restaurants';
const CODE_RE = /^[A-Za-z0-9_-]{40,64}$/;
const MINUTES = 45;
const DAYS = [100, 150, 200, 300, 450, 650, 900, 1250, 1650, 2100, 2600, 3000, 3300, 3350]; // = sw-restaurants/planning.js

async function portal(action, code, extra) {
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ side: 'portal', action, code }, extra)) });
  return r.json();
}
// Two days after the last mail, so the results are in. A weekend is skipped by the opening hours themselves.
function firstDay(campaign) {
  const n = campaign.list && campaign.list.ready || campaign.agreed.ready;
  let left = n, days = 0;
  while (left > 0 && days < DAYS.length) left -= DAYS[days++];
  return new Date(Date.parse(campaign.start + 'T12:00:00Z') + (days + 1) * 864e5).toISOString().slice(0, 10);
}
async function freeDays(from) {
  const now = new Date(), t = utcToZoned(now);
  const horizonDays = Math.max(0, Math.round((Date.parse(from) - Date.UTC(t.y, t.m - 1, t.d)) / 864e5)) + 10;
  const begin = new Date(Math.max(now.getTime(), Date.parse(from + 'T00:00:00Z') - 864e5));
  const e = new Date(Date.UTC(t.y, t.m - 1, t.d + horizonDays + 1));
  const end = zonedToUtc(e.getUTCFullYear(), e.getUTCMonth() + 1, e.getUTCDate(), 0);
  const [google, icloud, holidays] = await Promise.all([getBusy(begin, end), getIcsBusy(begin, end), getHolidays(begin, end)]);
  return computeSlots({ now, busy: google.concat(icloud), holidays, rules: Object.assign({}, cfg, { duration: MINUTES, step: 30, horizonDays }) })
    .filter(d => d.date >= from && d.slots.length).slice(0, 5);
}

module.exports = async (req, res) => {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'method_not_allowed' });
  if (!cfg.ready) return json(res, 503, { error: 'not_configured' });
  const b = req.method === 'POST' ? await readBody(req) : { c: new URL(req.url, 'http://x').searchParams.get('c') };
  const code = String(b.c || '');
  if (!CODE_RE.test(code)) return json(res, 400, { error: 'invalid_input' });
  try {
    const p = await portal('open', code);
    if (!p.ok) return json(res, 404, { error: 'unknown' });
    const camp = p.campaign;
    if (!camp || !camp.agreed || !camp.start) return json(res, 409, { error: 'not_agreed' });
    const days = await freeDays(firstDay(camp));
    if (req.method === 'GET') return json(res, 200, { minutes: MINUTES, days });

    const start = new Date(b.start);
    if (isNaN(start)) return json(res, 400, { error: 'invalid_input' });
    const iso = start.toISOString();
    if (!days.some(d => d.slots.includes(iso))) return json(res, 409, { error: 'slot_taken' });

    const name = clean(p.name, 120), who = clean(p.details.contact_name, 120), email = clean(p.details.email, 200);
    const base = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(cfg.calendarId) + '/events';
    const time = { start: { dateTime: iso, timeZone: cfg.tz }, end: { dateTime: new Date(start.getTime() + MINUTES * 60000).toISOString(), timeZone: cfg.tz } };
    // An appointment made earlier through this page is moved instead of doubled. It is found by the restaurant's id.
    const have = await gapi('GET', base + '?singleEvents=true&maxResults=5&timeMin=' + encodeURIComponent(new Date().toISOString()) +
      '&privateExtendedProperty=' + encodeURIComponent('sw_rest=' + p.id));
    const old = (have.items || []).find(e => e.status !== 'cancelled');
    let ev;
    if (old) ev = await gapi('PATCH', base + '/' + encodeURIComponent(old.id) + '?sendUpdates=all', time);
    else {
      ev = await gapi('POST', base + '?conferenceDataVersion=1&sendUpdates=all', Object.assign({
        summary: 'Resultaten campagne: ' + name + ' × Social Wave', // not "Kennismaking …": the lead engine reads those as an intake
        description: 'We bekijken samen wat de reviewcampagne heeft opgeleverd en bespreken het vervolg.\n\nRestaurant: ' + name + '\nNaam: ' + who + '\nTelefoon: ' + (clean(p.details.phone, 40) || '-'),
        attendees: [{ email, displayName: who }],
        reminders: { useDefault: true },
        guestsCanModify: false,
        guestsCanInviteOthers: false,
        extendedProperties: { private: { sw_rest: p.id, sw_kind: 'call2' } },
        conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: 'hangoutsMeet' } } }
      }, time));
    }
    let saved = await portal('call2', code, { start: iso }).catch(() => ({}));
    if (!saved.ok) saved = await portal('call2', code, { start: iso }); // once more: "Inleveren" needs it
    if (!saved.ok) console.error('[call2] saving', saved.reason);
    json(res, 200, { ok: true, start: iso, meet: ev.hangoutLink || null, email });
  } catch (e) {
    console.error('[call2]', e.message);
    json(res, 502, { error: 'calendar_unavailable' });
  }
};
module.exports.firstDay = firstDay;
