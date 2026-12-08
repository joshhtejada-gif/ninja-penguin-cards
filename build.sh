#!/bin/bash
# Builds index.html from the parts in src/ and src2d/ (in this order). The game is 2D: SVG fighters, canvas backgrounds and effects, DOM cards.
cd "$(dirname "$0")"
cat src/head.html src/data.js src/audio.js src/util.js src2d/fighter2d.js src2d/body2d.js src2d/head2d.js src2d/rig2d.js src/render2d.js src/looks.js src/anim.js src/peng2d.js src/celebs.js src/stances.js \
    src/effects2d.js src/dojos2d.js src/moves2d.js src/cutscene2d.js src/art.js src/cards2d.js src/game.js src/polish.js src/arch.js src/secret.js src/creator.js src/tokyo.js src/mag.js src/hub2d.js src/ui.js src/polish2.js src/tail.html > index.html
# inline the project fonts (fonts/*.woff2) so they work offline and inside a single file
python3 - <<'PY'
import base64, os
FACES = [('Mochiy Pop One', 'MochiyPopOne'), ('Dela Gothic One', 'DelaGothicOne'), ('M PLUS Rounded 1c', 'MPLUSRounded1c-Black'), ('Oswald', 'Oswald-SemiBold')]
css = ''.join(f"@font-face{{font-family:'{fam}';src:url(data:font/woff2;base64,{base64.b64encode(open(f'fonts/{f}.woff2','rb').read()).decode()}) format('woff2');font-weight:100 900;font-style:normal;font-display:swap}}\n" for fam, f in FACES if os.path.exists(f'fonts/{f}.woff2'))
s = open('index.html').read().replace('/*@FONTS@*/', css, 1)
open('index.html', 'w').write(s)
PY
echo "built index.html ($(wc -l < index.html) lines)"
