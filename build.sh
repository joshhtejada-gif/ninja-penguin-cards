#!/bin/bash
# Builds index.html from the parts in src/ (in this order).
cd "$(dirname "$0")"
cat src/head.html src/data.js src/audio.js src/util.js src/render.js src/dojos_a.js src/dojos_b.js src/arenas.js src/anim.js src/fighter.js src/body.js src/clothes.js src/effects.js src/moves.js src/cutscene.js \
    src/art.js src/cards.js src/game.js src/polish.js src/creator.js src/tokyo.js src/hub.js src/ui.js > index.html
echo "built index.html ($(wc -l < index.html) lines)"
