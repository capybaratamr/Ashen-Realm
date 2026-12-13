# Ashen Realm
A browser dark-fantasy action RPG. Three.js 0.160.0 + vanilla ES modules, no build step, GitHub Pages compatible. Work in progress; never run in a real browser by its author (see REVIEW_PACKET.md for exactly what has and has not been verified).

## Run
Online: your GitHub Pages URL. Locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000 and click the game to capture the mouse.

## Controls
| Key | Action | Key | Action |
|---|---|---|---|
| WASD / mouse | move / camera | Q / R | lock on / switch target |
| Shift | sprint | 1 / 2 | previous / next owned weapon |
| Space | roll (backstep if still) | C | weapon skill |
| F | jump | T (hold) / Z / M | cast / next spell slot / manage spells |
| Left click | light attack, combo, plunge (air), riposte | V / B | Crimson / Cerulean flask |
| Right click | guard (just before a hit = parry) | G | interact: pillar / chest / lever / talk / boss challenge |
| E (hold) or Ctrl + hold Left click | charged strike (slower, hits harder) | X / U | infuse / upgrade at the anvil |
| Y | call your horse / mount / dismount | N | full map |
| P | save / load | H | help and lore |
| K | skip tutorial | Esc | pause + settings |
| Enter | continue dialogue / skip boss cinematic | F3 | performance overlay |

Pillars create safe rest areas. The map starts fogged and reveals explored ground as you travel.

## What is in it
- **Opening:** pick a class, watch the intro cinematic (a Ring Stayer knocks you out), wake in the Castle Dungeon, find your gear, fight Ring Stayers, loot them, and climb out. The dungeon is lit by real torch lights and a lantern that follows you (only inside the dungeon).
- **The Stranger** meets you outside, gives you a permanent horse and the Kindling Stone, and explains the leveling pillars. Y calls, mounts and dismounts the horse; G at a pillar rests, levels up and travels.
- **Gear:** you start unarmed; your class kit is found in the dungeon. Armor is worn per slot (head, chest, hands, legs): 13 sets with simple placeholder models, one distinct set per class, and an unarmored character shows no armor. Weapons, spells and armor pieces are found (chests, bosses, enemy drops).
- **World:** an irregular 940 m north-to-south continent with a walled Hollow Keep town on the southern cape; nine distinct biomes, mountain scarps, river valleys, the Sable River, Brine Lake, branching roads, and 18 rest pillars. Pillars calm nearby enemies and bosses, and enemy groups are kept well away from their sanctuaries.
- **Exploration:** the local map and full map uncover terrain as you travel, keep explored ground visible, and mark discovered sites and pillars. Find 22 named landmarks, camps, forts, caves, caches, quest clues, minibosses, and a hidden underground branch beneath Rootgate Cave. Relight the Mourners' Chapel brazier, and gather all nine regional pillars to open the Northstar Observatory. A few buried caches sit behind breakable false walls.
- **Quest status:** the Mourners' Chapel brazier is the one implemented optional side quest; landmark clues and caches are exploration rewards. Multi-step side quests and the king's questline are not implemented yet.
- **World encounters:** 9 enemy types and 9 bosses. Bosses require a deliberate challenge interaction; Pargillion guards the enclosed throne hall, drops the unique curved blade Death, and keeps the northern gate sealed until defeated. Region-specific weather and scenery, day/night, and New Game+.
- **Hollow Keep:** terraced battlements, a fortified stone great hall with a raised spire and portcullis, an inn, smithy, chapel, market hall, barracks, stable, paved square, and Ring Stayer patrols. The Sable Bridge deck follows the road across its river channel.
- **Systems:** 28 weapons + Bare Fists, 27 spells, flasks (refilled by resting and by respawning), motes, equip load, 5 save slots, synthesized audio, settings with post-processing.

## Layout
`main.js` wiring and loop | `player.js` `armor.js` | `intro.js` `dungeon.js` `npc.js` `dialogue.js` | `combat.js` | `enemies.js` `bosses.js` | `magic.js` `items.js` `loot.js` `classes.js` | `progress.js` | `world.js` `regions.js` `castle.js` `extras.js` | `guide.js` `ui.js` `settings.js` `debug.js` | `save.js` `audio.js` | `models.js` `assets.js` `charmodel.js` | `lore.js` | `selftest.js` `util.js`

## Story text
All lore and NPC dialogue live in `lore.js` (placeholder until the real lore is written). See `LORE_FOR_FRIEND.md`.

## 3D models
Procedural models are the fallback; GLB models plug in without code changes once listed in `assets/manifest.json`. Docs: `ASSET_PIPELINE.md` (architecture), `ASSET_SPEC.md` (requirements and prompts), `PILOT_PROMPTS.md` (first batch).

## Testing
Open `index.html?selftest` for the project's scripted in-browser checks. They have not been run against this expanded-world revision. F3 shows a live performance overlay. Optional: `sh tools/node-harness/run.sh` runs the logic in Node with a fake Three.js (no rendering; see tools/node-harness/README.md).
