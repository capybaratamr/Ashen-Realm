# Changelog
## Hollow Keep and Pargillion (2026-12-13)
- Rebuilt Hollow Keep as a terraced, walled town with aligned battlements, gatehouse towers, a paved market square, civic buildings, and a fortified great hall for Pargillion, with roofed stonework, a raised spire, keep towers, and a portcullis.
- Replaced the first boss with Pargillion, the Soot. He uses a procedural ash silhouette until the Hunyuan model is supplied, a fast bleed flurry and a phase change, and drops the unique curved weapon Death.
- Added deliberate G interactions for boss challenges. The throne room stays sealed until opened, and the northern exit stays shut until Pargillion falls. Older saves that defeated Orsolt are migrated to the new encounter.
- Fixed wall orientation, added missing building/fortress collision, resolved player circle collisions through repeated passes including center contacts, and aligned the walk surface and road to the Sable Bridge deck.
- Phase Step now sweeps its short teleport path against solid world colliders, so it cannot blink through castle walls or buildings.
- Source review only for this revision. No tests or browser checks were run; visual scale and combat balance still need a real play pass.

## Expanded continent and exploration (2026-12-13)
- Rebuilt the small radial map as an irregular north-to-south continent with a southern-cape keep, enlarged town approach, varied elevation, cliff scarps, rivers, a lake, and branching packed-earth routes.
- Added nine region palettes and scenery sets, 18 safe rest pillars, 22 named landmarks, enemy camps and elites, optional objective clues, buried equipment caches, and a Rootgate secret cave with its own enemies and reward.
- Added saved fog-of-war to the minimap and full map. Ground, route segments, landmarks, pillars and boss marks appear as the player explores and discovers them.
- Added broad enemy and boss exclusion zones around pillars; entering a sanctuary breaks pursuit and cancels pending boss/projectile attacks. Repeated biome scenery uses instanced meshes when available.
- This revision was reviewed by source inspection only. No tests or browser checks were run.

## Technical-director follow-up
- Removed Orsolt's duplicate Kindling Stone drop so the Stranger owns the leveling unlock, and corrected the pillar-menu hint.
- Made the Stranger's horse placement and +200 ashmote lesson idempotent when the dialogue is replayed.
- Clarified current phase status and that prior harness results have not been independently rerun in this review.

## Phase 2
- combat.js: damage types + resists, poise/stagger, bleed/poison/frost buildup meters, pooled particles, applyHit()
- enemies.js: 4 melee enemies with telegraphed attacks (state machine), stagger, parried/riposte window
- Player: heavy + charged heavy (E), guard (RMB), parry (guard raised <0.3s before hit), riposte (LMB on parried enemy), poise/stagger, status effects
- HUD: status meters, weapon infusion line, target health bar; colored damage numbers
## Phase 1
- Orbit camera + lock-on, sprint/roll/backstep/jump, stamina, terrain collision, fall damage, plunge, light combo
## Phase 3
- items.js: 27 weapons in 15 categories (speed/reach/poise/status, scaling on Str/Dex/Int/Fai/Arc), 8 infusions, 9 weapon skills (FP cost)
- Damage = base * upgrade (+0..+10) + stat scaling; infusions change element/status; ranged weapons fire pooled projectiles
- Anvil near spawn: X infuse, U upgrade (free until Phase 5 currency); FP bar added
## Phase 4
- magic.js: 27 spells (13 sorceries, 14 incantations): projectiles, charged Soul Spear/Meteor, beams, gravity pull, novas, delayed strikes, wards, blink, heals/regen, buffs, purify, 2 summons
- FP spent at cast start; cast bar; getting hit interrupts casting; staff/talisman boost their school
- Memorize screen (M) with 6 slots; spell-colored gather/impact particles
## Phase 5 (partial)
- save.js: 5 localStorage slots, autosave, resume last slot, export/import save code (P menu)
## Phase 5 (rest) + Phase 6 (core) + onboarding
- models.js: armored knight (helmet, cape, pads, legs) and 4 distinct enemy silhouettes, with walk/roll/drink animation
- progress.js: Ashmotes + one-shot death recovery, Crimson/Cerulean flasks (V/B, interruptible), beacons (G: rest, level up 8 stats w/ cost curve, flask upgrades, armor, fast travel), equip load tiers (Underweight/Light/Medium/Heavy/Overweight)
- regions.js: 6 themed regions (hub, marsh, clockwork city, glass desert, frozen monastery, lantern forest) with own terrain colors/roughness, props, enemies, fog/sky; marsh water poisons
- guide.js: lore intro, 10-step tutorial, objective (light 6 beacons), region banners, day/night cycle, HUD info panel, minimap with discovery, help screen (H)
- Enemies patrol, flee when wounded, and stay dead until you rest; save now stores level, motes, flasks, armor, beacons, tutorial step
## Phase 6 finished, Phase 7 and start of Phase 8
- extras.js: weather (rain/snow/ash), 12 chests + hidden chests behind illusory walls (hit the wall), lever-operated gate, mount (Y), full map (N)
- 9 enemy types, 3 per outer region; pack alerts; difficulty scaling
- bosses.js: 8 bosses (Tidemaw, Horologe Queen, Prism, Frozen Choir, Cinderhold, Umbral Duelist, Lantern Warden, Fallen Astronomer) with arenas, cinematic intros, 2-3 phases, telegraphs, per-boss mechanics, anti-camping/anti-kiting rules, relics, boss bar, ending + New Game+
- audio.js: synthesized sound effects + per-region ambient; settings.js: pause/settings menu, bloom/vignette/grain, low-end mode, reduced shake, color-blind HUD
## Castle start, no leveling
- castle.js: you start inside walled Hollow Keep; the gate is sealed until the first boss, Orsolt, Warden of the Hollow Gate (great hall, north), is defeated
- Leveling removed entirely. Power now comes from weapon upgrades/infusions (cost motes at the anvil), armor, flask upgrades and boss relics
- lore.js: all story text in one file (intro, ending, region lines, boss names, codex) for easy editing
## Classes, item discovery, leveling returns
- Leveling is locked until you defeat Orsolt, who drops the Kindling Stone; then beacons show the level-up menu
- 8 starting classes (classes.js) with their own stats, armor, weapons and spells; class select appears on a new game and for old saves
- You only own your class kit. Weapons and spells are found: chests (every chest has an item), boss drops (guaranteed), enemy drops (4% normal / 15% strong), duplicates become motes; a few items are reserved for Phase 9 quest rewards
## Asset pipeline v2, test tooling, bug fixes (technical-director review round 1)
- assets.js rewritten: manifest v2, cache + in-flight de-duplication, timeout + retry, validation against polygon/texture budgets, contained errors, instance cloning with shared geometry, AnimatedModel (logical clip names, aliases, cross-fades, graceful missing clips)
- charmodel.js (ModelSlot): optional GLB binding for Player, Enemy and Boss with per-instance materials for hit-flash, procedural fallback, and failure recovery; weapon follows the right-hand bone for GLB characters
- main.js restructured around step() (one simulation frame) and exposes window.__ashen; ?selftest runs selftest.js; F3 shows the debug overlay (debug.js)
- The code-built test sword is now only a dev fixture (assets/dev/test_sword.glb); the manifest is empty, so no model is used in play
- Fixes: hotkeys no longer fire while typing in text fields; enemies and bosses collide with walls and props; pack-alert aggro expires; distant idle enemies sleep and are hidden; changing graphics quality resizes the composer; favicon added (removes a console 404); `resize` handler no longer touches `post` before it is declared
- Docs refreshed: README, ASSET_PIPELINE, ASSET_SPEC, PILOT_PROMPTS, REVIEW_PACKET, TODO. lore.js was not modified.
## Hotfix round: boot crash + bugs found by executing the game logic
- FIXED boot crash (browser error "Cannot set properties of undefined (setting 'scene')", main.js:26): a // comment in world.js swallowed `return world;`
- FIXED Phase 4 spell bug: projectile/strike spells with no explicit count never fired, and 5 spells showed numbers instead of names (`n` was both name and count; count is now `count`)
- FIXED death: dropped motes were instantly re-collected by the dying player
- ADDED tools/node-harness (optional): runs the real game logic in Node with a fake Three.js; 19 self-test scenarios + 20 player-action scenarios, all passing. Does not test rendering, audio, real input, or real performance.
- ADDED an all-27-spells check to the in-browser self-test
## Expansion spec, phases 1-4 (+ Ctrl charged attacks, underwater tutorial)
- Phase 2 FIX: flasks (and FP) now refill on respawn after death, through the same restoreAll() that pillar/beacon rests use; saved flask counts are clamped; drinking cannot go below 0 or above the max
- Phase 3: intro cinematic after class selection (intro.js): walk to the castle, Ring Stayer knocks you out, fade, wake underwater. Plays once per save (introDone is saved); older saves skip it. The class kit is worn in the cinematic and then confiscated
- Phase 4: the Drowned Dungeon (dungeon.js) and a 13-step interactive tutorial: loose stone -> key -> cell door -> find your gear (nothing is free) -> sprint/attack/roll/lock-on/guard -> fight Ring Stayers (sword, axe, spear) -> loot bodies (G) -> flask -> stairs
- Ring Stayers (placeholder model: black mask, red gloves): hold their post, chase only within a leash, per-weapon tempo (axe slow and heavy, spear long reach with a lunge), leave lootable bodies
- Bare Fists weapon (you start unarmed); generic G interactions (Extras) for dungeon objects and corpses
- NEW: Ctrl + Left click = charged strong attack (tap = slower, ~2.8x damage; hold up to ~4.4x). E charge unchanged
- NEW: underwater rules inside the dungeon: floaty jumps, slower walking, no fall damage, rising bubbles, muffled sound, teal fog
- Tests: 28 self-test scenarios + 21 action scenarios in the Node harness (fake Three.js), all passing. Found and fixed by them: a cell door whose wall end-caps left only a 0.4 m gap
## Correction and armor round
- REMOVED all underwater features from the dungeon (teal fog and sky, bubbles, floaty jumps, slower walking, no fall damage, muffled sound, seaweed/coral/water surface/light shafts). The dungeon is now dark underground stone with torches and a stone ceiling; only your lantern lights it. A test now checks jump time and walking speed inside equal those outside
- NEW armor system (armor.js): equipment is per slot (head, chest, hands, legs); 13 sets x 4 slots, each with a simple placeholder model; the 8 classes each wear a DIFFERENT set (Oathsworn Plate, Silkblade Leathers, Ironhide Harness, Starweave Robes, Vesper Vestments, Hunter's Garb, Moonthread Wraps, Traveler's Coat); stats are summed from the worn pieces
- The base character no longer has armor built into its body: unarmored = plain clothes and skin; each worn piece (and a cape, where the set has one) appears only when equipped
- Armor is no longer free: you own only your class set (returned in the dungeon); the pillar menu lists only owned pieces per slot; armor pieces can drop from chests and enemies; pieces from different sets can be mixed; duplicates become motes
- Saves store per-slot equipment and owned pieces; older saves load their old set as owned pieces
## Phase 5: dungeon lighting, the Stranger, the permanent horse, leveling pillars
- Lighting: two root causes found. (1) Three.js 0.160 point/spot lights use physical units (candela); the old lantern light was 2.2, i.e. visibly nothing. (2) The dungeon fog ended at 34 but started at 40 (near > far), which can fog the whole scene out. Now: 3 real PointLights hop to the torches nearest the player (a fixed pool, no shadows), a SpotLight lantern follows the player and lights what they face, a small fill light, hemisphere-only ambient, lighter stone materials, and fog near/far kept valid. All dungeon lights are hidden outside the dungeon; overworld lighting is untouched (a test compares sun, ambient and fog before and after a dungeon visit)
- The Lantern Warden's torch (same bug class: 2.5 candela) now works (60) and is only visible during that fight
- The Stranger (npc.js, dialogue.js): waits in the courtyard after the escape, approaches you automatically, talks (Enter / Space / click), gives you the horse, the Kindling Stone and 200 ashmotes; talk to him again with G. All his words are in lore.js (MAN_NAME, MAN_LINES)
- Horse: Y calls her when she is far, mounts when she is beside you, dismounts when riding. Permanent (saved as a flag); survives death and travel; cannot be ridden in the dungeon or boss fights; the camera pulls back and rises while riding
- Pillars: lit pillars get a glowing ring and a light beam; clearer prompts and a one-line explanation of leveling in the menu
- Tutorial: four new steps (meet the stranger, call/mount the horse, rest at the pillar, level up)
- Bug found while testing: key presses during a menu or dialogue still acted (e.g. Space rolled) because the player update ran with dt = 0; paused frames now discard key presses
- Bug found while writing docs: an earlier README edit wrote a literal backslash-1 and deleted a heading; README rewritten
- Tests: 38 self-test + 21 action scenarios in the Node harness, all passing
