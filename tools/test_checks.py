import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from names import ids, lists

TOOLS = Path(__file__).resolve().parent
SCRIPTS = [
    'store.js', 'vendor/d3.min.js', 'map.js', 'highlights.js', 'photos.js',
    'js/data.js', 'js/reference.js', 'js/model.js', 'js/map-view.js', 'js/trips.js',
    'js/lists.js', 'js/app.js',
]
DATA = 'const BEEN=`Example|DE|1,2`;\nconst TRIPS=`Trip;want;Europe;1;2;3;4;why;Example|DE|1,2`;'


class NamesTests(unittest.TestCase):
    def test_cologne_seed_keeps_its_original_id(self):
        source = (TOOLS.parent / 'js' / 'data.js').read_text(encoding='utf8')
        been, _ = lists(source)
        self.assertIn('koln-de', {ids(place) for place in been})

    def test_external_app_script_accepts_html_attribute_spacing(self):
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, 'js').mkdir()
            Path(directory, 'js', 'data.js').write_text(DATA, encoding='utf8')
            with patch.object(sys, 'argv', ['check.py', directory]):
                self.assertEqual(lists('<script SRC = "js/data.js"></script>'), lists(DATA))

    def test_script_in_comment_is_not_treated_as_an_asset(self):
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, 'js').mkdir()
            Path(directory, 'js', 'data.js').write_text(DATA, encoding='utf8')
            with patch.object(sys, 'argv', ['check.py', directory]):
                with self.assertRaises(TypeError):
                    lists('<!-- <script src="js/data.js"></script> -->')


class AssetChecksTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        for path in SCRIPTS + ['style.css', 'vendor/fonts.css', 'vendor/fonts/font.woff2']:
            file = self.root / path
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text('', encoding='utf8')
        (self.root / 'vendor/fonts.css').write_text('src: url(fonts/font.woff2)', encoding='utf8')

    def check(self, scripts=None, stylesheet='vendor/fonts.css', prefix=''):
        if scripts is None:
            scripts = [f'<script src="{path}"></script>' for path in SCRIPTS]
        page = '<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="' + stylesheet + '">'
        (self.root / 'index.html').write_text(page + prefix + ''.join(scripts), encoding='utf8')
        return subprocess.run([sys.executable, str(TOOLS / 'check_assets.py'), str(self.root)],
                              capture_output=True, text=True)

    def test_relative_assets_and_synchronous_scripts_pass(self):
        self.assertEqual(self.check().returncode, 0)

    def test_asynchronous_and_nonclassic_scripts_fail(self):
        for attribute in ('defer', 'async="false"', 'nomodule', 'type="module"',
                          'type="application/json"', 'language="vbscript"',
                          'type="text/javascript; charset=utf-8"'):
            with self.subTest(attribute=attribute):
                scripts = [f'<script src="{path}"></script>' for path in SCRIPTS]
                scripts[1] = f'<script {attribute} src="vendor/d3.min.js"></script>'
                result = self.check(scripts)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('script must be synchronous and classic', result.stderr)

    def test_classic_type_is_accepted(self):
        for attribute in ('type="text/javascript"', 'type="application/x-javascript"',
                          'language="javascript1.2"'):
            with self.subTest(attribute=attribute):
                scripts = [f'<script src="{path}"></script>' for path in SCRIPTS]
                scripts[1] = f'<script {attribute} src="vendor/d3.min.js"></script>'
                self.assertEqual(self.check(scripts).returncode, 0)

    def test_scripts_in_nested_templates_do_not_count(self):
        scripts = [f'<script src="{path}"></script>' for path in SCRIPTS]
        scripts[1] = '<template><template>' + scripts[1] + '</template></template>'
        result = self.check(scripts)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('unexpected script order', result.stderr)

    def test_assets_after_template_are_still_counted(self):
        self.assertEqual(self.check(prefix='<template><template></template></template>').returncode, 0)

    def test_self_closing_template_does_not_close_in_html(self):
        result = self.check(prefix='<template/>')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('unexpected script order', result.stderr)

    def test_template_stylesheet_does_not_count(self):
        result = self.check(stylesheet='style.css',
                            prefix='<template><link rel="stylesheet" href="vendor/fonts.css"></template>')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('missing stylesheet link: vendor/fonts.css', result.stderr)

    def test_font_stylesheet_is_required(self):
        result = self.check(stylesheet='style.css')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('missing stylesheet link: vendor/fonts.css', result.stderr)

    def test_css_comments_and_strings_are_not_assets(self):
        (self.root / 'vendor/fonts.css').write_text(
            '''/* src: url(missing.woff2); */
            .example { content: "quoted \\" url(missing.png)"; }
            @font-face { src: url("fonts/font.woff2"); }''', encoding='utf8')
        self.assertEqual(self.check().returncode, 0)

    def test_live_css_url_is_checked_after_comments_and_strings(self):
        (self.root / 'vendor/fonts.css').write_text(
            '''/* url(ignored.woff2) */ .example { content: "url(ignored.png)"; }
            @font-face { src: url("fonts/missing.woff2"); }''', encoding='utf8')
        result = self.check()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('missing stylesheet asset: fonts/missing.woff2', result.stderr)

    def test_origin_relative_page_asset_fails(self):
        result = self.check(stylesheet='/vendor/fonts.css')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('origin-relative asset URL: /vendor/fonts.css', result.stderr)

    def test_origin_relative_stylesheet_asset_fails_even_if_file_exists(self):
        (self.root / 'vendor/fonts.css').write_text('src: url(/fonts/font.woff2)', encoding='utf8')
        result = self.check()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('origin-relative asset URL: /fonts/font.woff2', result.stderr)


if __name__ == '__main__':
    unittest.main()
