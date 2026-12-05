// The Castle Dungeon (tutorial): a dark, sealed, underground stone complex far outside the overworld (see DUNGEON in regions.js).
// Path: cell -> loose stone (key) -> cell door -> equipment room (class kit) -> guard room -> corridor -> stairs up.
// Interactions register with Extras (one G handler). Normal physics apply here; only your lantern lights the dark.
import * as THREE from 'three';
import { DUNGEON, inDungeon } from './regions.js';
import { Enemy } from './enemies.js';
import { giveKit } from './classes.js';
import { heightAt } from './world.js';
const X0 = DUNGEON.x, Z0 = DUNGEON.z, H = 6, UPV = new THREE.Vector3(0, 2, 0);
export class Dungeon {
  constructor(p, w, ui, extras, intro, sound) {
    Object.assign(this, { p, w, ui, intro, sound, cellOpen: false, was: false, bars: [], doorCols: [] }); const sc = w.scene;
    const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, ...o }), glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
    const stone = mat(0x3a4a4d), dark = mat(0x22302f), rust = mat(0x6a4a30);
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
    [[-25, -3.6], [-12, -3.4], [0, -3.4], [8, 3.4], [16, -3.4], [26, -8], [26, 8], [40, -2.4], [46, 2.4], [56, -7], [56, 7], [6, -13], [-24, 3.4]].forEach(([x, z]) => add(new THREE.SphereGeometry(.2, 8, 6), glow(0xff9a40), x, 3.2, z)); // wall torches (flame glow; the real light is your lantern)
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
  enter() { const p = this.p; p.pos.set(X0 - 25, 0, Z0); p.vel.set(0, 0, 0); p.face = Math.PI / 2; p.state = 'free'; p.spawn.set(X0 - 25, 0, Z0); p.hp = Math.round(p.maxHp * .7); this.w.lantern = true; this.was = true; }
  exit() { const p = this.p; p.dungeonDone = true; p.pos.set(0, heightAt(0, 14), 14); p.vel.set(0, 0, 0); p.spawn.set(0, heightAt(0, 8), 8); this.w.lantern = false; this.was = false; this.intro.flash(); }
  update() { this.w.lantern = inDungeon(this.p.pos.x, this.p.pos.z); } // underground: only your lantern (and the wall torches' glow) lights it
}
