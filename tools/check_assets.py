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

javascript_types = {
    'application/ecmascript', 'application/javascript', 'application/x-ecmascript',
    'application/x-javascript', 'text/ecmascript', 'text/javascript',
    'text/javascript1.0', 'text/javascript1.1', 'text/javascript1.2',
    'text/javascript1.3', 'text/javascript1.4', 'text/javascript1.5',
    'text/jscript', 'text/livescript', 'text/x-ecmascript', 'text/x-javascript',
}

class PageAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stylesheets = []
        self.scripts = []
        self.inline_styles = False
        self.inline_scripts = False
        self.event_handlers = False

    def handle_starttag(self, tag, attrs):
        attributes = {}
        for name, value in attrs:
            attributes.setdefault(name, value)
        attrs = attributes
        if tag == 'style':
            self.inline_styles = True
        elif tag == 'script':
            if attrs.get('src'):
                self.scripts.append(attrs['src'])
                script_type = (attrs.get('type') or '').strip().lower()
                if 'type' not in attrs and attrs.get('language'):
                    script_type = 'text/' + attrs['language'].strip().lower()
                if (any(name in attrs for name in ('async', 'defer', 'nomodule'))
                        or (script_type and script_type.split(';', 1)[0].strip() not in javascript_types)):
                    errors.append('script must be synchronous and classic: ' + attrs['src'])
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
    if parts.path.startswith('/'):
        errors.append('origin-relative asset URL: ' + url)
        return None
    return (base / unquote(parts.path)).resolve()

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
