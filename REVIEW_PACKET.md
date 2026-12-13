# Ashen Realm: review packet for the Technical Director (round 2)

> Historical review notes follow. The current archive has advanced beyond the Round 4 snapshot near the end of this file; see the technical-director follow-up for the current review state.

## Scope and state
Three.js 0.160.0 dark-fantasy action RPG, vanilla ES modules, no build step, GitHub Pages compatible. 26 modules, ~1588 lines. Feature scope: 6 regions, 9 enemy types, 9 bosses, 27 weapons, 27 spells, 8 classes, castle start, item discovery, saves, audio, settings. Phase 9 (towns, trading, quests) is NOT started. Lore is placeholder (lore.js unchanged this round).

## Your 8 findings and what was done
1. Primitive models -> still the fallback; the GLB path now exists (ModelSlot) but no model has been generated, so nothing has replaced a primitive yet.
2. No central asset pipeline -> assets.js v2 + ASSET_PIPELINE.md.
3. Procedural fallbacks must remain -> yes, untouched; ModelSlot restores them on any failure.
4. Caching, error handling, animation, optimization -> implemented (cache + de-dupe, timeout/retry, validation budgets, AnimatedModel, shared geometry, distant-enemy sleep). Draco, instancing, LOD, lazy loading: not done.
5. Never browser-tested -> still true. Added index.html?selftest (scripted scenarios) and an F3 overlay so a real test pass is one click. I have NOT run them.
6. Phase 9 unfinished -> acknowledged, not started.
7. Lore placeholders preserved -> lore.js untouched.
8. Docs -> README, ASSET_PIPELINE, ASSET_SPEC, PILOT_PROMPTS, TODO, CHANGELOG refreshed.

## Architecture verified by inspection (script)
Import graph resolves. Cycles exist: world -> enemies -> world, and world -> enemies -> loot -> magic -> world. They work because cross-module values are only used inside functions, never at module load. Please judge whether they should be broken. main.js now exposes step() and window.__ashen. A hidden-collision catch: Player already used `slot` for the spell index, so the model binding is named `glb`.

## Bugs found and fixed this round
Typing in text fields triggered hotkeys; enemies/bosses ignored walls and props; pack-alert aggro never expired; all enemies updated every frame regardless of distance; quality change did not resize the composer; missing favicon (console 404); a latent temporal-dead-zone risk on `post` in the resize handler.

## Verified, and how
1. Syntax of every module (node --check) and that every named import resolves to an export.
2. **Logic executed in Node with a fake Three.js and fake DOM** (tools/node-harness, run with `sh tools/node-harness/run.sh`): the real game modules boot, run 120+ frames, and pass 19 scripted scenarios (all 8 class kits, all 27 spells cast, loot pools, save round trip, combat/status, enemy-vs-castle-wall collision, hotkey typing guard, asset loader error handling, clip-name mapping, ModelSlot attach/fallback, all 9 bosses engage -> telegraph -> die -> drop relic, performance probe) plus 20 player-action scenarios (roll, attack, guard, charged heavy, cast, flask, jump, weapon skill, weapon/spell cycling, mount, chest, beacon rest, leveling gate before/after the Kindling Stone, smith costs, parry + riposte, overweight no-roll, frost slow, fall damage, death + motes drop + respawn, New Game+, UI panels). Result at the time of writing: all pass.
3. The GLB test fixture's structure (independent re-parse).

## NOT verified
This harness uses a FAKE Three.js: it proves the logic and wiring run without errors, but nothing about rendering, real WebGL, how anything looks, audio, real mouse/keyboard/pointer-lock behavior, real GLB loading, skinned-model playback, post-processing, or true performance (harness timings are meaningless). The game has still never been run in a real browser by me. The in-browser self-test (`?selftest`) is written but not run.

## What running the logic found (all fixed)
- Boot crash: a mid-line // comment I inserted in world.js swallowed `return world;`, so buildWorld returned undefined (browser error: "Cannot set properties of undefined (setting 'scene')" at main.js:26). A syntax check cannot detect this class of bug.
- Phase 4 bug: spell objects used `n` for both the name and a projectile/strike count. Spells without a count (Arcane Dart, Prism Lance, Ember Orb, Stormcall Bolt, Soul Spear) never fired, and five spells (Shatterfrost Shards, Meteor Rain, Crushing Weight, Smiting Bolt, Heaven's Rain) had their names replaced by numbers. Count is now `count`.
- Death: dropped motes were picked up again within a frame because the dead body still stood on the spot.

## Known limitations
Melee uses an instant arc test, not swept hitboxes. Enemies have no pathfinding (they slide along obstacles). Performance unprofiled. The pause menu opens on pointer-lock loss (heuristic). Pointer-lock, audio autoplay and post-processing dynamic imports can fail silently on some browsers. Balance is untuned. The two CommonJS-style hazards I hit earlier (a // comment swallowing a closing brace) were caught only by syntax checks; please review long one-line methods in player.js and bosses.js.

## Questions for review
- Are the module cycles acceptable or should a registry/service object replace direct imports?
- Is per-instance material cloning (for hit flash) acceptable for ~45 skinned enemies, or should flash use a shader uniform / outline pass?
- Is the logical-clip + ModelSlot design the right seam for skeletal characters, given procedural animation currently drives arm/legs?

## Round 3 (expansion spec phases 1-4)
Implemented: flask fix, intro cinematic, castle dungeon tutorial, per-slot armor with class-specific sets, Ring Stayers (placeholder model, stationary AI, three weapon tempos, lootable bodies), bare fists, Ctrl charged attacks. (An underwater look was built and then removed at the user's request.) Not started: phases 5-16 (see TODO.md).
Verified in the Node harness (fake Three.js, no rendering): all 28 self-test scenarios and 21 action scenarios pass, including repeated deaths refilling flasks, the full cinematic -> dungeon -> kit -> fight -> loot -> exit flow, a grid-based reachability check that every dungeon room is connected and the complex is sealed, per-weapon windup timing (sword 39, axe 63, spear 48 frames), and Ctrl-charge damage/timing (light 16 @ frame 9, Ctrl tap 45 @ 34, Ctrl held 71 @ 55).
Not verified: how the cinematic and dungeon LOOK (camera framing, lighting, fog, how the armor placeholders look on the body), real keyboard/mouse feel (Ctrl+click behavior varies by OS/browser), audio, performance in a real browser.
Review points: (1) the dungeon adds ~170 wall colliders to the shared collider list that every entity checks (spatial partitioning is planned for the optimization phase); (2) selftest sets globalThis.__testInput so synthetic clicks work without pointer lock; (3) Intro is real-time scripted and pauses the world; (4) the old Castle/Orsolt flow still follows the dungeon until phases 9-12.
Armor round: harness now 31 self-test + 21 action scenarios, all passing. New checks: 13 sets x 4 slots build non-empty models; the 8 classes wear 8 different sets; an unarmored character shows zero armor children and no cape; a single chest piece adds exactly 40% of its set's weight and defense; the menu refuses pieces you do not own and lets you mix owned pieces from different sets; armor pieces appear in loot and duplicates convert to motes; the dungeon uses normal jump/walk physics. A bug found by these tests: re-picking a class left the previous class's armor owned (fixed). Not verified: how the placeholder armor looks (proportions, clipping on animated limbs), real GLB armor.

## Round 4 (Phase 5)
Implemented: dungeon lighting (real lights + fog fix), the Stranger and dialogue box, permanent horse on Y, pillar visuals/menu text, four tutorial steps. Phase 6 and later NOT started.
Verified in the Node harness (fake Three.js): 38 self-test and 21 action scenarios pass, including: dungeon lights exist, are visible only inside, number 5 (3 torches + lantern + fill), have physical-unit intensities, the lantern aims ahead of the player and follows it; every key dungeon location receives at least 0.97 candela/d2 from the nearest torch (threshold 0.45); fog near stays below far; sun, ambient and fog return to their overworld values after leaving; the Stranger appears after the escape and starts talking by himself, the dialogue advances and ends, gives the horse, the Kindling Stone and exactly 200 ashmotes once; the horse is called when far, mounted when near, rides faster than walking, the camera distance changes 6.5 <-> 8.6, she survives death and a trip to another region, and cannot be ridden in the dungeon; pillar level-ups spend exactly 60 x 1.14^level (68 then 78), refuse when too poor, and the lit pillar shows its beam; the tutorial steps advance in order; keys pressed while paused do nothing.
NOT verified: any visual result (is the dungeon bright enough and still moody? how do the flames and beams look? the placeholder man and horse?), whether 7-8 lights run well on weak GPUs, the shader recompile hitch when the light count changes on entering or leaving the dungeon, the dialogue box styling, real browser input. Brightness was checked numerically (inverse-square from the light constants), not by looking at it. If it looks too dark or too bright, tune the constants in DungeonLights (torch 70, lantern 150, fill 14) and the dungeon ambient override in guide.js (hemisphere .55).
Known remaining issues: the Stranger stands in the OLD Hollow Keep courtyard (the new castle and town come in later phases); Orsolt and his Kindling Stone drop still exist (redundant now); the man, horse and pillar are placeholders for Hunyuan3D models (keys npc:man, horse).

## Technical-director follow-up (2026-12-13)

- Removed Orsolt's duplicate Kindling Stone reward. The Stranger is now the single source of the leveling unlock, matching the Phase 5 story.
- Updated the pillar-menu hint so it directs players to the Stranger instead of Orsolt.
- Made the Stranger's horse and leveling reward messages safe to replay: the horse is not relocated if already placed, and the +200 ashmotes are granted only on the first lesson.
- Updated TODO and README status text to reflect the current feature state. The Round 3/4 notes above remain historical snapshots, not current status.
- No tests were run during this review. The archive's prior harness results are reported by its author; they were not independently reproduced here. Real-browser appearance, input and performance remain unverified.

## Expanded-world implementation (2026-12-13)

- Replaced the compact regional arena with a long, irregular continent. Hollow Keep and Ironwake Market sit on the south cape; the story objectives and routes lead north.
- Added nine biome regions, varied ridge and scarp elevations, two rivers, Brine Lake, five packed-earth roads, 18 rest pillars, and 22 landmark sites with enemy groups, elite encounters, caches, clues, and distinct scenery.
- Added a persistent explored-cell map shared by the minimap and full map. Region names, roads, sites, pillars, and boss markers appear as the player discovers them.
- Pillar sanctuaries exclude enemy spawns and stop enemy or boss pursuit; boss telegraphs and active projectiles are cleared there. Mourners' Chapel has a one-time brazier objective, and all nine major pillars are required for Northstar Observatory.
- Rootgate Cave now opens into a separate underground room with its own patrol, elite, torch lighting, return point, and hidden equipment/flask reward.
- Repeated regional scenery uses InstancedMesh when Three.js supports it, with individual-mesh fallback. The larger terrain still needs a real-browser performance and visual pass.
- This revision was reviewed by source inspection only. No tests, build checks, or browser checks were run.

## Hollow Keep / Part 8 implementation (2026-12-13)

- Castle geometry now uses connected wall segments with corrected yaw, crenellated parapets, a north gate, and a paved enclosed town courtyard. Pargillion's arena is inside a roofed, spired great hall behind a portcullis, within a separately fortified keep with gate towers. Town buildings, gates, towers, landmark walls, and props have collision coverage.
- The old `gate` save key remains stable. A saved Orsolt victory without `throne-gate` is cleared so existing saves still encounter Pargillion; a Pargillion victory keeps both fields and opens the outer gate.
- Pargillion is a custom procedural placeholder pending the Hunyuan model. His throne-room entrance is deliberate, his fast flurry applies bleed, and his guaranteed reward is `Death`. Other bosses also require an explicit challenge interaction.
- The Sable Bridge now has a deck-level walking surface that blends into the bank heights, and the King's Road passes over it. Player circle collision resolves repeatedly and handles exact-center contacts.
- Phase Step checks the full teleport path against world colliders and stops before walls and buildings.
- Source review only. No tests, build checks, syntax checks, or browser checks were run for this revision. Rendering, visual overlap, combat balance, and Windows browser input remain unverified.
