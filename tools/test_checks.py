import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from names import lists

TOOLS = Path(__file__).resolve().parent
SCRIPTS = ['store.js', 'vendor/d3.min.js', 'map.js', 'highlights.js', 'photos.js', 'app.js']
DATA = 'const BEEN=`Example|DE|1,2`;\nconst TRIPS=`Trip;want;Europe;1;2;3;4;why;Example|DE|1,2`;'


class NamesTests(unittest.TestCase):
    def test_external_app_script_accepts_html_attribute_spacing(self):
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, 'app.js').write_text(DATA, encoding='utf8')
            with patch.object(sys, 'argv', ['check.py', directory]):
                self.assertEqual(lists('<script SRC = "app.js"></script>'), lists(DATA))

    def test_script_in_comment_is_not_treated_as_an_asset(self):
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, 'app.js').write_text(DATA, encoding='utf8')
            with patch.object(sys, 'argv', ['check.py', directory]):
                with self.assertRaises(TypeError):
                    lists('<!-- <script src="app.js"></script> -->')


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

    def check(self, scripts=None, stylesheet='vendor/fonts.css'):
        scripts = scripts or [f'<script src="{path}"></script>' for path in SCRIPTS]
        page = '<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="' + stylesheet + '">'
        (self.root / 'index.html').write_text(page + ''.join(scripts), encoding='utf8')
        return subprocess.run([sys.executable, str(TOOLS / 'check_assets.py'), str(self.root)],
                              capture_output=True, text=True)

    def test_relative_assets_and_synchronous_scripts_pass(self):
        self.assertEqual(self.check().returncode, 0)

    def test_asynchronous_and_nonclassic_scripts_fail(self):
        for attribute in ('defer', 'async="false"', 'nomodule', 'type="module"',
                          'type="application/json"', 'language="vbscript"'):
            with self.subTest(attribute=attribute):
                scripts = [f'<script src="{path}"></script>' for path in SCRIPTS]
                scripts[1] = f'<script {attribute} src="vendor/d3.min.js"></script>'
                result = self.check(scripts)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('script must be synchronous and classic', result.stderr)

    def test_classic_type_is_accepted(self):
        for attribute in ('type="text/javascript"', 'type="text/javascript; charset=utf-8"',
                          'type="application/x-javascript"', 'language="javascript1.2"'):
            with self.subTest(attribute=attribute):
                scripts = [f'<script src="{path}"></script>' for path in SCRIPTS]
                scripts[1] = f'<script {attribute} src="vendor/d3.min.js"></script>'
                self.assertEqual(self.check(scripts).returncode, 0)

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
