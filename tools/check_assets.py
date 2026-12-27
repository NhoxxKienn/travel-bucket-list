import argparse, re, sys
from pathlib import Path
from urllib.parse import unquote, urlsplit
from html.parser import HTMLParser

parser = argparse.ArgumentParser()
parser.add_argument('root', nargs='?', default='.')
args = parser.parse_args()

root = Path(args.root)
page = (root / 'index.html').read_text(encoding='utf8')
errors = []

class PageAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stylesheets = []
        self.scripts = []
        self.inline_styles = False
        self.inline_scripts = False
        self.event_handlers = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'style':
            self.inline_styles = True
        elif tag == 'script':
            if attrs.get('src'):
                self.scripts.append(attrs['src'])
            else:
                self.inline_scripts = True
        elif tag == 'link' and 'stylesheet' in (attrs.get('rel') or '').lower().split():
            if attrs.get('href'):
                self.stylesheets.append(attrs['href'])
        if any(name.startswith('on') for name in attrs):
            self.event_handlers = True

assets = PageAssets()
assets.feed(page)

if 'style.css' not in assets.stylesheets:
    errors.append('missing stylesheet link: style.css')
if 'app.js' not in assets.scripts:
    errors.append('missing application script: app.js')
if assets.inline_styles:
    errors.append('inline styles remain in index.html')
if assets.inline_scripts:
    errors.append('inline scripts remain in index.html')
if assets.event_handlers:
    errors.append('inline event handlers remain in index.html')

expected_scripts = ['store.js', 'vendor/d3.min.js', 'map.js', 'highlights.js', 'photos.js', 'app.js']
if assets.scripts != expected_scripts:
    errors.append('unexpected script order: ' + ', '.join(assets.scripts))

def local_file(base, url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path:
        return None
    return (base / unquote(parts.path.lstrip('/'))).resolve()

for ref in assets.scripts + assets.stylesheets:
    target = local_file(root, ref)
    if target and not target.is_file():
        errors.append('missing page asset: ' + ref)

for ref in assets.stylesheets:
    stylesheet = local_file(root, ref)
    if not stylesheet or not stylesheet.is_file():
        continue
    css = stylesheet.read_text(encoding='utf8')
    for url in re.findall(r'url\(\s*([\'"]?)(.*?)\1\s*\)', css, re.I):
        target = local_file(stylesheet.parent, url[1].strip())
        if target and not target.is_file():
            errors.append(f'missing stylesheet asset: {url[1]} (from {ref})')

if errors:
    sys.exit('\n'.join(errors))

print('Page asset checks OK')
