// The Castle Dungeon (tutorial): a dark, sealed, underground stone complex far outside the overworld (see DUNGEON in regions.js).
// Path: cell -> loose stone (key) -> cell door -> equipment room (class kit) -> guard room -> corridor -> stairs up.
// Interactions register with Extras (one G handler). Normal physics apply here; only your lantern lights the dark.
import * as THREE from 'three';
import { DUNGEON, inDungeon } from './regions.js';
import { Enemy } from './enemies.js';
import { giveKit } from './classes.js';
import { heightAt } from './world.js';
const X0 = DUNGEON.x, Z0 = DUNGEON.z, H = 6, UPV = new THREE.Vector3(0, 2, 0);
// Real lights for the dungeon, used only while the player is inside it (all are hidden outside, so the overworld is untouched):
// 3 point lights that hop to the torches nearest the player (a fixed pool: nothing is added or removed per frame, no shadows), a spot lantern
// that follows the player and lights what they face, and a small fill light. Three 0.160 uses physical units (candela), hence the large numbers.
class DungeonLights {
  constructor(p, w, spots) {
    Object.assign(this, { p, w, spots, on: false, t: 0 }); const sc = w.scene;
    this.torches = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff9a4a, 0, 15, 2); l.visible = false; sc.add(l); return l; });
    this.lantern = new THREE.SpotLight(0xffd9a0, 0, 26, .75, .65, 2); this.lantern.visible = false; sc.add(this.lantern, this.lantern.target);
    this.fill = new THREE.PointLight(0xffd9a0, 0, 9, 2); this.fill.visible = false; sc.add(this.fill);
  }
  all() { return [...this.torches, this.lantern, this.fill]; }
  update(dt) {
    const p = this.p, inside = inDungeon(p.pos.x, p.pos.z);
    if (inside !== this.on) { this.on = inside; for (const l of this.all()) { l.visible = inside; if (!inside) l.intensity = 0; } }
    if (!inside) return; this.t += dt;
    const near = this.spots.map(s => [s, Math.hypot(s.x - p.pos.x, s.z - p.pos.z)]).sort((a, b) => a[1] - b[1]);
    this.torches.forEach((l, i) => { l.position.copy(near[i][0]); l.intensity = 70 * (1 + .08 * Math.sin(this.t * 9 + i * 2.3)); }); // gentle flicker
    const f = p.forward(); this.lantern.position.set(p.pos.x + f.x * .3, p.pos.y + 1.7, p.pos.z + f.z * .3); this.lantern.target.position.set(p.pos.x + f.x * 9, p.pos.y + .8, p.pos.z + f.z * 9); this.lantern.intensity = 150;
    this.fill.position.set(p.pos.x, p.pos.y + 1.6, p.pos.z); this.fill.intensity = 14;
  }
}
export class Dungeon {
  constructor(p, w, ui, extras, intro, sound) {
    Object.assign(this, { p, w, ui, intro, sound, cellOpen: false, was: false, bars: [], doorCols: [] }); const sc = w.scene;
    const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, ...o }), glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
    const stone = mat(0x6a655e), dark = mat(0x45403a), rust = mat(0x7a5a3a);
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(X0 + x, y, Z0 + z); sc.add(o); return o; };
    const wall = (ax, az, bx, bz) => { // axis-aligned wall: a box plus overlapping circle colliders
      const len = Math.hypot(bx - ax, bz - az), horiz = Math.abs(bz - az) < 1e-6; add(new THREE.BoxGeometry(horiz ? len : 1, H, horiz ? 1 : len), stone, (ax + bx) / 2, H / 2, (az + bz) / 2);
      const n = Math.ceil(len / 2.2); for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; w.colliders.push({ x: X0 + ax + (bx - ax) * t, z: Z0 + az + (bz - az) * t, r: 1.3 }); }
    };
    [[-30, -5, -20, -5], [-30, 4, -20, 4], [-30, -5, -30, 4], [-20, -5, -20, -2.5], [-20, 2.5, -20, 4], // cell (door gap 5 m wide: wall end-caps eat 1.3 m each side)
      [-20, -4, 3, -4], [9, -4, 20, -4], [-20, 4, 20, 4], // corridor 1 (gap x 3..9 = equipment room)
      [0, -14, 12, -14], [0, -14, 0, -4], [12, -14, 12, -4], // equipment room
      [20, -9, 34, -9], [20, 9, 34, 9], [20, -9, 20, -4], [20, 4, 20, 9], [34, -9, 34, -3], [34, 3, 34, 9], // guard room
      [34, -3, 52, -3], [34, 3, 52, 3], // corridor 2
      [52, -8, 64, -8], [52, 8, 64, 8], [52, -8, 52, -3], [52, 3, 52, 8], [64, -8, 64, 8]].forEach(a => wall(...a)); // stairs room
    add(new THREE.PlaneGeometry(140, 80), dark, 0, .02, 0).rotation.x = -Math.PI / 2; // floor
    add(new THREE.PlaneGeometry(140, 80), dark, 0, H, 0).rotation.x = Math.PI / 2; // stone ceiling
    const rooms = [[-25, 0], [0, 0], [6, -9], [27, 0], [44, 0], [58, 0]];
    this.torchSpots = [[-25, -3.6], [-12, -3.4], [0, -3.4], [8, 3.4], [16, -3.4], [26, -8], [26, 8], [40, -2.4], [46, 2.4], [56, -7], [56, 7], [6, -13], [-24, 3.4]].map(([x, z]) => { // wall torches: a flame, a bracket, and a spot for a real light
      add(new THREE.SphereGeometry(.2, 8, 6), glow(0xff9a40), x, 3.2, z); add(new THREE.BoxGeometry(.12, .5, .12), rust, x, 2.9, z); let best = rooms[0], bd = 1e9; for (const r of rooms) { const d = Math.hypot(x - r[0], z - r[1]); if (d < bd) { bd = d; best = r; } }
      const dx = best[0] - x, dz = best[1] - z, l = Math.hypot(dx, dz) || 1; return new THREE.Vector3(X0 + x + dx / l * .7, 3, Z0 + z + dz / l * .7); // the light sits just in front of the wall
    });
    this.lights = new DungeonLights(p, w, this.torchSpots);
    [[24, -6], [30, 6], [27, 0]].forEach(([x, z]) => add(new THREE.BoxGeometry(.06, 4, .06), rust, x, H - 2, z)); // hanging chains
    add(new THREE.BoxGeometry(3, .4, 1.4), rust, -27, .3, -3.5); add(new THREE.CylinderGeometry(.3, .25, .5, 8), rust, -22, .3, 3); // cell bed + bucket
    add(new THREE.BoxGeometry(.3, .8, .8), mat(0x8a8070, { emissive: 0x2a2418 }), -29.6, 1, 0); // the loose stone (faintly lit so players notice it)
    for (const z of [-2, -1, 0, 1, 2]) this.bars.push(add(new THREE.BoxGeometry(.12, 3.2, .12), rust, -20, 1.6, z));
    for (const z of [-1.8, 0, 1.8]) { const c = { x: X0 - 20, z: Z0 + z, r: .9 }; this.doorCols.push(c); w.colliders.push(c); }
    [4, 8].forEach(x => { add(new THREE.BoxGeometry(1.4, .8, .9), rust, x, .4, -12); add(new THREE.BoxGeometry(1.4, .25, .9), mat(0xc8a24a), x, .9, -12); }); add(new THREE.BoxGeometry(3, 2, .3), rust, 6, 1, -13.6); // gear chests + rack
    add(new THREE.BoxGeometry(3, .9, 1.2), stone, 27, .45, 0); [[22, -7], [32, 7]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.5, .5, 1, 8), rust, x, .5, z)); // guard room table, barrels
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1, .5 * (i + 1), 6), stone, 61.5 + i, .25 * (i + 1), 0); // the stairs up
    const say = (t, c) => ui.damage(p.pos.clone().add(UPV), t, c || '#ffe9a0'), T = (x, z, prompt, enabled, action, r = 2.4) => extras.things.push({ k: 'act', x: X0 + x, z: Z0 + z, r, prompt, enabled, action });
    T(-29, 0, () => 'Press G to inspect the loose stone', () => !p.keyItems.includes('cell_key') && !p.dungeonDone, () => { p.keyItems.push('cell_key'); say('You pull a rusted key from behind the stone'); });
    T(-21, 0, () => p.keyItems.includes('cell_key') ? 'Press G to unlock the cell door' : 'The door is locked', () => !this.cellOpen && !p.dungeonDone, () => { if (p.keyItems.includes('cell_key')) this.openCell(); else say('Locked. Look around the cell.'); });
    T(6, -11, () => 'Press G to take your belongings', () => !p.kitTaken && !p.dungeonDone, () => { giveKit(p); say('You recover your gear'); }, 2.8);
    T(60, 0, () => this.guardsAlive() ? 'Guards still block the stairs' : 'Press G to climb the stairs', () => !p.dungeonDone, () => { if (this.guardsAlive()) say('Defeat the guards first', '#ff9a9a'); else this.exit(); });
    this.guards = [['Ring Stayer (Sword)', 26, -5], ['Ring Stayer (Axe)', 28, 5], ['Ring Stayer (Spear)', 57, 0]].map(([k, x, z]) => { const e = new Enemy(sc, k, X0 + x, Z0 + z); e.dungeon = true; e.mesh.rotation.y = -Math.PI / 2; w.enemies.push(e); return e; });
    if (p.opened.includes('cell')) this.openCell(true);
  }
  guardsAlive() { return this.guards.some(e => e.alive); }
  openCell(quiet) { // the cell door swings open (bars removed, colliders removed)
    if (this.cellOpen) return; this.cellOpen = true; this.bars.forEach(b => this.w.scene.remove(b)); for (const c of this.doorCols) { const i = this.w.colliders.indexOf(c); if (i >= 0) this.w.colliders.splice(i, 1); }
    if (!this.p.opened.includes('cell')) this.p.opened.push('cell'); if (!quiet) this.ui.damage(this.p.pos.clone().add(UPV), 'The cell door creaks open', '#ffe9a0');
  }
  enter() { const p = this.p; p.pos.set(X0 - 25, 0, Z0); p.vel.set(0, 0, 0); p.face = Math.PI / 2; p.state = 'free'; p.spawn.set(X0 - 25, 0, Z0); p.hp = Math.round(p.maxHp * .7); this.was = true; }
  exit() { const p = this.p; p.dungeonDone = true; p.pos.set(0, heightAt(0, 14), 14); p.vel.set(0, 0, 0); p.spawn.set(0, heightAt(0, 8), 8); this.was = false; this.intro.flash(); }
  update(dt) { this.lights.update(dt); }
}
