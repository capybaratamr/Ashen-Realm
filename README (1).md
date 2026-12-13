# Node harness (optional QA tool)
Runs the real game modules in Node with a **fake Three.js and fake DOM**: it executes the game's logic (boot, input handling, combat, spells, bosses, saves, loot, progression) and reports PASS/FAIL, but renders nothing.
It can catch crashes, wiring mistakes and logic bugs. It CANNOT verify visuals, real WebGL, audio, real GLB loading, real input devices, or performance (timings here are meaningless).
Run: `sh tools/node-harness/run.sh` (Node 20+). Not needed for the game itself or for GitHub Pages.
