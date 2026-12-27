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
        self.template_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag == 'template':
            self.template_depth += 1
        attributes = {}
        for name, value in attrs:
            attributes.setdefault(name, value)
        attrs = attributes
        if tag == 'style':
            self.inline_styles = True
        elif tag == 'script':
            if attrs.get('src'):
                if not self.template_depth:
                    self.scripts.append(attrs['src'])
                    script_type = (attrs.get('type') or '').strip().lower()
                    if 'type' not in attrs and attrs.get('language'):
                        script_type = 'text/' + attrs['language'].strip().lower()
                    if (any(name in attrs for name in ('async', 'defer', 'nomodule'))
                            or (script_type and script_type not in javascript_types)):
                        errors.append('script must be synchronous and classic: ' + attrs['src'])
            else:
                self.inline_scripts = True
        elif tag == 'link' and 'stylesheet' in (attrs.get('rel') or '').lower().split():
            if attrs.get('href') and not self.template_depth:
                self.stylesheets.append(attrs['href'])
        if any(name.startswith('on') for name in attrs):
            self.event_handlers = True

    def handle_endtag(self, tag):
        if tag == 'template' and self.template_depth:
            self.template_depth -= 1

    def handle_startendtag(self, tag, attrs):
        if tag == 'template':
            self.handle_starttag(tag, attrs)
        else:
            super().handle_startendtag(tag, attrs)

assets = PageAssets()
assets.feed(page)

for stylesheet in ('style.css', 'vendor/fonts.css'):
    if stylesheet not in assets.stylesheets:
        errors.append('missing stylesheet link: ' + stylesheet)
for script in ('js/data.js', 'js/app.js'):
    if script not in assets.scripts:
        errors.append('missing application script: ' + script)
if assets.inline_styles:
    errors.append('inline styles remain in index.html')
if assets.inline_scripts:
    errors.append('inline scripts remain in index.html')
if assets.event_handlers:
    errors.append('inline event handlers remain in index.html')

expected_scripts = [
    'store.js', 'vendor/d3.min.js', 'map.js', 'highlights.js', 'photos.js',
    'js/data.js', 'js/reference.js', 'js/model.js', 'js/map-view.js', 'js/trips.js',
    'js/lists.js', 'js/app.js',
]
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
    pattern = r'''/\*[\s\S]*?(?:\*/|$)|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|(?<![\w-])url\(\s*(?:"(?P<double>(?:\\[\s\S]|[^"\\])*)"|'(?P<single>(?:\\[\s\S]|[^'\\])*)'|(?P<bare>[^'")]*?))\s*\)'''
    for match in re.finditer(pattern, css, re.I):
        url = next((value for value in match.group('double', 'single', 'bare') if value is not None), None)
        if url is None:
            continue
        target = local_file(stylesheet.parent, url.strip())
        if target and not target.is_file():
            errors.append(f'missing stylesheet asset: {url} (from {ref})')

if errors:
    sys.exit('\n'.join(errors))

print('Page asset checks OK')
