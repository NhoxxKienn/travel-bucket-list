"""Write places ticked off in the draft copy into js/data.js and js/reference.js.
Usage: promote.py REPO PLACES_FILE   (one JSON object per line: {"id":..., "data":{...}})
Only visited places are used. Stars and removed ticks are reported, never applied."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from names import ids, lists
root = Path(sys.argv[1]); f = root/'js'/'data.js'; s = f.read_text(encoding='utf8'); been, trips = lists(s)
rf = root/'js'/'reference.js'; r = rf.read_text(encoding='utf8')
inbeen = set(map(ids, been)); intrip = {ids(p) for t in trips for p in t.split(';')[8].split('+')}
OV = re.compile(r"(// Visited places that also belong to a trip\n// prettier-ignore\nconst VISITED_IN_TRIPS=\[)(.*?)(\];)")
over = re.findall(r"'([^']+)'", OV.search(r)[2]); done = []; skip = []
for l in Path(sys.argv[2]).read_text(encoding='utf8').splitlines():
    if not l.strip(): continue
    d = json.loads(l); i, d = d['id'], d.get('data') or {}
    if d.get('s') != 'been':
        if i in inbeen or i in over: skip.append(f'{i}: tick removed in the draft, still visited on the live page')
        elif i.startswith('own-'): skip.append(f"{i}: {d.get('n')} was added as a wish, needs a trip")
        continue
    if i in inbeen or i in over: continue
    if i in intrip: over.append(i); done.append(i); continue
    n, c, la, lo = (d.get(k) for k in ('n', 'c', 'la', 'lo'))
    if not (isinstance(n, str) and re.fullmatch(r'[^|;+`$\\<>\n]{1,50}', n) and re.fullmatch(r'[A-Z]{2}', str(c)) and all(isinstance(x, (int, float)) for x in (la, lo))):
        skip.append(f'{i}: incomplete or unknown place'); continue
    line = f'{n}|{c}|{round(la, 2):g},{round(lo, 2):g}'; k = ids(line)
    if k in inbeen or k in over: skip.append(f'{i}: {n} is already visited, the draft copy of it can go'); continue
    if k in intrip: over.append(k)
    else: been.append(line); inbeen.add(k)
    done.append(f'{i} -> {k}')
r = OV.sub(lambda m: m[1] + ','.join(f"'{x}'" for x in over) + m[3], r)
s = re.sub(r'(const BEEN\s*=\s*`).*?(`;)', lambda m: m[1] + '\n'.join(been) + m[2], s, flags=re.S)
f.write_text(s, encoding='utf8'); rf.write_text(r, encoding='utf8')
print('PROMOTED', *done or ['nothing'], sep='\n  '); print('NOT APPLIED', *skip or ['nothing'], sep='\n  ')
