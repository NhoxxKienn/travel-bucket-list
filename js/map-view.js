// Map
const svg = d3.select('#map'),
  land = $('land'),
  pins = $('pins');
land.innerHTML = (window.MAP || [])
  .map(([c, n, d]) => `<path data-c="${c}" d="${d}"><title>${esc(n)}</title></path>`)
  .join('');
const STAR = 'M0-10L2.6-3.2 9.8-3 4 1.5 6.1 8.4 0 4.4-6.1 8.4-4 1.5-9.8-3-2.6-3.2Z';
const dot = p => {
  pins.insertAdjacentHTML(
    'beforeend',
    `<g><circle r="5"/><path class="st" d="${STAR}"/><text x="9" y="4.5">${esc(p.n)}</text></g>`
  );
  p.g = pins.lastChild;
};
P.forEach(dot);
const size = () => [$('map').clientWidth, $('map').clientHeight];
const place = () => {
  const [w, h] = size(),
    r = Math.max(3, Math.min(7, 2.6 + T.k * 0.35)),
    used = [];
  land.setAttribute('transform', T);
  const on = p => show[group(p)] || p.f || p === sel;
  const dots = [];
  [...P]
    .sort(
      (a, b) =>
        (b === sel) - (a === sel) || !!b.f - !!a.f || (kind(b) === 'dream') - (kind(a) === 'dream')
    )
    .forEach(p => {
      const [x, y] = T.apply([p.x, p.y]);
      p.sx = x;
      p.sy = y;
      const inn = x > -20 && x < w + 20 && y > -20 && y < h + 20;
      p.g.lastChild.style.display = 'none';
      p.g.style.display = on(p) && inn ? '' : 'none';
      p.g.setAttribute('transform', `translate(${x},${y})`);
      p.g.setAttribute(
        'class',
        p.s + ' ' + kind(p) + (p.f ? ' star' : '') + (p === sel ? ' sel' : '')
      );
      p.g.firstChild.setAttribute('r', p === sel ? r + 3 : kind(p) === 'day' ? r * 0.7 : r);
      if (inn && on(p)) dots.push(p);
    });
  dots.forEach(p => {
    const x = p.sx,
      y = p.sy;
    const tx = p.g.lastChild;
    let ok = false;
    {
      const b = [x + 6, y - 9, x + 14 + p.n.length * 7.6, y + 9];
      ok =
        b[2] < w &&
        !used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]) &&
        !dots.some(
          q =>
            q !== p &&
            q.sx > b[0] - r &&
            q.sx < b[2] + r &&
            q.sy > b[1] - r + 3 &&
            q.sy < b[3] + r - 3
        );
      if (ok) used.push(b);
    }
    tx.style.display = ok ? '' : 'none';
  });
};
let startScale = 1;
const zoom = d3
  .zoom()
  // At the starting zoom one finger scrolls the page, two fingers move the map
  .filter(
    e =>
      !(e.ctrlKey && e.type !== 'wheel') &&
      !e.button &&
      (e.type !== 'touchstart' || e.touches.length > 1 || T.k > startScale * 1.3)
  )
  .scaleExtent([0.3, 60])
  .translateExtent([
    [0, 0],
    [1000, H]
  ])
  .on('zoom', e => {
    T = e.transform;
    $('map').classList.toggle('zoomed', T.k > startScale * 1.3);
    place();
  });
svg.call(zoom).on('dblclick.zoom', null);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fly = (cx, cy, k, ms = 700, up = 0.5) => {
  const [w, h] = size(),
    t = d3.zoomIdentity
      .translate(w / 2, h * up)
      .scale(k)
      .translate(-cx, -cy);
  (calm || !ms ? svg : svg.transition().duration(ms)).call(zoom.transform, t);
};
const box = (la1, lo1, la2, lo2, ms) => {
  const a = xy(la1, lo1),
    b = xy(la2, lo2),
    [w, h] = size();
  fly((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(w / (b[0] - a[0]), h / (b[1] - a[1])), ms);
};
$('views').innerHTML = Object.keys(VIEWS)
  .map(v => `<button data-v="${v}">${v}</button>`)
  .join('');
$('views').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  pick(null);
  box(...VIEWS[b.dataset.v]);
};
$('zoom').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  svg
    .transition()
    .duration(calm ? 0 : 250)
    .call(zoom.scaleBy, +b.dataset.z);
};
const startAdding = () => {
  adding(true);
  $('wrap').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
};
const start = () => {
  const [w, h] = size(),
    k = Math.max(w / 1000, h / H);
  startScale = k;
  fly(w < 700 ? 545 : 500, H * 0.46, k, 0);
};
svg.on('click', e => {
  const [x, y] = d3.pointer(e);
  if (aim) {
    const [mx, my] = T.invert([x, y]),
      q = (Ml(80) - my / KK) / 1.25,
      la = ((Math.atan(Math.sinh(q)) / 0.8) * 180) / Math.PI,
      el = e.target.closest?.('[data-c]');
    if (!el?.dataset.c) {
      say('Tap a spot on land');
      return;
    }
    draft = {
      n: '',
      c: el.dataset.c,
      la: +la.toFixed(3),
      lo: +((mx / 1000) * 360 - 180).toFixed(3),
      tap: 1
    };
    card();
    $('dn').focus();
    return;
  }
  let b = null,
    d = 24;
  P.forEach(p => {
    if (p.g.style.display === 'none') return;
    const q = Math.hypot(p.sx - x, p.sy - y);
    if (q < d) {
      d = q;
      b = p;
    }
  });
  pick(b);
});
let lw = 0;
const ro = new ResizeObserver(() => {
  const w = size()[0];
  if (w !== lw) {
    lw = w;
    start();
  } else place();
});
ro.observe($('map'));

// Selected place
// Photos sit twelve to a sheet, 4 across and 3 down: [sheet, cell, subject, author, licence, licence link, Commons file]
const gal = p => {
  const l = PH[p.n + '|' + p.c];
  if (!l) return '';
  const lk = (u, t) =>
    /^https:\/\//.test(u)
      ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`
      : esc(t);
  return `<div class="gal"><div tabindex="0" aria-label="Photos of ${esc(p.n)}">${l.map(([s, c, t, a, li, lu, f]) => `<figure><div class="im" role="img" aria-label="${esc(t)}" style="background-image:url(p/${+s}.webp);background-position:${((c % 4) / 3) * 100}% ${((c >> 2) / 2) * 100}%"></div><figcaption>${esc(t)}. Photo: ${lk('https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f), a)}, ${lk(lu, li)}, cropped</figcaption></figure>`).join('')}</div>${l.length > 1 ? '<button class="pv" data-g="-1" aria-label="Previous photo">‹</button><button class="nx" data-g="1" aria-label="Next photo">›</button>' : ''}</div>`;
};
// Where the reader was when a place in a list was tapped, so they can go back
let returnTo = null;
// Lists are redrawn, so remember how to find the control again, not the element
const remember = control => {
  const { id, dataset } = control;
  const selector = id
    ? `#${id}`
    : dataset.t
      ? `[data-t="${CSS.escape(dataset.t)}"]`
      : `[data-id="${CSS.escape(dataset.id)}"]`;
  const section = control.closest('section');
  const index = [...section.querySelectorAll(selector)].indexOf(control);
  returnTo = { top: scrollY, section, selector, index };
};
const goBack = () => {
  const { top, section, selector, index } = returnTo;
  pick(null);
  const matches = section.querySelectorAll(selector);
  let target = matches[index] || matches[0];
  target?.focus({ preventScroll: true });
  if (!target || document.activeElement !== target || !target.getClientRects().length) {
    const fallback = section.hidden ? $('find') : section;
    target = fallback.querySelector('h2') || fallback;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  const rect = target.getBoundingClientRect();
  const navHeight = document.querySelector('.jump').getBoundingClientRect().height;
  const targetTop = rect.top + scrollY;
  const targetBottom = rect.bottom + scrollY;
  // Leave room for the focus outline as well as the control itself.
  const focusMargin = 5;
  const highestScroll = targetTop - navHeight - focusMargin;
  const lowestScroll = targetBottom - innerHeight + focusMargin;
  const destination = Math.min(Math.max(top, lowestScroll), highestScroll);
  scrollTo({ top: destination, behavior: calm ? 'auto' : 'smooth' });
};
const card = () => {
  const c = $('card');
  $('map').classList.toggle('aim', aim);
  c.hidden = !sel && !aim;
  if (c.hidden) return;
  if (aim) {
    if (draft) {
      c.innerHTML = `<button class="x" data-a="x" aria-label="Close">×</button><h3>${draft.tap ? 'New place' : esc(draft.n)}</h3><p>${esc(CN[draft.c] || '')}</p>${draft.tap ? '<label for="dn">Name</label><input id="dn" maxlength="50">' : ''}<div class="act"><button class="main" data-a="add-want">Want to go</button><button data-a="add-been">Visited</button></div>`;
    } else if (!$('cq')) {
      c.innerHTML =
        '<button class="x" data-a="x" aria-label="Close">×</button><h3>Add a place</h3><label for="cq">Search for a town or city</label><input id="cq" type="search" autocomplete="off"><div id="sug"></div><p>Or tap its spot on the map.</p>';
      load();
    }
    return;
  }
  const p = sel,
    t = p.t;
  c.innerHTML = `<button class="x" data-a="x" aria-label="Close">×</button><h3>${esc(p.n)}</h3><p>${esc(CN[p.c] || '')}${p.u ? ', UNESCO site' : ''}${t ? `<br>${esc(t.n)}: ${nights(t).toLowerCase()}, ${money(t)}` : ''}</p>${p.own ? '' : gal(p)}${HL[p.n] && !p.own ? `<ul>${HL[p.n].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${returnTo === null ? '' : '<button class="back" data-a="back">← Back to the list</button>'}<a href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(p.n + ' ' + (CN[p.c] || ''))}" target="_blank" rel="noopener">More photos online</a><div class="act">${p.s === 'been' ? '<button data-a="want">Mark as not visited</button>' : '<button class="main" data-a="been">Mark as visited</button>'}${p.f ? '<button data-a="unstar">Take out of top 10</button>' : p.s === 'want' ? '<button data-a="star">Add to top 10</button>' : ''}${p.own ? '<button data-a="del">Remove</button>' : ''}</div>`;
};
const load = async () => {
  if (cities) return;
  try {
    const r = await fetch('cities.json');
    cities = (await r.json()).map(x => [...x, fold(x[0])]);
    suggest();
  } catch (e) {
    if ($('sug')) $('sug').textContent = 'Search isn’t available here. Tap the map instead.';
  }
};
let found = [];
const suggest = () => {
  if (!$('cq')) return;
  const q = fold($('cq').value.trim());
  found = [];
  if (q.length < 2) {
    $('sug').innerHTML = '';
    return;
  }
  if (!cities) {
    $('sug').textContent = 'Loading towns…';
    return;
  }
  const own = P.filter(
    p => fold(p.n).includes(q) || (p.id === 'koln-de' && 'koln'.includes(q))
  ).slice(0, 3);
  const catalogueMatch = city => (city[1] === 'DE' && city[4] === 'koln' ? by['koln-de'] : null);
  found = [
    ...own,
    ...cities
      .filter(
        c =>
          c[4].startsWith(q) &&
          !own.some(p => p === catalogueMatch(c) || (p.c === c[1] && fold(p.n) === c[4]))
      )
      .slice(0, 8)
      .map(c => catalogueMatch(c) || c)
  ];
  $('sug').innerHTML =
    found
      .map(
        (f, i) =>
          `<button data-i="${i}">${esc(f.n || f[0])} <span>${esc(CN[f.c || f[1]] || '')}${f.n ? ', on your map' : ''}</span></button>`
      )
      .join('') || 'No match. Tap the map instead.';
};
const adding = v => {
  aim = v;
  draft = null;
  if (v) {
    sel = null;
    $('card').innerHTML = '';
  }
  card();
  place();
  if (v) $('cq').focus({ preventScroll: true });
};
const pick = (p, go) => {
  aim = false;
  draft = null;
  sel = p;
  if (!go) returnTo = null;
  card();
  place();
  if (p && go) {
    fly(p.x, p.y, Math.max(T.k, size()[0] / 110), 700);
    $('wrap').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    $('card').focus({ preventScroll: true });
  }
};
$('card').addEventListener('input', e => {
  if (e.target.id === 'cq') suggest();
});
$('card').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const a = b.dataset.a;
  if (b.dataset.g) {
    const s = b.parentNode.firstChild,
      n = s.children.length,
      i = Math.round(s.scrollLeft / s.clientWidth);
    s.children[(i + +b.dataset.g + n) % n].scrollIntoView({
      behavior: calm ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start'
    });
    return;
  }
  if (b.dataset.i) {
    const f = found[b.dataset.i];
    if (f.n) pick(f, true);
    else {
      draft = { n: f[0], c: f[1], la: f[2], lo: f[3] };
      card();
      const [x, y] = xy(f[2], f[3]);
      fly(x, y, Math.max(T.k, size()[0] / 110), 700);
    }
  } else if (a === 'back') goBack();
  else if (a === 'x') {
    aim = false;
    pick(null);
  } else if (a === 'star') star(sel);
  else if (a === 'unstar') change(sel, { f: 0 }, `${sel.n} left your top 10`);
  else if (a === 'del') drop(sel);
  else if (a?.startsWith('add-')) create(a.slice(4));
  else if (a)
    change(
      sel,
      { s: a },
      a === 'been' ? `${sel.n} marked as visited` : `${sel.n} is back on the list`
    );
};
