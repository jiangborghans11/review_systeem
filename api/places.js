// GET /api/places?q=… → up to five business suggestions from Google for the restaurant field on /plan.
// Google Places API (New), Autocomplete, billed per request. Needs GOOGLE_PLACES_KEY in the environment;
// without it this route answers 503 and the planner keeps its plain text field.
const { json } = require('./_google');

const KEY = process.env.GOOGLE_PLACES_KEY || '';
const OWN_HOST = /(^|\.)socialwave-agency\.nl$|\.vercel\.app$|^localhost$|^127\.0\.0\.1$/;
const BUSINESS = ['establishment', 'point_of_interest'];
const FOOD = ['restaurant', 'food', 'cafe', 'bar', 'meal_takeaway', 'bakery'];
const has = (types, list) => list.some(t => types.includes(t));

// A brake per warm instance, best effort. The hard limit is the daily quota set on the key in Google Cloud.
const seen = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (seen.get(ip) || []).filter(t => now - t < 5 * 60000);
  list.push(now);
  if (seen.size > 5000) seen.clear();
  seen.set(ip, list);
  return list.length > 60;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return json(res, 405, { error: 'method_not_allowed' });
  if (!KEY) return json(res, 503, { error: 'not_configured' });

  // Only our own pages may ask.
  let host = '';
  try { host = new URL(req.headers.origin || req.headers.referer || '').hostname; } catch (e) { /* no header */ }
  if (req.headers['sec-fetch-site'] !== 'same-origin' && !OWN_HOST.test(host)) return json(res, 403, { error: 'forbidden' });

  let q = '';
  try { q = new URL(req.url, 'http://local').searchParams.get('q') || ''; } catch (e) { /* malformed */ }
  q = q.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (q.length < 3) return json(res, 200, { ok: true, places: [] });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return json(res, 429, { error: 'slow_down' });

  try {
    const r = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY },
      body: JSON.stringify({ input: q, includedRegionCodes: ['nl', 'be'], languageCode: 'nl' })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('[places]', r.status, (data.error && data.error.message) || '');
      return json(res, 502, { error: 'places_unavailable' });
    }
    // Businesses only (no streets or towns), places that serve food first.
    const places = (data.suggestions || [])
      .map(s => s.placePrediction)
      .filter(p => p && p.placeId && has(p.types || [], BUSINESS))
      .map(p => {
        const f = p.structuredFormat || {};
        const name = (f.mainText && f.mainText.text) || (p.text && p.text.text) || '';
        const sub = (f.secondaryText && f.secondaryText.text) || '';
        return { id: p.placeId, name: name.slice(0, 120), sub: sub.slice(0, 160), food: has(p.types || [], FOOD) };
      })
      .filter(p => p.name)
      .sort((a, b) => Number(b.food) - Number(a.food))
      .slice(0, 5)
      .map(({ id, name, sub }) => ({ id, name, sub }));
    json(res, 200, { ok: true, places });
  } catch (e) {
    console.error('[places]', e.message);
    json(res, 502, { error: 'places_unavailable' });
  }
};
