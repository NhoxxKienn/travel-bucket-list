const $ = i => document.getElementById(i),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const CC = window.CC || {},
  HL = window.HL || {},
  PH = window.PH || {};
for (const c in CC) CN[c] ??= CC[c][0];
const slug = s =>
  s
    .replace(/đ/gi, 'd')
    .normalize('NFD')
    .replace(/[^\w ]/g, '')
    .toLowerCase()
    .replace(/ +/g, '-')
    .replace('ł', 'l');
const Ml = l => 1.25 * Math.asinh(Math.tan((0.8 * l * Math.PI) / 180)),
  KK = 1000 / (2 * Math.PI),
  H = (Ml(80) - Ml(-56)) * KK;
const xy = (a, o) => [((o + 180) / 360) * 1000, (Ml(80) - Ml(a)) * KK];
const P = [],
  by = {};
const add = (l, s, t) => {
  const [name, c, g, u] = l.split('|'),
    [a, o] = g.split(',').map(Number),
    [x, y] = xy(a, o),
    id = slug(name) + '-' + c.toLowerCase(),
    n = id === 'koln-de' ? 'Cologne' : name,
    p = { id, n, c, x, y, u: !!u, base: s, s, t, f: 0 };
  P.push(p);
  by[p.id] = p;
  return p;
};
BEEN.split('\n').forEach(l => add(l, 'been'));
const mset = s => {
  const r = new Set();
  s.split(',').forEach(q => {
    const [a, b = a] = q.split('-').map(Number);
    for (let i = a; i <= b; i++) r.add(i);
  });
  return r;
};
const mtxt = s =>
  s
    .split(',')
    .map(q =>
      q
        .split('-')
        .map(m => MN[m - 1].slice(0, 3))
        .join('–')
    )
    .join(' and ');
const R = TRIPS.split('\n').map((l, i) => {
  const [n, s, r, k, lo, hi, m, w, pl] = l.split(';'),
    t = { i, n, s, r, k: +k, lo: +lo, hi: +hi, m: mset(m), mt: mtxt(m), w };
  t.p = pl.split('+').map(q => add(q, s, t));
  return t;
});
// Visited places that also belong to a trip
VISITED_IN_TRIPS.forEach(i => (by[i].s = by[i].base = 'been'));
const ST = { been: 1, want: 1 },
  show = { been: 1, dream: 1, break: 1, day: 0 };
const regOf = p =>
  p.c === 'LU' ? 'Europe' : p.t && p.c !== 'DE' ? p.t.r : CC[p.c]?.[1] || 'Europe';
const kindT = t => (!t.k ? 'day' : /^(Germany|Europe)$/.test(t.r) ? 'break' : 'dream');
const kind = p => (p.t ? kindT(p.t) : /^(Germany|Europe)$/.test(regOf(p)) ? 'break' : 'dream');
const group = p => (p.s === 'been' ? 'been' : kind(p)),
  stars = () => P.filter(p => p.f).sort((a, b) => a.f - b.f);
let tab = 'break',
  draft = null,
  aim = false,
  cities = null,
  sel = null,
  hit = -1,
  all = false,
  db = null,
  canSave = null,
  last = null,
  T = d3.zoomIdentity,
  filt = R;
const eur = n => '€' + Math.round(n).toLocaleString('en-US'),
  rng = (a, b) => (a === b ? eur(a) : eur(a) + '–' + Math.round(b).toLocaleString('en-US'));
const money = t => rng(t.lo, t.hi),
  nights = t => (t.k ? `${t.k} night${t.k > 1 ? 's' : ''}` : 'Day trip');

// Saving: one small document per changed place
let tm;
const say = (m, undo) => {
  $('msg').hidden = false;
  $('msg').firstChild.textContent = m;
  $('msg').lastChild.hidden = !undo;
  clearTimeout(tm);
  tm = setTimeout(() => ($('msg').hidden = true), 6000);
};
// On the public page, tell a visitor once that changes stay with them
let savedNoteShown = false;
const savedNote = () => {
  if (savedNoteShown || window.claude?.use) return '';
  savedNoteShown = true;
  return '. Saved in this browser, only for you.';
};
let line = Promise.resolve();
const busy = {};
const send = (p, gone) => {
  if (!db) {
    say('This change won’t be saved in this view', true);
    return Promise.resolve(true);
  }
  const d = {
    s: p.s,
    ...(p.f ? { f: p.f } : {}),
    ...(p.own ? { n: p.n, c: p.c, la: p.la, lo: p.lo } : {})
  };
  const r = line
    .then(() => (gone ? db.doc('places/' + p.id).delete() : db.doc('places/' + p.id).set(d)))
    .then(
      () => true,
      () => {
        savedNoteShown = false; // nothing was saved, so explain at the next change
        say('Couldn’t save that. This browser may be blocking storage or be full.');
        return false;
      }
    );
  line = r;
  busy[p.id] = (busy[p.id] || 0) + 1;
  r.then(() => {
    busy[p.id]--;
  });
  return r;
};
const change = async (p, o, msg) => {
  const old = { s: p.s, f: p.f };
  Object.assign(p, o);
  draw();
  if (msg) {
    last = () => change(p, old);
    say(msg + savedNote(), true);
  }
  if (!(await send(p))) {
    Object.assign(p, old);
    draw();
  }
};
const star = async p => {
  const l = stars();
  if (l.length > 9) {
    say('Your top 10 is full. Take one out first.');
    return;
  }
  await change(p, { f: (l.at(-1)?.f || 0) + 1 }, `${p.n} is in your top 10`);
};
const attach = d => {
  const [x, y] = xy(d.la, d.lo),
    p = {
      id: d.id,
      n: d.n,
      c: d.c,
      la: d.la,
      lo: d.lo,
      x,
      y,
      u: false,
      base: 'want',
      s: d.s,
      f: d.f || 0,
      own: true
    };
  P.push(p);
  by[p.id] = p;
  dot(p);
  return p;
};
const detach = p => {
  p.g.remove();
  P.splice(P.indexOf(p), 1);
  delete by[p.id];
  if (sel === p) sel = null;
};
const create = async s => {
  const n = (draft.tap ? $('dn').value : draft.n).trim();
  if (!n) {
    $('dn').focus();
    say('Give the place a name first');
    return;
  }
  const p = attach({ ...draft, n, s, id: 'own-' + Date.now().toString(36) });
  aim = false;
  draft = null;
  sel = p;
  draw();
  last = () => drop(p);
  say(`${n} added${savedNote()}`, true);
  if (!(await send(p))) {
    detach(p);
    draw();
  }
};
const drop = async p => {
  const d = { id: p.id, n: p.n, c: p.c, la: p.la, lo: p.lo, s: p.s, f: p.f };
  detach(p);
  draw();
  last = () => {
    const q = attach(d);
    draw();
    send(q);
  };
  say(`${p.n} removed${savedNote()}`, true);
  if (!(await send(p, true))) {
    attach(d);
    draw();
  }
};
$('msg').lastChild.onclick = () => {
  const u = last;
  last = null;
  $('msg').hidden = true;
  u?.();
};
