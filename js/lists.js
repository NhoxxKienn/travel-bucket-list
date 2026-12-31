// Lists
$('mon').insertAdjacentHTML(
  'beforeend',
  MN.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')
);
const F = ['len', 'reg', 'mon', 'bud', 'une', 'tn', 'nw'],
  BOX = ['une', 'tn', 'nw'];
const pill = p =>
  `<button data-id="${p.id}" class="${p.s === 'been' ? 'done' : ''}"><i class="i-${group(p)}${p.f ? ' s' : ''}"></i>${esc(p.n)}</button>`;
// Folded filters still show how many are in use, and all can be cleared at once
const showFilterState = () => {
  const folded =
    ['len', 'reg'].filter(id => $(id).value).length + BOX.filter(id => $(id).checked).length;
  $('more-filters-label').textContent = folded ? `More filters (${folded} on)` : 'More filters';
  $('clear').hidden = !folded && !$('mon').value && $('bud').value === $('bud').max;
};
const clearFilters = () => {
  for (const id of ['len', 'reg', 'mon']) $(id).value = '';
  for (const id of BOX) $(id).checked = false;
  $('bud').value = $('bud').max;
  hit = -1;
  draw();
  $('mon').focus();
};
$('clear').onclick = clearFilters;
const draw = () => {
  const b = P.filter(p => p.s === 'been'),
    cs = [...new Set(b.map(p => p.c))],
    ws = new Set(P.map(p => p.c));
  $('nC').textContent = cs.length;
  $('nP').textContent = b.length;
  goal(cs);
  $('nU').textContent = SCH.filter(c => cs.includes(c)).length + '/' + SCH.length;
  $('nav-mine').hidden = $('mine').hidden || !TR;
  [...land.children].forEach(e =>
    e.setAttribute('class', cs.includes(e.dataset.c) ? 'been' : ws.has(e.dataset.c) ? 'want' : '')
  );
  $('key').innerHTML = [['been', 'Visited'], ...Object.entries(KIND)]
    .map(
      ([s, n]) =>
        `<button data-s="${s}" aria-pressed="${!!show[s]}"><i class="i-${s}"></i>${n} ${P.filter(p => group(p) === s).length}</button>`
    )
    .join('');
  $('kind').innerHTML = [['', 'All trips'], ...Object.entries(KIND)]
    .map(([s, n]) => `<button data-k="${s}" aria-pressed="${s === tab}">${n}</button>`)
    .join('');
  ten();
  const len = $('len').value,
    reg = $('reg').value,
    mo = +$('mon').value,
    bud = +$('bud').value;
  $('bl').textContent = eur(bud);
  showFilterState();
  filt = R.filter(
    t =>
      t.p.some(p => p.s !== 'been') &&
      (!tab || kindT(t) === tab) &&
      (!$('nw').checked || t.p.some(p => !cs.includes(p.c))) &&
      (!$('tn').checked || t.p.some(p => p.f)) &&
      (len === '' ||
        (len === '0'
          ? t.k === 0
          : len === '1'
            ? t.k > 0 && t.k < 4
            : len === '4'
              ? t.k > 3 && t.k < 7
              : t.k > 6)) &&
      (!reg || t.r === reg) &&
      (!mo || t.m.has(mo)) &&
      t.hi <= bud &&
      (!$('une').checked || t.p.some(p => p.u))
  );
  $('cnt').textContent = filt.length
    ? `${filt.length} idea${filt.length > 1 ? 's' : ''}, cheapest first`
    : 'No trip matches. Clear the filters or raise the budget.';
  $('rnd').disabled = !filt.length;
  const srt = [...filt].sort((a, b) => (b.i === hit) - (a.i === hit) || a.lo - b.lo || a.k - b.k),
    n = all ? srt.length : mixed(srt);
  const li = all ? srt : n;
  $('trips').innerHTML = li
    .map(
      t =>
        `<article class="t${t.i === hit ? ' hit' : ''}"><h3>${esc(t.n)}</h3><div class="m"><b>${money(t)}</b><span>${nights(t)}</span><span>Best time: ${t.mt}</span></div><p class="w">${esc(t.w)}</p><div class="pl">${t.p.map(pill).join('')}</div></article>`
    )
    .join('');
  $('more').hidden = all || li.length === srt.length;
  $('more').textContent = `Show all ${srt.length} ideas`;
  const g = {};
  b.forEach(p => (g[p.c] ??= []).push(p));
  $('been').innerHTML = Object.entries(g)
    .sort((a, b) => b[1].length - a[1].length)
    .map(
      ([c, l]) =>
        `<div><h3>${CN[c]}</h3>${l.map(p => `<button data-id="${p.id}">${esc(p.n)}</button>`).join('')}</div>`
    )
    .join('');
  listAll();
  card();
  place();
};
// World list: open regions stay open when the list is redrawn
const open = new Set(innerWidth > 700 ? ['Asia'] : []);
const fold = s =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/đ/g, 'd');
const sec = p => (kind(p) === 'day' ? REG[6] : regOf(p));
const listAll = () => {
  const q = fold($('q').value.trim());
  let any = false;
  $('regs').innerHTML = REG.map(r => {
    const a = P.filter(p => sec(p) === r),
      l = q
        ? a.filter(
            p => fold(p.n + ' ' + CN[p.c]).includes(q) || (p.id === 'koln-de' && 'koln'.includes(q))
          )
        : a;
    if (!l.length) return '';
    any = true;
    const g = {};
    l.forEach(p => (g[p.c] ??= []).push(p));
    const n = a.filter(p => p.s === 'been').length;
    return (
      (HEAD[r] && !q ? `<p class="gh">${HEAD[r]}</p>` : '') +
      `<details data-r="${r}"${q || open.has(r) ? ' open' : ''}><summary><b>${r}</b><span>${n} of ${a.length} visited</span><span class="meter"><i style="width:${(n / a.length) * 100}%"></i></span></summary><div class="cs">${Object.entries(
        g
      )
        .sort((x, y) => (CN[x[0]] || '').localeCompare(CN[y[0]] || ''))
        .map(
          ([c, v]) =>
            `<div>${r === 'Germany' || r === REG[6] ? '' : `<h3>${CN[c]}</h3>`}<div class="pl">${v.map(pill).join('')}</div></div>`
        )
        .join('')}</div></details>`
    );
  }).join('');
  if (!any)
    $('regs').textContent = 'Nothing matches. Try a country name, or add the place yourself.';
};
$('regs').addEventListener('click', e => {
  const s = e.target.closest('summary');
  if (s && !$('q').value) {
    const r = s.parentNode.dataset.r;
    open.has(r) ? open.delete(r) : open.add(r);
  }
});
$('q').addEventListener('input', listAll);
// Before "Show all": a spread across lengths, not only day trips
const mixed = l => {
  const limit = innerWidth < 700 ? 6 : 9;
  if (l.length <= limit) return l;
  const out = [],
    q = [0, 1, 4, 7].map(k =>
      l.filter(t =>
        k === 0 ? !t.k : k === 1 ? t.k > 0 && t.k < 4 : k === 4 ? t.k > 3 && t.k < 7 : t.k > 6
      )
    );
  while (out.length < limit)
    for (const a of q) if (a.length && out.length < limit) out.push(a.shift());
  return out.sort((a, b) => (b.i === hit) - (a.i === hit) || a.lo - b.lo);
};
F.forEach(i =>
  $(i).addEventListener('input', () => {
    hit = -1;
    draw();
  })
);
$('kind').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  tab = b.dataset.k;
  hit = -1;
  all = false;
  $('len').value = '';
  $('reg').value = '';
  draw();
  $('kind').querySelector(`[data-k="${tab}"]`).focus();
};
$('more').onclick = () => {
  all = true;
  draw();
};
$('key').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    show[b.dataset.s] ^= 1;
    draw();
    $('key').querySelector(`[data-s=${b.dataset.s}]`).focus();
  }
};
$('rnd').onclick = () => {
  const o = filt.filter(t => t.i !== hit),
    t = (o.length ? o : filt)[Math.floor(Math.random() * (o.length || filt.length))];
  hit = t.i;
  sel = null;
  draw();
  const xs = t.p.map(p => p.x),
    ys = t.p.map(p => p.y),
    k = Math.min(
      size()[0] / (Math.max(...xs) - Math.min(...xs) + 30),
      size()[1] / (Math.max(...ys) - Math.min(...ys) + 20)
    );
  fly((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, k);
};
$('add-place').onclick = () => {
  remember($('add-place'));
  startAdding();
};
const tap = e => {
  const b = e.target.closest('[data-id]');
  if (!b) return;
  remember(b);
  pick(by[b.dataset.id], true);
};
$('trips').onclick = tap;
$('been').onclick = tap;
$('regs').addEventListener('click', tap);
