import re, unicodedata
import sys
from pathlib import Path
def slug(n):
    n = unicodedata.normalize('NFD', re.sub('đ', 'd', n, flags=re.I))
    return re.sub(' +', '-', re.sub(r'[^A-Za-z0-9_ ]', '', n).lower())
def ids(l): return slug(l.split('|')[0]) + '-' + l.split('|')[1].lower()
def lists(s):
    if 'const BEEN=`' not in s and re.search(r'<script\b[^>]*\bsrc=["\']app\.js["\']', s, re.I):
        root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
        s = (root / 'app.js').read_text(encoding='utf8')
    return [re.search(r'const %s=`(.*?)`;' % k, s, re.S)[1].split('\n') for k in ('BEEN', 'TRIPS')]
