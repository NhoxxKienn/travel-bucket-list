import re, unicodedata
import sys
from pathlib import Path
from html.parser import HTMLParser

class DataScript(HTMLParser):
    def __init__(self):
        super().__init__()
        self.found = False

    def handle_starttag(self, tag, attrs):
        if tag == 'script':
            src = next((value for name, value in attrs if name == 'src'), None)
            if src == 'js/data.js':
                self.found = True

def slug(n):
    n = unicodedata.normalize('NFD', re.sub('đ', 'd', n, flags=re.I))
    return re.sub(' +', '-', re.sub(r'[^A-Za-z0-9_ ]', '', n).lower())
def ids(l): return slug(l.split('|')[0]) + '-' + l.split('|')[1].lower()
def lists(s):
    if not re.search(r'const BEEN\s*=\s*`', s):
        page = DataScript()
        page.feed(s)
        if page.found:
            root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
            s = (root / 'js' / 'data.js').read_text(encoding='utf8')
    return [re.search(r'const %s\s*=\s*`(.*?)`;' % k, s, re.S)[1].split('\n') for k in ('BEEN', 'TRIPS')]
