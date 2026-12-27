import re, sys, subprocess, time, collections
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
        g.screenshot(path='/tmp/page.png'); b.close()
finally: sv.terminate()
sys.exit('\n'.join(err) if err else print('OK'))
