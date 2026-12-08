#!/usr/bin/env python3
"""Rebuild the small offline font files in fonts/.

The game uses five free (SIL Open Font License) fonts. This script downloads the
full fonts from the Google Fonts GitHub repo, keeps only the characters the game
actually uses (ASCII, kana, punctuation, and every kanji found in src/), and
writes compact .woff2 files plus their licenses into fonts/.
build.sh then inlines them into index.html, so they work offline.

needs: pip install fonttools brotli
usage: python3 tools/fonts.py [path/to/downloaded/ttf/folder]
"""
import os, re, sys, glob, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'fonts')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '.fontcache')
BASE = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
FONTS = [  # (file in the Google Fonts repo, output name, keep Japanese?)
    ('mochiypopone/MochiyPopOne-Regular.ttf', 'MochiyPopOne', True),
    ('delagothicone/DelaGothicOne-Regular.ttf', 'DelaGothicOne', True),
    ('mplusrounded1c/MPLUSRounded1c-Black.ttf', 'MPLUSRounded1c-Black', True),
    ('oswald/Oswald%5Bwght%5D.ttf', 'Oswald-SemiBold', False),
]

def used_chars():
    text = ''
    for f in glob.glob(os.path.join(ROOT, 'src', '*')):
        text += open(f, encoding='utf-8').read()
    chars = set(c for c in text if ord(c) > 0x2000)
    for a, b in [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2027), (0x2190, 0x2199), (0x2605, 0x2606), (0x25A0, 0x25CF),
                 (0x3000, 0x303F), (0x3040, 0x309F), (0x30A0, 0x30FF), (0xFF01, 0xFF5E)]:
        chars.update(chr(i) for i in range(a, b + 1))
    # drop emoji and other symbols the fonts don't need to carry
    return ''.join(sorted(c for c in chars if not (0x1F000 <= ord(c) <= 0x1FAFF or 0x2600 <= ord(c) <= 0x27BF and c not in '★☆')))

def fetch(path):
    os.makedirs(SRC, exist_ok=True)
    local = os.path.join(SRC, os.path.basename(path).replace('%5B', '[').replace('%5D', ']'))
    if not os.path.exists(local):
        print('downloading', path)
        urllib.request.urlretrieve(BASE + path, local)
    return local

def main():
    chars = used_chars()
    os.makedirs(OUT, exist_ok=True)
    for path, name, jp in FONTS:
        font = TTFont(fetch(path))
        if 'fvar' in font:  # Oswald is a variable font: pin it to SemiBold
            font = instancer.instantiateVariableFont(font, {'wght': 600})
        keep = chars if jp else ''.join(c for c in chars if ord(c) < 0x2200)
        opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
        sub = subset.Subsetter(opts); sub.populate(text=keep); sub.subset(font)
        out = os.path.join(OUT, name + '.woff2')
        font.flavor = 'woff2'; font.save(out)
        names = {r.nameID: r.toUnicode() for r in font['name'].names if r.platformID == 3}
        lic = f"{name}: {names.get(0, '')}\nLicense: {names.get(13, 'SIL Open Font License 1.1')}\n{names.get(14, 'https://openfontlicense.org')}\n"
        open(os.path.join(OUT, name + '.LICENSE.txt'), 'w').write(lic)
        print(f'{name}: {os.path.getsize(out) // 1024} KB')

if __name__ == '__main__':
    main()
