#!/bin/bash
# Builds preview/lab.html into preview/index.html (the 2D fighter preview) with the project fonts inlined.
cd "$(dirname "$0")"
python3 - "$@" <<'PY'
import base64, os
FACES = [('Mochiy Pop One', 'MochiyPopOne'), ('Dela Gothic One', 'DelaGothicOne'), ('M PLUS Rounded 1c', 'MPLUSRounded1c-Black'), ('Oswald', 'Oswald-SemiBold')]
css = ''.join(f"@font-face{{font-family:'{fam}';src:url(data:font/woff2;base64,{base64.b64encode(open(f'fonts/{f}.woff2','rb').read()).decode()}) format('woff2');font-weight:100 900}}\n" for fam, f in FACES)
code = ''.join(open(f'src2d/{f}').read() for f in ['fighter2d.js', 'body2d.js', 'head2d.js', 'rig2d.js'])
s = open('preview/lab.html').read().replace('/*@FONTS@*/', css, 1).replace('/*@CODE@*/', code, 1)
open('preview/index.html', 'w').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>\n' + s + '\n</body></html>\n')
import sys
if len(sys.argv) > 1: open(sys.argv[1], 'w').write(s)  # the bare page, for publishing as an artifact
print('built preview/index.html', os.path.getsize('preview/index.html') // 1024, 'KB')
PY
