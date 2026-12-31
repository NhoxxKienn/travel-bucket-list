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


def assert_return(page, expected_selector, original_top, preserve=False):
    page.locator('#card [data-a="back"]').click()
    page.wait_for_function(
        """selector => {
          const target = document.querySelector(selector);
          const rect = target.getBoundingClientRect();
          const nav = document.querySelector('.jump').getBoundingClientRect();
          return document.activeElement === target &&
              rect.top >= nav.bottom + 4 && rect.bottom <= innerHeight - 4;
        }""",
        arg=expected_selector,
    )
    if preserve:
        assert abs(page.evaluate('scrollY') - original_top) <= 1


def test_list_return(browser):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844},
        reduced_motion='reduce',
    )
    page.goto('http://localhost:8123/')
    page.locator('#q').fill('Cologne')
    source = page.locator('#regs [data-id="koln-de"]')
    source.wait_for(state='visible')
    selector = '#regs [data-id="koln-de"]'

    def open_source():
        source.evaluate(
            """element => window.scrollTo({
              top: element.getBoundingClientRect().top + scrollY - 250,
              behavior: 'instant'
            })"""
        )
        source.click()
        return page.evaluate('returnTo.top')

    # Unchanged layout keeps the exact original position, even on repeated visits.
    for _ in range(2):
        original_top = open_source()
        assert_return(page, selector, original_top, preserve=True)

    # Grow and shrink content above the source while the map card is open.
    for shift in ('down', 'up'):
        page.evaluate(
            """shift => {
              const spacer = document.createElement('div');
              spacer.id = 'test-spacer';
              spacer.style.height = shift === 'up' ? '1200px' : '0px';
              document.querySelector('#regs').before(spacer);
            }""",
            shift,
        )
        original_top = open_source()
        page.evaluate(
            """shift => {
              document.querySelector('#test-spacer').style.height =
                  shift === 'down' ? '1200px' : '0px';
            }""",
            shift,
        )
        assert_return(page, selector, original_top)
        actual = page.evaluate('scrollY')
        expected = page.evaluate(
            """({selector, top}) => {
              const rect = document.querySelector(selector).getBoundingClientRect();
              const navHeight = document.querySelector('.jump').offsetHeight;
              const targetTop = rect.top + scrollY;
              const targetBottom = rect.bottom + scrollY;
              return Math.min(Math.max(top, targetBottom - innerHeight + 5),
                  targetTop - navHeight - 5);
            }""",
            {'selector': selector, 'top': original_top},
        )
        assert abs(actual - expected) <= 1, f'{shift}: expected minimal scroll'
        assert abs(actual - original_top) > 100, f'{shift}: no effective shift'
        page.locator('#test-spacer').evaluate('(element) => element.remove()')

    # A real status change redraws lists and may move the source.
    original_top = open_source()
    page.locator('#card [data-a="want"]').click()
    assert_return(page, selector, original_top)
    original_top = open_source()
    page.locator('#card [data-a="been"]').click()
    assert_return(page, selector, original_top)

    # A source removed by a list redraw falls back to a visible section heading.
    original_top = open_source()
    page.locator('#q').evaluate(
        """input => {
          input.value = 'no-such-place';
          input.dispatchEvent(new Event('input', {bubbles: true}));
        }"""
    )
    assert_return(page, '#world h2', original_top)

    # A source hidden inside a folded region also returns focus to the heading.
    page.locator('#q').fill('Cologne')
    original_top = open_source()
    page.locator(selector).evaluate(
        "element => { element.closest('details').open = false; }"
    )
    assert_return(page, '#world h2', original_top)

    # Opening another list control replaces the previous return destination.
    page.locator('#q').fill('')
    page.locator('#been button').first.click()
    visited_selector = page.evaluate(
        """() => `#been [data-id="${returnTo.selector.match(/"([^"]+)"/)[1]}"]`"""
    )
    original_top = page.evaluate('returnTo.top')
    assert_return(page, visited_selector, original_top, preserve=True)

    # Search for an existing place from Add a place and return to that button.
    page.locator('#add-place').click()
    original_top = page.evaluate('returnTo.top')
    page.locator('#cq').fill('Cologne')
    page.locator('#sug button').filter(has_text='Cologne').click()
    assert_return(page, '#add-place', original_top, preserve=True)
    page.close()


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
        test_list_return(b)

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
