$('ten').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const p = by[b.dataset.id];
  if (b.dataset.eight) {
    EIGHT.forEach((id, i) => {
      by[id].f = i + 1;
    });
    draw();
    EIGHT.forEach(id => send(by[id]));
    say('Eight places added. Reorder them as you like.');
  } else if (b.dataset.up) {
    const l = stars(),
      i = l.indexOf(p),
      q = l[i - 1];
    if (q) {
      const a = p.f;
      change(p, { f: q.f });
      change(q, { f: a });
    }
  } else if (b.dataset.off) change(p, { f: 0 }, `${p.n} left your top 10`);
  else pick(p, true);
};
const ten = () => {
  const l = stars();
  $('ten').innerHTML = l.length
    ? `<ol>${l.map((p, i) => `<li><b>${i + 1}</b><button class="nm${p.s === 'been' ? ' seen' : ''}" data-id="${p.id}">${esc(p.n)}<span>${esc(CN[p.c] || '')}${p.t ? `, ${nights(p.t).toLowerCase()}, ${money(p.t)}` : ''}</span></button><button class="ic" data-up="1" data-id="${p.id}" aria-label="Move ${esc(p.n)} up"${i ? '' : ' disabled'}>↑</button><button class="ic" data-off="1" data-id="${p.id}" aria-label="Take ${esc(p.n)} out">×</button></li>`).join('')}</ol>`
    : '<p>Tap any place and choose “Add to top 10”. Or start with Petra, Kyoto, Samarkand, Machu Picchu, Angkor, Istanbul, Luxor and Fez, then swap out the ones that matter less.</p><button class="st8" data-eight="1">Start with these eight</button>';
};

// Trips and budget, kept only in this browser, never in the published files. Money is in euros for everyone on the trip.
let TR = null,
  BU = null;
const LIVE = ['booked', 'planned', 'draft'],
  TS = {
    booked: 'Booked',
    planned: 'Planned',
    draft: 'Draft',
    idea: 'No date yet',
    done: 'Done',
    dropped: 'Dropped'
  };
const eur = n => '€' + Math.round(n).toLocaleString('en-US'),
  rng = (a, b) => (a === b ? eur(a) : eur(a) + '–' + Math.round(b).toLocaleString('en-US'));
const amt = t =>
  Number.isFinite(t.cost) ? [t.cost, t.cost] : Number.isFinite(t.lo) ? [t.lo, t.hi ?? t.lo] : null;
const dt = s => {
    const [y, m, d] = String(s).split('-').map(Number);
    return new Date(y, m - 1, d);
  },
  fd = (d, y) =>
    d.getDate() + ' ' + MN[d.getMonth()].slice(0, 3) + (y ? ' ' + d.getFullYear() : '');
const when = t =>
  t.when ||
  (t.start ? (t.end ? `${fd(dt(t.start))} – ${fd(dt(t.end), 1)}` : fd(dt(t.start), 1)) : '');
const soon = t => {
  if (!t.start || t.when || !LIVE.includes(t.st)) return '';
  const n = new Date();
  n.setHours(0, 0, 0, 0);
  const d = Math.round((dt(t.start) - n) / 864e5);
  return d > 1
    ? `in ${d} days`
    : d === 1
      ? 'tomorrow'
      : d === 0
        ? 'today'
        : dt(t.end || t.start) < n
          ? 'over, mark it as done'
          : 'under way';
};
const planC = () =>
  new Set(
    (TR || []).filter(t => LIVE.includes(t.st)).flatMap(t => (t.places || []).map(i => by[i]?.c))
  );
const mine = () => {
  if (
    !TR ||
    ($('tl').contains(document.activeElement) && document.activeElement.tagName === 'INPUT')
  )
    return;
  const Y = TR.filter(
    t =>
      t.pot === 'short' &&
      (LIVE.includes(t.st) || t.st === 'done') &&
      String(t.start || '').startsWith(String(BU?.year)) &&
      amt(t)
  ).sort((a, b) => (a.start < b.start ? -1 : 1));
  if (BU) {
    const L = BU.limit,
      firm = Y.filter(t => t.st !== 'draft'),
      dr = Y.filter(t => t.st === 'draft'),
      s = (l, i) => l.reduce((a, t) => a + amt(t)[i], 0),
      left = L - s(firm, 1),
      a = s(dr, 0) - left,
      b = s(dr, 1) - left;
    $('ms').innerHTML =
      `Short trips in ${+BU.year}, for two people: <b>${rng(s(firm, 0), s(firm, 1))}</b> of ${eur(L)} is planned, so <b>${left >= 0 ? eur(left) + ' is left' : eur(-left) + ' over'}</b>.` +
      (dr.length
        ? ` ${esc(dr.map(t => t.n).join(' and '))} as drafted would ${a > 0 ? `put you <b>${rng(a, b)} over</b>` : b > 0 ? `take all of it, or up to <b>${eur(b)} over</b>` : `leave ${rng(-b, -a)}`}.`
        : '');
    const mx = Math.max(L, s(Y, 1)) * 1.02;
    let c = 0;
    $('wf').innerHTML = Y.map(t => {
      const [x, y] = amt(t),
        o = c;
      c += x;
      return `<div><span>${esc(t.n)}</span><span class="tr"><i class="${t.st === 'draft' ? 'dr' : ''}" style="left:${(o / mx) * 100}%;width:${(x / mx) * 100}%"></i><u style="left:${(L / mx) * 100}%"></u></span><span>${rng(x, y)}</span></div>`;
    }).join('');
    $('mv').textContent =
      `The red line is your ${eur(L)} limit. Striped means a draft. ${BU.note || ''}`;
  }
  const G = [
    ['Coming up', t => LIVE.includes(t.st), 1],
    ['No date yet', t => t.st === 'idea', 1],
    ['Done', t => t.st === 'done', -1],
    ['Dropped', t => t.st === 'dropped', 1]
  ];
  $('tl').innerHTML = G.map(([n, f, d]) => {
    const l = TR.filter(f).sort(
      (a, b) => (String(a.start || '') < String(b.start || '') ? -1 : 1) * d
    );
    return l.length
      ? `<h3>${n}</h3><div class="gr">${l
          .map(t => {
            const m = amt(t);
            return `<article class="${t.st === 'dropped' ? 'off' : ''}"><button class="nm" data-t="${esc(t.id)}">${esc(t.n)}</button><div class="mt">${m ? `<b>${rng(...m)}</b>` : ''}<span>${esc(when(t))}</span>${LIVE.includes(t.st) ? `<span>${TS[t.st]}</span>` : ''}<span>${soon(t)}</span></div>${(t.items || []).length ? `<p>${t.items.map(x => esc(x[0]) + ' ' + eur(+x[1])).join(', ')}</p>` : ''}${t.note ? `<p>${esc(t.note)}</p>` : ''}${LIVE.includes(t.st) ? `<button class="go ghost" data-d="${esc(t.id)}">Mark as done</button>` : ''}${t.st === 'done' ? `<label for="cost-${esc(t.id)}">What it cost, €<input type="number" min="0" step="1" inputmode="numeric" id="cost-${esc(t.id)}" data-c8="${esc(t.id)}" value="${Number.isFinite(t.cost) ? +t.cost : ''}"></label>` : ''}</article>`;
          })
          .join('')}</div>`
      : '';
  }).join('');
};
const putTrip = async t => {
  const i = TR.findIndex(x => x.id === t.id),
    old = TR[i];
  TR[i] = t;
  mine();
  draw();
  const { id, ...d } = t;
  try {
    await db.doc('trips/' + id).set(d);
  } catch (e) {
    TR[i] = old;
    mine();
    draw();
    say('Couldn’t save that. Try again.');
  }
};
$('tl').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const t = TR.find(x => x.id === (b.dataset.t || b.dataset.d));
  if (!t) return;
  const ps = (t.places || []).map(i => by[i]).filter(Boolean);
  if (b.dataset.t) {
    if (ps.length > 1) see(ps);
    else if (ps[0]) pick(ps[0], true);
    return;
  }
  const nw = ps.filter(p => p.s !== 'been');
  putTrip({ ...t, st: 'done' });
  nw.forEach(p => change(p, { s: 'been' }));
  last = () => {
    putTrip(t);
    nw.forEach(p => change(p, { s: 'want' }));
  };
  say(`${t.n} done` + (nw.length ? `, ${nw.map(p => p.n).join(' and ')} ticked off` : ''), true);
};
$('tl').addEventListener('change', e => {
  const t = TR.find(x => x.id === e.target.dataset.c8);
  if (!t) return;
  const v = e.target.value,
    n = { ...t };
  if (v !== '' && +v >= 0) n.cost = +v;
  else delete n.cost;
  e.target.blur();
  putTrip(n);
  say(v === '' ? 'Cost removed' : `${t.n}: ${eur(+v)} saved`);
});

// Europe goal
const GO = GOAL_ROUTES.split('\n').map(l => {
  const [n, c, s, k, lo, hi] = l.split('|');
  return { n, c: c.split(','), p: s.split(',').map(i => by[i]), k: +k, lo: +lo, hi: +hi };
});
const see = ps => {
  sel = null;
  aim = false;
  card();
  const xs = ps.map(p => p.x),
    ys = ps.map(p => p.y),
    [w, h] = size(),
    k = Math.min(
      w / (Math.max(...xs) - Math.min(...xs) + 22),
      h / (Math.max(...ys) - Math.min(...ys) + 16)
    );
  fly((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, k);
  $('wrap').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
};
const goal = cs => {
  const y = SCH.filter(c => cs.includes(c)).length,
    left = GO.filter(t => t.c.some(c => !cs.includes(c))),
    sum = f => left.reduce((a, t) => a + t[f], 0),
    ny = OTH.filter(c => cs.includes(c)).length;
  $('gp').textContent = y === 29 ? 'All 29 done.' : `${y} of 29 done, ${29 - y} to go.`;
  $('gb').style.width = (y / 29) * 100 + '%';
  const pc = planC(),
    np = SCH.filter(c => pc.has(c) && !cs.includes(c)).length;
  if (np)
    $('gp').textContent =
      `${y} of 29 done, ${29 - y} to go. Your planned trips (dashed) bring you to ${y + np}.`;
  const chip = c =>
      `<button data-c="${c}" class="${cs.includes(c) ? 'y' : pc.has(c) ? 'pl8' : ''}" aria-label="${esc(CN[c])}, ${cs.includes(c) ? 'been' : pc.has(c) ? 'planned' : 'not yet'}">${esc(CN[c])}</button>`,
    ab = (a, b) => CN[a].localeCompare(CN[b]);
  $('sc').innerHTML = [...SCH].sort(ab).map(chip).join('');
  $('oc').innerHTML = [...OTH].sort(ab).map(chip).join('');
  $('oh').textContent = `Then the rest of Europe: ${ny} of ${OTH.length}`;
  $('rh').textContent = left.length
    ? `${left.length} trip${left.length > 1 ? 's' : ''} finish the set: ${sum('k')} nights, about €${sum('lo')}–${sum('hi')}`
    : 'Every trip done';
  $('rt').innerHTML = GO.map((t, i) => {
    const n = t.c.filter(c => !cs.includes(c)).length;
    return `<li><button data-i="${i}" class="${n ? '' : 'ok'}"><b>${n ? '+' + n : '✓'}</b><span><strong>${esc(t.n)}</strong><span>${nights(t)}, ${money(t)}</span></span></button></li>`;
  }).join('');
};
$('rt').onclick = e => {
  const b = e.target.closest('button');
  if (b) see(GO[b.dataset.i].p);
};
$('goal').addEventListener('click', e => {
  const b = e.target.closest('[data-c]');
  if (b) see(P.filter(p => p.c === b.dataset.c));
});
