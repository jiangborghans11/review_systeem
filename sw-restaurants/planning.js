/* The fixed sending schedule of the free review campaign, shared by the overview (/sw-restaurants) and the
   restaurant's own page. A formula, no AI: how many mails go out per day while the sending address warms up. */
(() => {
  const DAYS = [100, 150, 200, 300, 450, 650, 900, 1250, 1650, 2100, 2600, 3000, 3300, 3350]; // 14 days, 20.000 mails
  const MIN = 3000, MAX = DAYS.reduce((a, b) => a + b, 0);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const free = (d) => d.getDay() === 0 || d.getDay() === 6 || ['1-1', '25-12', '26-12'].includes(`${d.getDate()}-${d.getMonth() + 1}`);
  const workday = (d) => { while (free(d)) d = add(d, 1); return d; };
  // the first day we can send: three working days to make the mail and set it up
  function firstStart(from = new Date()) {
    let d = add(from, 0);
    for (let i = 0; i < 3; i++) d = workday(add(d, 1));
    return iso(d);
  }
  function make(guests, start = firstStart()) {
    let left = Math.min(guests, MAX), sum = 0;
    const s = parse(start), days = [];
    for (let i = 0; left > 0; i++) {
      const n = Math.min(DAYS[i], left);
      left -= n; sum += n; days.push({ date: iso(add(s, i)), n, sum });
    }
    const end = days.length ? days.at(-1).date : start;
    return { guests, total: sum, days, start, end, call: iso(workday(add(parse(end), 2))), enough: guests >= MIN, capped: guests > MAX };
  }
  // where the campaign is today, going by the schedule: voor · loopt (day x of y) · klaar
  function phase(p, now = iso(new Date())) {
    if (now < p.start) return { state: 'voor' };
    const day = p.days.findIndex((d) => d.date === now);
    return day >= 0 ? { state: 'loopt', day: day + 1, of: p.days.length } : { state: 'klaar' };
  }
  const show = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('nl-NL', o);
  window.SWPlan = { MIN, MAX, make, firstStart, show, phase, iso, parse };
})();
