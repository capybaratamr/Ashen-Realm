#!/bin/sh
# Runs the game's LOGIC in Node with a fake Three.js (no rendering, no real browser). Needs Node 20+. Usage: sh tools/node-harness/run.sh
set -e; HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../.." && pwd); T=$(mktemp -d)
mkdir -p "$T/game"; cp "$ROOT"/*.js "$T/game/"; cp -r "$ROOT/assets" "$T/game/"; echo '{"type":"module"}' > "$T/game/package.json"; cp "$HERE"/*.mjs "$T/"
cd "$T"; echo "== self-test scenarios =="; node --import ./register.mjs run.mjs; echo; echo "== player action scenarios =="; node --import ./register.mjs actions.mjs
