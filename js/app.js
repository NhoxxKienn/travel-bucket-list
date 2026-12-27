draw();
(async () => {
  try {
    const dev = !!window.claude?.use;
    $('dev').hidden = !dev;
    $('bk').hidden = dev;
    db = dev ? await window.claude.use('db') : window.localDb || null;
    if (!db) {
      $('mine').hidden = true;
      return;
    }
    db.collection('places').onSnapshot(
      q => {
        const m = {};
        q.docs.forEach(d => (m[d.id] = d.data()));
        P.filter(p => p.own && !m[p.id] && !busy[p.id]).forEach(detach);
        for (const id in m) {
          const d = m[id];
          if (
            !by[id] &&
            !busy[id] &&
            typeof d.n === 'string' &&
            Number.isFinite(d.la) &&
            Number.isFinite(d.lo) &&
            /^[A-Z]{2}$/.test(d.c) &&
            /^[\w-]+$/.test(id)
          )
            attach({ ...d, id, n: d.n.slice(0, 50), s: ST[d.s] ? d.s : 'want' });
        }
        P.forEach(p => {
          if (busy[p.id]) return;
          const d = m[p.id] || {};
          p.s = ST[d.s] ? d.s : p.base;
          p.f = Number.isFinite(d.f) ? d.f : 0;
        });
        if (aim) place();
        else draw();
      },
      () => say('Couldn’t load your saved changes')
    );
    const tm8 = setTimeout(() => {
      if (!TR)
        $('ms').textContent = 'Trips are taking a while to load. Reopen the page to try again.';
    }, 12000);
    db.collection('trips').onSnapshot(
      q => {
        clearTimeout(tm8);
        const l = q.docs.map(d => ({ ...d.data(), id: d.id }));
        BU = l.find(t => t.id === 'budget') || null;
        TR = l.filter(t => t.id !== 'budget' && typeof t.n === 'string');
        if (!TR.length && !BU) {
          $('mine').hidden = true;
          if (!aim) draw();
          return;
        }
        $('mine').hidden = false;
        mine();
        if (!aim) draw();
      },
      () => {
        clearTimeout(tm8);
        $('mine').hidden = true;
      }
    );
  } catch (e) {}
})();
