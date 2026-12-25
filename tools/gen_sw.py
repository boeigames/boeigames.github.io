#!/usr/bin/env python3
"""Schrijft sw.js opnieuw met de lijst van alle bestanden en een versie op basis van hun inhoud.
Draai dit na elke wijziging, voor je commit: python3 tools/gen_sw.py"""
import hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_DIRS = {'.git', 'tools', '.github', '.claude', '.spannercg'}
SKIP_FILES = {'.git', 'sw.js', 'meldingen.json', 'README.md', 'CLAUDE.md', 'CHANGELOG.md', '.nojekyll', '.gitignore'}
files = sorted((p for p in ROOT.rglob('*') if p.is_file()
               and not (set(p.relative_to(ROOT).parts[:-1]) & SKIP_DIRS)
               and p.name not in SKIP_FILES), key=lambda p: p.relative_to(ROOT).as_posix())
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(ROOT).as_posix().encode()); h.update(p.read_bytes())
version = h.hexdigest()[:10]
assets = ['./'] + [p.relative_to(ROOT).as_posix() for p in files]
# mappen met een index.html ook als map-URL cachen (toeper/ naast toeper/index.html)
assets += [a[:-len('index.html')] for a in assets if a.endswith('/index.html')]
lines = ',\n  '.join(repr(a) for a in assets)
tpl = (ROOT / 'tools' / 'sw.template.js').read_text()
(ROOT / 'sw.js').write_text(tpl.replace('__VERSION__', version).replace('__ASSETS__', lines))
print(f'sw.js: versie {version}, {len(assets)} bestanden')
