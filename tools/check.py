import re, sys, subprocess, time, collections, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from names import ids, lists
R = Path(sys.argv[1]); s = (R/'index.html').read_text(encoding='utf8'); bad = []
place = re.compile(r'^[^|;+`]+\|[A-Z]{2}\|-?\d*\.?\d+,-?\d*\.?\d+(\|u)?$')
been, trips = lists(s)
allp = list(been)
for t in trips:
    f = t.split(';')
    if len(f) != 9: bad.append('trip needs 9 fields: ' + t[:60]); continue
    allp += f[8].split('+')
    if not (f[3].isdigit() and f[4].isdigit() and f[5].isdigit() and int(f[4]) <= int(f[5])): bad.append('nights or prices: ' + f[0])
bad += ['bad place: ' + p for p in allp if not place.match(p)]
if not bad: bad += ['duplicate place: ' + i for i, n in collections.Counter(map(ids, allp)).items() if n > 1]
for f in R.rglob('*'):
    if '.git' not in f.parts and re.search(r'backup.*\.json$', f.name): bad.append('private backup in repo: ' + f.name)
for w in ('Flights, paid', 'Hotel voucher', '"pot"'):
    if any(w in f.read_text(encoding='utf8') for f in [*R.glob('*.*'), *R.glob('js/*.*')] if f.suffix in ('.html', '.js', '.json', '.md')): bad.append('private trip data: ' + w)
if bad: sys.exit('\n'.join(bad))
from playwright.sync_api import sync_playwright
sv = subprocess.Popen([sys.executable, '-m', 'http.server', '8123', '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        try: b = p.chromium.launch(args=['--no-sandbox'])
        except Exception: b = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        g = b.new_page(viewport={'width': 390, 'height': 844}); err = []
        g.on('pageerror', lambda e: err.append(str(e)))
        g.on('response', lambda r: err.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
        g.goto('http://localhost:8123/'); g.wait_for_timeout(1500)
        if not g.locator('#been button').count(): err.append('visited list is empty')
        print(g.locator('#been button').count(), 'places visited,', len(trips), 'trips')
        g.locator('#been button').first.click()
        if g.locator('#card').get_attribute('hidden') is not None: err.append('place card did not open')
        g.locator('#key button').nth(1).click(); g.locator('#kind button').nth(1).click()
        g.locator('#rnd').click(); g.locator('#views button').nth(1).click()
        g.wait_for_timeout(1000)
        if not g.locator('#trips article').count(): err.append('no trips listed')
        g.screenshot(path='/tmp/page.png')

        # Import an older backup and exercise both the place and trip references.
        backup = {
            'places': {'koln-de': {'s': 'want', 'f': 1}},
            'trips': {'test-trip': {'n': 'Test trip', 'st': 'planned', 'places': ['koln-de']}},
        }
        g.on('dialog', lambda dialog: dialog.accept())
        g.locator('#bkfile').set_input_files({
            'name': 'test.json',
            'mimeType': 'application/json',
            'buffer': json.dumps(backup).encode(),
        })
        g.wait_for_function(
            "() => by['koln-de'].s === 'want' && by['koln-de'].f === 1 && "
            "TR?.some(t => t.id === 'test-trip')"
        )
        assert g.evaluate("by['koln-de'].n") == 'Cologne'
        g.locator('#tl [data-t="test-trip"]').click()
        assert g.locator('#card h3').inner_text() == 'Cologne'
        g.locator('#tl [data-d="test-trip"]').click()
        g.wait_for_function(
            "() => JSON.parse(localStorage.getItem('travel-bucket-list'))"
            ".places['koln-de'].s === 'been'"
        )
        g.reload()
        g.wait_for_function(
            "() => by['koln-de'].s === 'been' && by['koln-de'].f === 1 && "
            "TR?.some(t => t.id === 'test-trip' && t.st === 'done')"
        )
        for query in ('Köln', 'Koln', 'Cologne', 'kö'):
            g.locator('#q').fill(query)
            place = g.locator('#regs [data-id="koln-de"]')
            assert place.count() == 1, f'{query}: expected Cologne in All places'
            assert place.inner_text() == 'Cologne'
        g.locator('#q').fill('')
        for query in ('Köln', 'Koln', 'Cologne', 'ko'):
            g.locator('#add-place').click()
            g.locator('#cq').fill(query)
            g.wait_for_function("() => cities !== null")
            suggestion = g.locator('#sug button').filter(has_text='Cologne')
            assert suggestion.count() == 1, f'{query}: expected one existing Cologne suggestion'
            assert 'on your map' in suggestion.inner_text()
            suggestion.click()
            assert g.locator('#card h3').inner_text() == 'Cologne'
            assert g.locator('#card [data-a="del"]').count() == 0
        b.close()
finally: sv.terminate()
sys.exit('\n'.join(err) if err else print('OK'))
