// Hollow Keep stands on the southern cape. Its north gate opens after Orsolt falls.
import * as THREE from 'three';
import { heightAt } from './world.js';
import { CASTLE } from './regions.js';

const WALL = [[-82, -62], [-98, -12], [-82, 48], [-51, 82], [-24, 90], [24, 90], [52, 78], [88, 43], [96, -14], [72, -66], [34, -90], [-46, -88]];
const H = 15, THICK = 4, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Castle {
  constructor(p, w, ui) {
    this.p = p; this.w = w; this.ui = ui; this.cols = []; this.t = 0; const sc = w.scene, stone = new THREE.MeshStandardMaterial({ color: 0x68676c, roughness: .92 }), dark = new THREE.MeshStandardMaterial({ color: 0x36343a, roughness: .94 });
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); sc.add(m); return m; };
    const point = (q) => [CASTLE.x + q[0], CASTLE.z + q[1]];
    const wall = (a, b, list = true) => {
      const [x1, z1] = point(a), [x2, z2] = point(b), dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), midx = (x1 + x2) / 2, midz = (z1 + z2) / 2;
      const m = add(new THREE.BoxGeometry(len, H, THICK), stone, midx, heightAt(midx, midz) + H / 2 - 1.5, midz); m.rotation.y = Math.atan2(dz, dx);
      if (list) { const n = Math.ceil(len / 9); for (let i = 0; i <= n; i++) { const t = i / n, c = { x: x1 + dx * t, z: z1 + dz * t, r: 2.6 }; w.colliders.push(c); } }
    };
    for (let i = 0; i < WALL.length; i++) {
      const a = WALL[i], b = WALL[(i + 1) % WALL.length];
      if (i === 4) continue; // leave a broad northern gate opening
      wall(a, b);
    }
    // The two neighboring polygon edges already form the gatehouse wings.
    for (const [x, z] of WALL) {
      const px = CASTLE.x + x, pz = CASTLE.z + z, y = heightAt(px, pz);
      add(new THREE.CylinderGeometry(4.4, 5.1, 23, 10), stone, px, y + 10.5, pz);
      add(new THREE.ConeGeometry(5.4, 7, 10), dark, px, y + 25.5, pz);
      w.colliders.push({ x: px, z: pz, r: 4.7 });
    }
    const gx = CASTLE.x, gz = CASTLE.z + 89, gy = heightAt(gx, gz);
    this.door = add(new THREE.BoxGeometry(32, 12, 3), dark, gx, gy + 4.5, gz);
    for (let k = -4; k <= 4; k++) this.cols.push({ x: gx + k * 3.4, z: gz, r: 1.9 });

    // The great hall occupies the keep's heart and Orsolt's arena.
    const hx = 0, hz = -10, hy = heightAt(CASTLE.x + hx, CASTLE.z + hz);
    add(new THREE.CircleGeometry(39, 48), new THREE.MeshStandardMaterial({ color: 0x3a3a44, roughness: .95 }), CASTLE.x + hx, hy + .08, CASTLE.z + hz).rotation.x = -Math.PI / 2;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2, x = CASTLE.x + hx + Math.cos(a) * 41, z = CASTLE.z + hz + Math.sin(a) * 41;
      add(new THREE.CylinderGeometry(1.4, 1.8, 18, 8), stone, x, heightAt(x, z) + 8, z); w.colliders.push({ x, z, r: 1.8 });
    }
    this.open = p.bossesDown.includes('gate'); this.door.position.y = gy + (this.open ? -10 : 4.5); if (!this.open) this.cols.forEach(c => w.colliders.push(c));
  }
  update(dt) {
    const p = this.p, w = this.w, should = p.bossesDown.includes('gate');
    if (should !== this.open) { this.open = should; if (should) for (const c of this.cols) { const i = w.colliders.indexOf(c); if (i >= 0) w.colliders.splice(i, 1); } else this.cols.forEach(c => { if (!w.colliders.includes(c)) w.colliders.push(c); }); if (should) this.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 'The northern keep gate grinds open', '#ffe9a0'); }
    const gy = heightAt(CASTLE.x, CASTLE.z + 89); this.door.position.y += ((gy + (this.open ? -10 : 4.5)) - this.door.position.y) * Math.min(1, dt * 1.2);
    if (!this.open && (this.t -= dt) <= 0 && Math.hypot(p.pos.x - CASTLE.x, p.pos.z - (CASTLE.z + 100)) < 14) { this.t = 5; this.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 'The gate is sealed: defeat Orsolt in the great hall', '#ffd27a'); }
  }
}
