// Keeps ticks, stars, own places and private trips in this browser (localStorage).
// Offers the small part of the document-database interface that index.html calls.
(() => {
  const KEY = 'travel-bucket-list',
    NAMES = ['places', 'trips'],
    subs = { places: [], trips: [] };
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const clean = x =>
    Object.fromEntries(
      NAMES.map(n => [
        n,
        Object.fromEntries(
          Object.entries(isObj(x?.[n]) ? x[n] : {}).filter(
            ([id, d]) => /^[\w-]+$/.test(id) && isObj(d)
          )
        )
      ])
    );
  const read = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY)));
    } catch {
      return clean(null);
    }
  };
  const write = s => localStorage.setItem(KEY, JSON.stringify(s)); // throws if storage is full or blocked
  const snap = n => ({ docs: Object.entries(read()[n]).map(([id, d]) => ({ id, data: () => d })) });
  const tell = n => subs[n].forEach(f => f(snap(n)));
  const edit = async (path, fn) => {
    const [n, id] = path.split('/'),
      s = read();
    fn(s[n], id);
    write(s);
    setTimeout(tell, 0, n);
  };
  window.localDb = {
    collection: n => ({
      onSnapshot(f) {
        subs[n].push(f);
        setTimeout(() => f(snap(n)), 0);
      }
    }),
    doc: path => ({
      set: d =>
        edit(path, (c, id) => {
          c[id] = d;
        }),
      delete: () =>
        edit(path, (c, id) => {
          delete c[id];
        })
    })
  };
  addEventListener('storage', e => {
    if (e.key === KEY || e.key === null) NAMES.forEach(tell);
  }); // other tabs

  document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id),
      note = t => {
        $('bkmsg').textContent = t;
      };
    $('bksave').onclick = () => {
      const a = document.createElement('a'),
        u = URL.createObjectURL(
          new Blob([JSON.stringify(read(), null, 1)], { type: 'application/json' })
        );
      a.href = u;
      a.download = 'travel-backup.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
      note('Backup downloaded.');
    };
    $('bkload').onclick = () => $('bkfile').click();
    $('bkfile').onchange = async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const raw = JSON.parse(await f.text());
        if (!isObj(raw) || !NAMES.some(n => isObj(raw[n]))) throw 0;
        const s = clean(raw),
          count = n => Object.keys(s[n]).length;
        if (
          !confirm(
            `Replace what is saved in this browser with ${count('places')} changed places and ${count('trips')} trip records?`
          )
        )
          return;
        try {
          write(s);
        } catch {
          note('This browser would not save the backup.');
          return;
        }
        NAMES.forEach(tell);
        note('Backup loaded.');
      } catch {
        note('That file is not a travel backup.');
      }
    };
  });
})();
