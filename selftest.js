// In-browser self-test. Open index.html?selftest : it drives the REAL game through scripted scenarios and prints PASS/FAIL.
// It never writes your saves, but it leaves the running game in a modified state: reload the page afterwards.
import * as THREE from 'three';
import { heightAt } from './world.js';
import { applyHit } from './combat.js';
import { recalc, respawnAll } from './progress.js';
import { pool, RESERVED, grant } from './loot.js';
import { CLASSES } from './classes.js';
import { Assets, AnimatedModel } from './assets.js';
import { ModelSlot } from './charmodel.js';
import { CASTLE, REQUIRED_BEACONS } from './regions.js';
export async function runSelfTest(g) {
  const { player: p, world: w, ui, saves, bosses, classes, guide, castle } = g, out = [];
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;right:8px;top:8px;bottom:8px;width:520px;overflow:auto;background:#000d;color:#dfd;font:12px monospace;padding:10px;z-index:30;white-space:pre-wrap;pointer-events:auto'; document.body.appendChild(el);
  const render = (done) => { const pass = out.filter(r => r.ok).length; el.textContent = `ASHEN REALM SELF-TEST  ${pass}/${out.length} passed${done ? '  (finished)' : '  (running...)'}\n\n` + out.map(r => `${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.ms.toFixed(0)} ms]${r.note ? '\n      ' + r.note : ''}`).join('\n') + (done ? '\n\nReload the page to return to normal play. Nothing was saved. Copy this text into your bug report.' : ''); };
  const t = async (name, fn) => { const t0 = performance.now(); try { const note = await fn(); out.push({ name, ok: true, note: note || '', ms: performance.now() - t0 }); } catch (e) { out.push({ name, ok: false, note: String((e && e.message) || e), ms: performance.now() - t0 }); console.error('[selftest]', name, e); } render(); await new Promise(r => setTimeout(r, 0)); };
  const ok = (c, m) => { if (!c) throw new Error(m); }, frames = n => { for (let i = 0; i < n; i++) g.step(1 / 60); };
  saves.write = () => true; saves.auto = 1e9; guide.hide(); bosses.felled = () => { }; // never touch real saves; suppress the ending screen

  await t('classes: every kit loads and has a valid equip load', async () => { const tiers = []; for (const c of CLASSES) { classes.pick(c.id, true); recalc(p); ok(p.ownW.length >= 2 && p.ownS.length >= 1, c.id + ': empty kit'); ok(p.ownW.includes(p.wi), c.id + ': equipped weapon not owned'); ok(Number.isFinite(p.ratio) && p.tierName, c.id + ': bad equip load'); tiers.push(c.id + ':' + p.tierName); } classes.pick('wayfarer', true); return tiers.join(' '); });
  await t('magic: every spell has a name and actually casts its effect', async () => {
    const { SPELLS, castSpell } = await import('./magic.js'); classes.pick('sorcerer', true); ui.menu = false; p.pos.set(0, heightAt(0, 8), 8); const bad = [];
    for (const s of SPELLS) {
      if (typeof s.n !== 'string' || !s.n) { bad.push(s.id + ': name is ' + s.n); continue; }
      respawnAll(w); w.delayed.length = 0; w.summons.splice(0).forEach(o => w.scene.remove(o.mesh)); g.projectiles.list.forEach(q => { q.life = 0; }); p.hp = p.maxHp - 10; const hp0 = p.hp, ab0 = p.absorb;
      try { castSpell(p, w, s, 0); g.step(1 / 60); } catch (e) { bad.push(s.id + ' threw ' + e.message); continue; }
      const live = g.projectiles.list.some(q => q.life > 0), eff = { proj: live, strike: w.delayed.length > 0, summon: w.summons.length > 0, heal: p.hp > hp0, ward: p.absorb > ab0 }[s.kind];
      if (eff === false) bad.push(s.id + ' (' + s.kind + ') had no effect');
    }
    respawnAll(w); w.delayed.length = 0; w.summons.splice(0).forEach(o => w.scene.remove(o.mesh)); ok(!bad.length, bad.join('; ')); return SPELLS.length + ' spells cast';
  });
  await t('loot: pools exclude owned and quest-reserved items', async () => { const pl = pool(p); ok(pl.length > 20, 'pool too small'); ok(!pl.some(c => RESERVED.includes(c)), 'reserved item leaked'); ok(!p.ownS.some(s => pl.includes('s:' + s)), 'owned spell in pool'); const m0 = p.motes; grant(p, w.ctx, 's:' + p.ownS[0]); ok(p.motes === m0 + 400, 'duplicate should give motes'); });
  await t('simulation: 180 frames in the castle without errors', async () => { ui.menu = false; frames(180); ok(Number.isFinite(p.pos.x + p.pos.y + p.pos.z + p.hp), 'player state is NaN'); });
  await t('save: snapshot -> apply round trip', async () => { const s = saves.snapshot(); p.motes += 77; p.wlvl = 5; saves.apply(JSON.parse(JSON.stringify(s))); ok(p.motes === s.motes && p.wlvl === s.wlvl, 'fields differ after apply'); ok(JSON.stringify(p.ownW) === JSON.stringify(s.ow) && p.cls === s.cls, 'class/ownership differ'); });
  await t('combat: damage, poise and status buildup apply', async () => { const e = w.enemies.find(x => !x.isBoss), h0 = e.hp; applyHit(e, { amt: 20, type: 'physical', poise: 10, status: ['bleed', 30], crit: 1 }, w.ctx); ok(e.hp < h0, 'no damage dealt'); ok(e.status.m.bleed > 0, 'no status buildup'); respawnAll(w); });
  await t('enemies cannot walk through the castle wall', async () => {
    respawnAll(w); const e = w.enemies.find(x => !x.isBoss), px = CASTLE.x, pz = CASTLE.z - 72, wallZ = CASTLE.z - 89; p.pos.set(px, heightAt(px, pz), pz); e.pos.set(CASTLE.x, heightAt(CASTLE.x, wallZ - 12), wallZ - 12); e.aggro = 80; e.s = 'chase';
    for (let i = 0; i < 240; i++) { g.step(1 / 60); p.hp = p.maxHp; p.pos.set(px, heightAt(px, pz), pz); } const r = Math.hypot(e.pos.x - CASTLE.x, e.pos.z - wallZ); respawnAll(w); ok(r > 2.5, 'enemy reached the wall center: ' + r.toFixed(1)); return 'enemy held outside the wall';
  });
  await t('hotkeys ignore typing in text fields', async () => { bosses.skip = false; const ta = document.createElement('textarea'); document.body.appendChild(ta); ta.focus(); for (const code of ['KeyH', 'KeyM', 'KeyG', 'KeyN', 'KeyY', 'Enter']) ta.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); ta.remove(); ok(!guide.open && !ui.menu && !g.extras.mapOpen && !bosses.skip, 'a hotkey fired while typing'); });
  await t('assets: errors are contained and results are cached', async () => {
    const a = new Assets(), bad = await a.register('weapon:Missing', { url: 'assets/dev/does_not_exist.glb' }); ok(bad === null && a.errors.length === 1, 'a missing file should record exactly one error');
    const head = await fetch('assets/dev/test_sword.glb', { method: 'HEAD' }).catch(() => ({ ok: false })); if (!head.ok) return 'bad-URL path OK; test fixture not uploaded, cache check skipped';
    const g1 = await a.register('weapon:Test', { url: 'assets/dev/test_sword.glb' }); ok(g1 && g1.userData.stats.tris > 0, 'fixture failed to load'); ok(await a.load('weapon:Test') === g1, 'second load should hit the cache');
    const i1 = a.instance('weapon:Test'), i2 = a.instance('weapon:Test'); ok(i1.root !== i2.root, 'instances must be independent'); return `fixture ${g1.userData.stats.tris} tris; ${a.summary()}`;
  });
  await t('animation: logical clip names, overrides and missing clips', async () => {
    const mk = n => new THREE.AnimationClip(n, 1, [new THREE.NumberKeyframeTrack('.position[y]', [0, 1], [0, 1])]), root = new THREE.Group(), am = new AnimatedModel(root, [mk('Idle'), mk('WALK'), mk('HeavyAttack'), mk('Foo')], { attack1: ['foo'] });
    ok(am.has('idle') && am.has('walk') && am.has('heavy') && am.has('attack1'), 'alias/override mapping failed'); ok(!am.has('roll') && am.play('roll') === false, 'missing clip must return false'); ok(am.play('walk') === true, 'could not play walk'); am.update(.5); ok(root.position.y > .4 && root.position.y < .6, 'clip did not drive the root: y=' + root.position.y);
  });
  await t('ModelSlot: attaches a model, hides the procedural body, and recovers from failure', async () => {
    const owner = { mesh: new THREE.Group(), onModelAttached: s => { owner.called = s.key; } }, body = new THREE.Group(), fake = { ready: true, has: () => true, instance: () => ({ root: new THREE.Group(), clips: [], entry: {} }) }, slot = new ModelSlot(owner, 'enemy:Test', [body]);
    slot.poll(fake); ok(slot.active && !body.visible && owner.called === 'enemy:Test', 'did not attach'); ok(slot.play('idle') === false, 'a model with no clips must report missing clips');
    const owner2 = { mesh: new THREE.Group() }, body2 = new THREE.Group(), bad = { ready: true, has: () => true, instance: () => { throw new Error('boom'); } }, s2 = new ModelSlot(owner2, 'x', [body2]); s2.poll(bad); ok(s2.state === 'failed' && body2.visible, 'failure must restore the procedural body');
  });

  // ---- Phases 2-4 (flask fix, opening cinematic, castle dungeon, Ring Stayers, armor) + Ctrl charged attacks ----
  const key = c => dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })), up = c => dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })), mouse = (b, d) => dispatchEvent(new MouseEvent(d ? 'mousedown' : 'mouseup', { button: b, bubbles: true })), sleep = ms => new Promise(r => setTimeout(r, ms));
  globalThis.__testInput = true; // lets synthetic mouse events through without pointer lock
  const { DUNGEON, inDungeon } = await import('./regions.js'), X0 = DUNGEON.x, Z0 = DUNGEON.z, here = () => { p.dead = false; p.hp = p.maxHp; p.vel.set(0, 0, 0); p.fallAng = 0; };
  await t('flasks: recharge after EVERY death, never exceed the max, no duplication', async () => {
    classes.pick('knight', true); respawnAll(w); ui.menu = false; p.pos.set(0, heightAt(0, 8), 8); frames(5);
    for (let i = 0; i < 3; i++) { here(); p.flask = [0, 0]; p.fp = 0; p.takeDamage(1e9); ok(p.dead, 'did not die'); await sleep(2700); ok(!p.dead, 'did not respawn'); ok(p.flask[0] === p.flaskMax[0] && p.flask[1] === p.flaskMax[1], `death ${i}: flasks ${p.flask} of ${p.flaskMax}`); ok(p.fp === p.maxFp, 'FP not restored'); }
    here(); p.flask = [2, 2]; frames(40); key('KeyV'); frames(10); up('KeyV'); ok(p.state === 'drink', 'drink did not start'); p.takeDamage(1e9); await sleep(2700); ok(p.flask[0] === p.flaskMax[0], 'dying mid-drink must still refill');
    frames(60); key('KeyV'); frames(90); up('KeyV'); ok(p.flask[0] === p.flaskMax[0] - 1, 'a drink after respawn must cost exactly one charge: ' + p.flask[0]);
    const b = w.beacons[0]; p.pos.set(b.x, b.y, b.z + 1); frames(3); key('KeyG'); frames(2); ok(p.flask[0] === p.flaskMax[0], 'resting must refill'); key('KeyG'); frames(2); ok(!ui.menu, 'rest menu should close'); return 'flasks ' + p.flask + ' / ' + p.flaskMax;
  });
  await t('opening: class pick -> cinematic -> castle dungeon (gear confiscated)', async () => {
    respawnAll(w); p.cls = null; p.introDone = false; p.dungeonDone = false; p.kitTaken = false; p.keyItems.length = 0; p.opened = p.opened.filter(x => x !== 'cell'); p.looted = 0; ui.menu = false; g.dungeon.cellOpen && g.dungeon.guards.forEach(e => { }); 
    classes.pick('knight'); ok(!p.introDone && p.def.name === 'Ashbrand Sword', 'the cinematic should show the class kit'); frames(3); ok(g.intro.active && ui.menu, 'cinematic did not start');
    g.intro.advance(6); frames(2); ok(p.pos.z < 70 && p.pos.z > 55 && g.rig.cine, 'player should be walking under a scripted camera: z=' + p.pos.z);
    g.intro.advance(7); frames(2); ok(p.fallAng > 1, 'player should be knocked down'); g.intro.advance(10); frames(3);
    ok(!g.intro.active && p.introDone && !ui.menu && !g.rig.cine, 'cinematic did not finish cleanly'); ok(inDungeon(p.pos.x, p.pos.z), 'should wake in the dungeon');
    ok(p.ownW.length === 1 && p.def.cat === 'fist' && p.armorIdx === 0 && p.ownA.length === 0 && !p.kitTaken, 'gear should be confiscated'); frames(10); g.intro.update(); ok(!g.intro.active, 'cinematic must not replay');
  });
  await t('dungeon: loose stone -> key -> door (blocks, then opens) -> kit', async () => {
    const d = g.dungeon, at = (x, z) => { p.pos.set(X0 + x, 0, Z0 + z); p.vel.set(0, 0, 0); frames(3); };
    at(-29, 0); key('KeyG'); frames(2); ok(p.keyItems.includes('cell_key'), 'no key from the stone');
    at(-22, 0); key('KeyD'); frames(70); up('KeyD'); ok(p.pos.x < X0 - 19.4, 'the locked door should block: x=' + (p.pos.x - X0).toFixed(1));
    at(-21.5, 0); key('KeyG'); frames(2); ok(d.cellOpen && p.opened.includes('cell'), 'door did not open');
    at(-22, 0); key('KeyD'); frames(110); up('KeyD'); ok(p.pos.x > X0 - 18, 'the open door should let you through: x=' + (p.pos.x - X0).toFixed(1));
    at(60, 0); key('KeyG'); frames(2); ok(!p.dungeonDone, 'stairs must be blocked by guards');
    at(6, -11); key('KeyG'); frames(2); ok(p.kitTaken && p.ownW.length === 2 && p.def.name === 'Ashbrand Sword', 'kit not returned'); ok(p.equip.chest === 'oath' && p.ownA.length === 4, 'class armor not returned: ' + JSON.stringify(p.equip));
  });

  await t('dungeon layout: every room reachable from the cell, and the complex is sealed', async () => {
    g.dungeon.openCell(true); const cols = w.colliders.filter(c => Math.abs(c.x - X0) < 72 && Math.abs(c.z - Z0) < 42), S = .5, R = .4, nx = 280, nz = 160, ox = X0 - 70, oz = Z0 - 40, seen = new Uint8Array(nx * nz);
    const free = (x, z) => { for (const c of cols) { const dx = x - c.x, dz = z - c.z, m = c.r + R; if (dx * dx + dz * dz < m * m) return false; } return true; }, idx = (x, z) => Math.round((z - oz) / S) * nx + Math.round((x - ox) / S);
    const q = [[X0 - 25, Z0]]; seen[idx(X0 - 25, Z0)] = 1; while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const a = x + dx, b = z + dz; if (a < ox + 1 || a > ox + 139 || b < oz + 1 || b > oz + 79) continue; const i = idx(a, b); if (!seen[i] && free(a, b)) { seen[i] = 1; q.push([a, b]); } } }
    const reach = (x, z) => !!seen[idx(X0 + x, Z0 + z)], must = { equipment: [6, -11], guardRoom: [27, 0], guardRoomCorner: [22, 7], corridor2: [44, 0], stairs: [60, 0] }, bad = []; for (const k in must) if (!reach(...must[k])) bad.push(k + ' unreachable');
    for (const [x, z] of [[-35, 0], [-25, -9], [6, -18], [30, -14], [30, 14], [58, 12], [-10, 8], [68, 0]]) if (reach(x, z)) bad.push(`leak at (${x},${z})`); ok(!bad.length, bad.join('; '));
    let n = 0; for (const v of seen) n += v; return n + ' walkable cells (0.5 m grid)';
  });
  await t('Ring Stayers: hold their post, leash back, per-weapon tempo, lootable bodies', async () => {
    const d = g.dungeon, tempo = {}; for (const e of d.guards) { respawnAll(w); here(); e.home.copy(e.pos); p.pos.set(e.pos.x + 1.6, 0, e.pos.z); frames(2); e.s = 'chase'; e.cd = 0; let n = 0; for (let i = 0; i < 200 && e.s !== 'strike'; i++) { g.step(1 / 60); p.hp = p.maxHp; n++; if (e.s === 'windup' && !tempo[e.k.weapon]) tempo[e.k.weapon] = 0; if (e.s === 'windup') tempo[e.k.weapon]++; } ok(tempo[e.k.weapon] > 10, e.k.weapon + ' never wound up'); }
    ok(tempo.axe > tempo.sword * 1.4, `axe should wind up much slower than the sword (${tempo.axe} vs ${tempo.sword})`); ok(tempo.spear > tempo.sword, 'spear tempo'); respawnAll(w);
    const e = d.guards[0]; e.home.copy(e.pos); p.pos.set(e.pos.x + 7, 0, e.pos.z); frames(60); ok(e.s !== 'idle', 'guard should engage inside its aggro range'); p.pos.set(e.home.x + 38, 0, e.home.z); for (let i = 0; i < 400; i++) { g.step(1 / 60); p.hp = p.maxHp; p.pos.set(e.home.x + 38, 0, e.home.z); }
    ok(Math.hypot(e.pos.x - e.home.x, e.pos.z - e.home.z) < 2.5 && e.s === 'idle', 'guard should return to its post'); d.guards.forEach(x => x.takeDamage(1e9)); ok(d.guards.every(x => x.corpse && !x.alive), 'bodies expected');
    const b = d.guards[0]; p.pos.set(b.pos.x, 0, b.pos.z + 1); frames(3); key('KeyG'); frames(2); ok(p.looted === 1 && b.looted, 'looting failed'); respawnAll(w); ok(!b.corpse && b.alive && b.mesh.rotation.z === 0, 'guards must revive on rest');
    d.guards.forEach(x => x.takeDamage(1e9)); p.pos.set(X0 + 60, 0, Z0); frames(3); key('KeyG'); frames(2); ok(p.dungeonDone && !inDungeon(p.pos.x, p.pos.z), 'stairs should lead out'); respawnAll(w); return 'windup frames ' + JSON.stringify(tempo);
  });
  await t('mysterious man: waits outside the dungeon, gives the horse, teaches the pillars (stone + ashmotes), then only chats', async () => {
    const man = g.man, dlg = g.dialogue, ex = g.extras; ok(p.dungeonDone && !p.manMet, 'precondition: just escaped the dungeon'); frames(4);
    ok(man.mesh.visible && Math.hypot(man.pos.x - 7, man.pos.z - 17) < .1, 'the man should stand in the courtyard'); ok(dlg.active && ui.menu, 'he should meet you by himself as you climb out');
    const m0 = p.motes, seen = []; let n = 0; while (dlg.active && n++ < 40) { seen.push(dlg.who.textContent); dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true })); frames(1); }
    ok(!dlg.active && !ui.menu, 'dialogue should end and unpause'); ok(p.manMet && p.horse && p.levelTaught && p.keyItems.includes('kindling') && p.motes === m0 + 200, `gifts missing: horse ${p.horse} stone ${p.keyItems.includes('kindling')} motes ${p.motes - m0}`);
    ok(ex.horsePlaced && Math.hypot(ex.hx - 9.6, ex.hz - 18) < 1, 'the horse should be standing beside him'); ok(seen.length >= 6, 'expected the whole conversation, saw ' + seen.length + ' lines');
    p.pos.set(5, heightAt(5, 15), 15); frames(3); key('KeyG'); frames(2); ok(dlg.active, 'G near him should talk again'); n = 0; while (dlg.active && n++ < 20) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true })); frames(1); } ok(p.motes === m0 + 200, 'talking again must not repeat the gift'); return seen.length + ' lines';
  });
  await t('horse: call, mount, ride faster, camera pulls back, dismount', async () => {
    const ex = g.extras; here(); ui.menu = false; p.pos.set(0, heightAt(0, 30), 30); p.face = Math.PI; frames(10);
    key('KeyY'); frames(2); up('KeyY'); ok(!p.mounted && ex.horsePlaced && Math.hypot(ex.hx - p.pos.x, ex.hz - p.pos.z) < 4 && ex.horseW.visible, 'the first Y should call the horse beside you');
    key('KeyY'); frames(2); up('KeyY'); ok(p.mounted && !ex.horseW.visible && ex.mount.visible, 'the second Y should mount'); frames(90); ok(g.rig.dist > 8, 'camera should pull back while riding: ' + g.rig.dist.toFixed(2));
    const x0 = p.pos.x; key('KeyD'); frames(40); up('KeyD'); ok(p.pos.x - x0 > 5, 'riding should be fast: ' + (p.pos.x - x0).toFixed(1) + ' m');
    key('KeyY'); frames(2); up('KeyY'); ok(!p.mounted && ex.horsePlaced && ex.horseW.visible && Math.hypot(ex.hx - p.pos.x, ex.hz - p.pos.z) < 3.5, 'Y should dismount and leave the horse beside you'); frames(90); ok(g.rig.dist < 7, 'camera should return: ' + g.rig.dist.toFixed(2)); return 'rode ' + (p.pos.x - x0).toFixed(1) + ' m in 40 frames';
  });
  await t('horse: permanent (after death, in another region); no riding in the dungeon', async () => {
    const ex = g.extras, near = () => Math.hypot(ex.hx - p.pos.x, ex.hz - p.pos.z); here(); p.pos.set(0, heightAt(0, 30), 30); frames(5); key('KeyY'); frames(2); up('KeyY'); key('KeyY'); frames(2); up('KeyY'); ok(p.mounted, 'setup: should be mounted');
    p.takeDamage(1e9); ok(p.dead && !p.mounted, 'dying must dismount'); await sleep(2700); ok(!p.dead && p.horse, 'the horse is permanent'); here(); ui.menu = false; frames(10);
    p.pos.set(100, heightAt(100, 0), 0); p.vel.set(0, 0, 0); frames(10); ok(near() > 50, 'setup: the horse should be far away (another region): ' + near().toFixed(0));
    key('KeyY'); frames(2); up('KeyY'); ok(!p.mounted && ex.horsePlaced && near() < 4, 'after death and in another region the horse should come when called: ' + near().toFixed(1)); key('KeyY'); frames(2); up('KeyY'); ok(p.mounted, 'and be mountable'); key('KeyY'); frames(2); up('KeyY');
    p.pos.set(X0 - 25, 0, Z0); frames(5); key('KeyY'); frames(2); up('KeyY'); ok(!p.mounted, 'no riding inside the dungeon'); p.pos.set(0, heightAt(0, 20), 20); frames(5);
  });
  await t('pillar leveling: rest, then spend ashmotes; costs match and rise; too poor changes nothing', async () => {
    const pr = g.progress, b = w.beacons[0], click = (a, k) => pr.click({ target: { closest: () => ({ dataset: { a, k } }) } }); if (!p.keyItems.includes('kindling')) p.keyItems.push('kindling');
    here(); p.pos.set(b.x, b.y, b.z + 1); frames(3); key('KeyG'); frames(2); ok(ui.menu && p.litBeacons.includes(b.name), 'the pillar should open its menu and light'); ok(b.beam.visible, 'a lit pillar shows its beam');
    p.level = 1; p.motes = 1000; const s0 = p.stats.str, c1 = Math.round(60 * 1.14 ** 1); click('lvl', 'str'); ok(p.stats.str === s0 + 1 && p.level === 2 && p.motes === 1000 - c1, `first level: cost ${1000 - p.motes}, expected ${c1}`);
    const m1 = p.motes, c2 = Math.round(60 * 1.14 ** 2); click('lvl', 'dex'); ok(p.motes === m1 - c2 && c2 > c1, `second level should cost more: ${m1 - p.motes} vs ${c1}`);
    p.motes = 5; const lv = p.level; click('lvl', 'vig'); ok(p.level === lv && p.motes === 5, 'too poor: nothing may change'); key('KeyG'); frames(2); ok(!ui.menu, 'G closes the menu'); return `costs ${c1} then ${c2}`;
  });
  await t('tutorial: the four new steps (stranger, horse, pillar, level up) advance in order', async () => {
    here(); ui.menu = false; p.tut = 13; p.manMet = false; p.litBeacons = []; p.level = 1; p.mounted = false; frames(3); ok(p.tut === 13, 'should wait for the stranger'); p.manMet = true; frames(3); ok(p.tut === 14, 'horse step: ' + p.tut);
    p.mounted = true; frames(3); p.mounted = false; frames(2); ok(p.tut === 15, 'pillar step: ' + p.tut); p.litBeacons.push('Hollow Beacon'); frames(3); ok(p.tut === 16, 'level-up step: ' + p.tut); p.level = 2; frames(3); ok(p.tut === 17, 'tutorial should finish: ' + p.tut);
  });
  await t('paused input: keys pressed during a menu or dialogue do nothing', async () => {
    here(); p.pos.set(0, heightAt(0, 30), 30); frames(20); const st = p.stam, f0 = p.flask[0]; ui.menu = true; key('Space'); key('KeyF'); key('KeyV'); frames(3); ui.menu = false; frames(1); up('KeyF'); up('KeyV'); up('Space');
    ok(p.state === 'free' && p.stam >= st - .5 && p.flask[0] === f0, 'paused keys acted: state ' + p.state + ' stamina ' + p.stam.toFixed(1));
  });
  await t('dungeon lighting: real lights, lantern follows the player, good coverage, off outside, overworld unchanged', async () => {
    const d = g.dungeon, L = d.lights, on = () => L.all().filter(l => l.visible).length;
    classes.pick('knight', true); respawnAll(w); ui.menu = false; here(); p.pos.set(0, heightAt(0, 8), 8); frames(700);
    const base = { sun: w.sun.intensity, hemi: w.hemi.intensity, near: w.scene.fog.near, far: w.scene.fog.far }, tBase = g.guide.time;
    ok(on() === 0, 'dungeon lights must be hidden in the overworld'); ok(Math.abs(base.near - 40) < 1 && base.far > 100, 'overworld fog changed: ' + JSON.stringify(base));
    p.pos.set(X0 - 25, 0, Z0); p.vel.set(0, 0, 0); p.face = Math.PI / 2; frames(30);
    ok(on() === 5, 'expected 3 torch lights + lantern + fill, got ' + on()); ok(L.torches.every(l => l.intensity > 40 && l.distance >= 12), 'torch lights too weak for physical units'); ok(L.lantern.intensity >= 100, 'lantern too weak');
    const f = p.forward(), tg = L.lantern.target.position, ahead = (tg.x - p.pos.x) * f.x + (tg.z - p.pos.z) * f.z; ok(ahead > 6, 'lantern should aim ahead of the player: ' + ahead.toFixed(1));
    p.pos.set(X0 + 30, 0, Z0 + 2); frames(5); ok(Math.hypot(L.lantern.position.x - p.pos.x, L.lantern.position.z - p.pos.z) < .6 && L.fill.position.distanceTo(p.pos) < 2, 'lantern should follow the player'); ok(L.torches.every(l => Math.hypot(l.position.x - p.pos.x, l.position.z - p.pos.z) < 16), 'torch lights should hop to the nearest torches');
    const E = (x, z) => Math.max(...d.torchSpots.map(s => 70 / Math.max(1, (s.x - (X0 + x)) ** 2 + s.y ** 2 + (s.z - (Z0 + z)) ** 2))), pts = { cell: [-27, 0], door: [-21, 0], corridor: [-10, 0], corridor2: [10, 0], equipment: [6, -11], guardRoom: [22, 6], guardRoom2: [32, -6], corridor3: [44, 0], stairs: [61, 0], stairs2: [58, 6] }, dim = [];
    for (const k in pts) if (E(...pts[k]) < .45) dim.push(k + ' ' + E(...pts[k]).toFixed(2)); ok(!dim.length, 'poorly lit spots (candela/d2): ' + dim.join(', '));
    ok(w.scene.fog.near < w.scene.fog.far - 1 && w.scene.fog.far >= 40, `fog must not swallow the dungeon: near ${w.scene.fog.near.toFixed(1)} far ${w.scene.fog.far.toFixed(1)}`); ok(w.hemi.intensity >= .5 && w.sun.intensity < .2, 'dungeon ambient should be hemisphere-only');
    p.pos.set(0, heightAt(0, 8), 8); frames(700); g.guide.time = tBase; frames(1); ok(on() === 0, 'dungeon lights must switch off when leaving');
    ok(Math.abs(w.sun.intensity - base.sun) < .02 && Math.abs(w.hemi.intensity - base.hemi) < .02 && Math.abs(w.scene.fog.near - base.near) < 1 && Math.abs(w.scene.fog.far - base.far) < 3, 'overworld lighting changed: ' + JSON.stringify({ sun: w.sun.intensity, hemi: w.hemi.intensity, near: w.scene.fog.near, far: w.scene.fog.far }) + ' vs ' + JSON.stringify(base));
    return `weakest key spot ${Math.min(...Object.values(pts).map(q => E(...q))).toFixed(2)} cd/d2`;
  });
  await t('charged attack: Ctrl + hold Left click hits harder and takes longer', async () => {
    classes.pick('knight', true); respawnAll(w); ui.menu = false; here(); p.pos.set(0, heightAt(0, 8), 8); p.face = Math.PI; frames(15);
    const e = w.enemies.find(x => !x.isBoss && !x.k.stay), run = async (ctrl, holdFrames) => { here(); p.stam = p.maxStam; frames(30); e.maxHp = e.hp = 1e6; e.poise = e.maxPoise = 1e9; e.aggro = 0; e.s = 'idle'; e.pos.set(p.pos.x, p.pos.y, p.pos.z - 1.8); p.face = Math.PI; if (ctrl) key('ControlLeft'); mouse(0, true); let hit = -1; for (let i = 0; i < 160; i++) { if (i === holdFrames) mouse(0, false); g.step(1 / 60); if (hit < 0 && e.hp < 1e6) hit = i; } if (ctrl) up('ControlLeft'); mouse(0, false); return { dmg: 1e6 - e.hp, hit }; };
    const light = await run(false, 1), tap = await run(true, 1), full = await run(true, 40);
    ok(light.dmg > 0 && tap.dmg > 0 && full.dmg > 0, 'attacks did no damage: ' + JSON.stringify({ light, tap, full })); ok(tap.dmg > light.dmg * 1.8, `a Ctrl strike should hit much harder (${tap.dmg} vs ${light.dmg})`); ok(full.dmg > tap.dmg * 1.4, `holding should add damage (${full.dmg} vs ${tap.dmg})`);
    ok(tap.hit > light.hit, `a Ctrl strike should take longer to land (frame ${tap.hit} vs ${light.hit})`); return `light ${light.dmg}@${light.hit}f, ctrl tap ${tap.dmg}@${tap.hit}f, ctrl full ${full.dmg}@${full.hit}f`;
  });
  await t('dungeon physics are normal (underground, not underwater)', async () => {
    const air = async inside => { here(); if (inside) p.pos.set(X0 + 10, 0, Z0); else p.pos.set(0, heightAt(0, 8), 8); frames(20); here(); key('KeyF'); frames(1); up('KeyF'); let n = 0; for (let i = 0; i < 400; i++) { g.step(1 / 60); n++; if (i > 3 && p.onGround) break; } return n; };
    const walk = async inside => { here(); if (inside) p.pos.set(X0 + 6, 0, Z0 - 1); else p.pos.set(-12, heightAt(-12, 8), 8); frames(10); const x0 = p.pos.x; key('KeyD'); frames(40); up('KeyD'); return p.pos.x - x0; };
    const dry = await air(false), cave = await air(true); ok(Math.abs(cave - dry) <= Math.max(3, dry * .12), `jump air time differs: ${cave} vs ${dry} frames`);
    const w0 = await walk(false), w1 = await walk(true); ok(w0 > 1 && Math.abs(w1 - w0) < w0 * .1, `walk distance differs: ${w1.toFixed(2)} vs ${w0.toFixed(2)}`); ok(!('water' in p), 'no water state should exist'); return `jump ${cave}f vs ${dry}f, walk ${w1.toFixed(1)} vs ${w0.toFixed(1)} m`;
  });
  await t('armor: 13 sets x 4 slots all build simple models; each class wears its OWN set', async () => {
    const { ARMOR, SLOTS, buildPiece } = await import('./armor.js'), { CLASSES: CL } = await import('./classes.js'), bad = [];
    for (const a of ARMOR.slice(1)) for (const sl of SLOTS) if (buildPiece(sl, a.id).children.length < 1) bad.push(a.id + ':' + sl); ok(!bad.length, 'empty models: ' + bad.join(', '));
    const ids = CL.map(c => ARMOR[c.armor].id); ok(new Set(ids).size === CL.length, 'classes share armor: ' + ids); return ids.join(', ');
  });
  await t('armor: an unarmored character shows NO armor; worn pieces show and change stats one slot at a time', async () => {
    classes.pick('knight', true); respawnAll(w); ui.menu = false; frames(3); const sl = p.armorSlots, n = () => Object.fromEntries(Object.keys(sl).map(k => [k, sl[k].children.length]));
    ok(p.equip.chest === 'oath' && n().chest > 0 && n().head > 0 && n().legL > 0 && n().handR > 0 && p.cape.visible, 'class set should be visible: ' + JSON.stringify(n()));
    for (const k of ['head', 'chest', 'hands', 'legs']) p.equip[k] = null; frames(3); ok(Object.values(n()).every(c => c === 0) && !p.cape.visible, 'a bare character must show no armor: ' + JSON.stringify(n()));
    const bare = p.load; p.equip.chest = 'gilt'; frames(3); ok(n().chest > 0 && n().head === 0 && n().legL === 0, 'only the chest piece should show: ' + JSON.stringify(n()));
    ok(Math.abs(p.load - bare - 14 * .4) < .01, 'chest piece weight should be 40% of the set: ' + (p.load - bare)); ok(p.armorDef > .08 && p.armorDef < .1, 'chest defense should be about .22 x .4: ' + p.armorDef);
    p.armorIdx = 6; frames(3); ok(p.armorIdx === 6 && p.equip.head === 'oath', 'whole-set equip'); p.equip.hands = null; ok(p.armorIdx === -1, 'mixed pieces report -1'); return 'chest alone +' + (14 * .4).toFixed(1) + ' wt';
  });
  await t('armor: the pillar menu only offers pieces you own; loot can drop armor pieces', async () => {
    const pr = g.progress; classes.pick('wayfarer', true); ok(pr.ownedFor('head').length === 1 && pr.ownedFor('head')[0] === 'trav', 'wayfarer should own only its set: ' + pr.ownedFor('head'));
    const click = (a, k) => pr.click({ target: { closest: () => ({ dataset: { a, k } }) } }); click('eq', 'chest:oath'); ok(p.equip.chest === 'trav', 'must not equip a piece you do not own'); click('eq', 'chest:none'); ok(p.equip.chest === null, 'unequip'); click('eq', 'chest:trav'); ok(p.equip.chest === 'trav', 'equip owned');
    const { grant, pool } = await import('./loot.js'); ok(pool(p).some(c => c[0] === 'a'), 'armor missing from the loot pool'); grant(p, w.ctx, 'a:oath:head'); ok(pr.ownedFor('head').includes('oath'), 'looted piece should be owned'); click('eq', 'head:oath'); ok(p.equip.head === 'oath' && p.equip.chest === 'trav', 'mixing pieces from different sets must work');
    const m0 = p.motes; grant(p, w.ctx, 'a:oath:head'); ok(p.motes === m0 + 400, 'a duplicate piece should become motes');
  });
  const beacons = p.litBeacons.slice(); bosses.list.forEach(b => { });
  for (const b of bosses.list) await t('boss: ' + b.d.name, async () => {
    respawnAll(w); const d = b.d, seen = new Set(); if (d.g === 'astro') p.litBeacons = REQUIRED_BEACONS.slice();
    const gx = d.id === 'gate' ? d.x + 7 : d.x + d.r * .3, gz = d.id === 'gate' ? d.z - 25 : d.z; p.pos.set(gx, heightAt(gx, gz), gz); p.vel.set(0, 0, 0); p.dead = false; p.hp = p.maxHp; ui.menu = false;
    for (let i = 0; i < 420; i++) { g.step(1 / 60); p.hp = p.maxHp; if (bosses.cine) bosses.skip = true; seen.add(b.s); ok(Number.isFinite(b.pos.x + b.pos.z + b.hp), 'boss state became NaN'); }
    ok(b.active, 'boss never engaged'); ok(seen.has('windup'), 'boss never telegraphed an attack (states: ' + [...seen] + ')');
    for (let i = 0; i < 4 && !b.defeated; i++) b.takeDamage(1e9); frames(3);
    ok(b.defeated && p.bossesDown.includes(d.id) && p.relics.includes(d.relic), 'defeat / relic not granted'); if (d.id === 'gate') ok(castle.open, 'castle gate did not open'); return 'states: ' + [...seen].join(',');
  });
  p.litBeacons = beacons;
  await t('performance probe (informational)', async () => {
    classes.pick('wayfarer', true); respawnAll(w); p.pos.set(0, heightAt(0, 8), 8); ui.menu = false; const times = []; for (let i = 0; i < 240; i++) { const t0 = performance.now(); g.step(1 / 60); times.push(performance.now() - t0); }
    const avg = times.reduce((a, b) => a + b, 0) / times.length, mx = Math.max(...times), r0 = performance.now(); for (let i = 0; i < 30; i++) g.renderer.render(g.scene, g.camera); const rms = (performance.now() - r0) / 30, inf = g.renderer.info;
    return `step avg ${avg.toFixed(2)} ms (max ${mx.toFixed(1)}), render ${rms.toFixed(1)} ms, ${inf.render.calls} calls, ${inf.render.triangles} triangles, ${g.scene.children.length} scene children${avg > 6 || rms > 14 ? '  WARNING: above the 60 FPS budget on this machine' : ''}`;
  });
  render(true); window.__selftest = out; console.table(out.map(r => ({ test: r.name, result: r.ok ? 'PASS' : 'FAIL', note: r.note })));
}
