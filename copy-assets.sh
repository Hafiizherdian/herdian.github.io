#!/usr/bin/env bash
set -euo pipefail

P="${1:?isi dengan path folder 'Tiny Swords (Free Pack)'}"
D="public/game-assets"
mkdir -p "$D"

D_="$P/Terrain/Decorations"
R="$P/Terrain/Resources"
U="$P/Units"

cp "$D_/Bushes/Bushe2.png" "$D/bush2.png"
cp "$D_/Bushes/Bushe3.png" "$D/bush3.png"
cp "$D_/Rocks/Rock1.png" "$D/rock1.png"
cp "$D_/Rocks/Rock2.png" "$D/rock2.png"
cp "$D_/Rocks in the Water/Water Rocks_01.png" "$D/waterrock.png"
cp "$D_/Rubber Duck/Rubber duck.png" "$D/duck.png"
cp "$D_/Clouds/Clouds_01.png" "$D/cloud1.png"
cp "$D_/Clouds/Clouds_04.png" "$D/cloud2.png"
cp "$P/Terrain/Tileset/Water Foam.png" "$D/foam.png"
cp "$R/Wood/Trees/Tree2.png" "$D/tree2.png"
cp "$R/Wood/Trees/Tree3.png" "$D/tree3.png"
cp "$R/Wood/Trees/Stump 1.png" "$D/stump.png"
cp "$R/Gold/Gold Stones/Gold Stone 2.png" "$D/gold.png"
cp "$U/Red Units/Warrior/Warrior_Idle.png" "$D/warrior.png"
cp "$U/Purple Units/Monk/Idle.png" "$D/monk.png"
cp "$U/Yellow Units/Archer/Archer_Idle.png" "$D/archer.png"
cp "$U/Yellow Units/Pawn/Pawn_Run.png" "$D/courier.png"