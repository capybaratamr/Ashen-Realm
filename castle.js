// Hollow Keep: a terraced walled town, a gated inner hall, and an outer gate that opens after Pargillion falls.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { walkHeightAt } from './world.js';
import { CASTLE } from './regions.js';
import { CASTLE_NAME } from './lore.js';

const WALL = [[-82, -62], [-98, -12], [-82, 48], [-51, 82], [-24, 90], [24, 90], [52, 78], [88, 43], [96, -14], [72, -66], [34, -90], [-46, -88]];
const KEEP = { x: 0, z: -410, halfW: 34, halfD: 33 };
const H = 13, THICK = 4.5;

export class Castle {
  constructor(p, w, ui, extras) {
    this.p = p; this.w = w; this.ui = ui; this.t = 0; const sc = w.scene;
    this.fallbackGroup = new THREE.Group(); this.fallbackGroup.name = 'Procedural Hollow Keep fallback'; sc.add(this.fallbackGroup); this.modelMounted = false;
    const stone = new THREE.MeshStandardMaterial({ color: 0x66666a, roughness: .92 }), cut = new THREE.MeshStandardMaterial({ color: 0x48484e, roughness: .9 }), dark = new THREE.MeshStandardMaterial({ color: 0x302d31, roughness: .96 }), wood = new THREE.MeshStandardMaterial({ color: 0x49382f, roughness: .92 }), roof = new THREE.MeshStandardMaterial({ color: 0x343137, roughness: .93 }), trim = new THREE.MeshStandardMaterial({ color: 0x88734f, roughness: .72, metalness: .25 }), glow = new THREE.MeshBasicMaterial({ color: 0xffb75b });
    const add = (geo, mat, x, y, z, rot = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = rot; this.fallbackGroup.add(m); return m; };
    const liveBox = (x, y, z, sx, sy, sz, mat, rot = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.rotation.y = rot; sc.add(m); return m; };
    const box = (x, y, z, sx, sy, sz, mat, rot = 0) => { const m = add(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z, rot); return m; };
    const lineColliders = (x1, z1, x2, z2, spacing, radius, arr = w.colliders) => { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / spacing)); for (let i = 0; i <= n; i++) { const t = i / n; arr.push({ x: x1 + (x2 - x1) * t, z: z1 + (z2 - z1) * t, r: radius }); } };
    const point = q => [CASTLE.x + q[0], CASTLE.z + q[1]];
    const wall = (a, b, battlements = true) => {
      const [x1, z1] = point(a), [x2, z2] = point(b), dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), yaw = -Math.atan2(dz, dx), midx = (x1 + x2) * .5, midz = (z1 + z2) * .5, gy = walkHeightAt(midx, midz);
      box(midx, gy + H * .5, midz, len + .6, H, THICK, stone, yaw);
      if (battlements) for (let d = 2.4; d < len - 1; d += 5) { const t = d / len; box(x1 + dx * t, gy + H + .45, z1 + dz * t, 1.45, .9, THICK + .3, cut, yaw); }
      lineColliders(x1, z1, x2, z2, 2.5, 2.45);
    };
    const tower = (x, z, gatehouse = false) => {
      const gy = walkHeightAt(x, z), r = gatehouse ? 6.4 : 4.4, h = gatehouse ? 24 : 16;
      add(new THREE.CylinderGeometry(r * .78, r, h, 12), stone, x, gy + h * .5, z);
      add(new THREE.CylinderGeometry(r * .8, r * .9, 2, 12), cut, x, gy + h - .6, z);
      add(new THREE.ConeGeometry(r * 1.22, gatehouse ? 12 : 7, 10), dark, x, gy + h + (gatehouse ? 5.5 : 3.5), z);
      add(new THREE.TorusGeometry(r * .93, .24, 6, 16), trim, x, gy + 2.4, z).rotation.x = Math.PI / 2;
      w.colliders.push({ x, z, r: r * .88 });
    };

    // Outer curtain walls: solid stone segments, a broad north gate, and towers only at defensive points.
    for (let i = 0; i < WALL.length; i++) { if (i === 4) continue; wall(WALL[i], WALL[(i + 1) % WALL.length]); }
    [[-82, -62], [-82, 48], [88, 43], [72, -66], [-46, -88], [34, -90]].forEach(q => { const [x, z] = point(q); tower(x, z); });
    const gy = walkHeightAt(CASTLE.x, CASTLE.z + 90), gateZ = CASTLE.z + 90, gateY = gy + 5.2;
    tower(CASTLE.x - 26, gateZ - 3, true); tower(CASTLE.x + 26, gateZ - 3, true);
    this.outerDoor = liveBox(CASTLE.x, gateY, gateZ, 43, 10.4, 3.4, dark);
    for (let x = -23; x <= 23; x += 1.5) this.outerCols = (this.outerCols || []).concat({ x: CASTLE.x + x, z: gateZ, r: 1.05 });
    this.outerCols.forEach(c => w.colliders.push(c));
    for (const side of [-1, 1]) {
      box(CASTLE.x + side * 17, gy + 5, gateZ - 1.9, 1.1, 10, 1, cut);
      for (let y = 1; y <= 3; y++) box(CASTLE.x + side * (15 + y * 2), gy + 2.4, gateZ - 2.4, 2.5, .35, 1.4, trim);
    }

    // A real town occupies the broad court: a paved market square, named civic buildings, and a clear road to the north gate.
    const ground = walkHeightAt(0, -326);
    box(0, ground + .08, -314, 10, .16, 100, cut);
    box(0, ground + .12, -342, 38, .18, 27, stone);
    for (let x = -17; x <= 17; x += 4) for (let z = -352; z <= -331; z += 4) box(x, ground + .22, z, 3.72, .08, 3.72, (Math.abs(x + z) % 8 < 4) ? cut : stone);

    const house = (x, z, width, depth, wallMat = wood, roofMat = roof, tall = false) => {
      const y = walkHeightAt(x, z), h = tall ? 5.4 : 4.2, yaw = (x < 0 ? -.035 : .025);
      box(x, y + h * .5, z, width, h, depth, wallMat, yaw);
      box(x, y + .35, z, width + 1, .7, depth + .7, cut, yaw);
      box(x - width * .22, y + 2, z + depth * .5 + .08, 1.05, 1.6, .18, dark, yaw);
      for (const s of [-1, 1]) box(x + s * width * .32, y + 2.6, z + depth * .5 + .09, 1.1, 1.2, .16, trim, yaw);
      const pitch = Math.PI / 5.4, rx = width * .34;
      box(x - rx, y + h + 1.25, z, width * .72, .55, depth + 1.1, roofMat, yaw + pitch);
      box(x + rx, y + h + 1.25, z, width * .72, .55, depth + 1.1, roofMat, yaw - pitch);
      box(x, y + h + 2.35, z, .8, 2, .8, cut);
      w.colliders.push({ x, z, r: Math.hypot(width, depth) * .53 });
    };
    house(-31, -341, 13, 12, wood, roof, true);       // Ironwake Inn
    house(31, -342, 12, 12, cut, dark, true);        // smith and armorer
    house(-34, -292, 13, 15, stone, dark, true);     // bell chapel
    house(35, -300, 15, 13, wood, roof, true);       // covered guild hall
    house(-22, -279, 12, 12, cut, roof);             // barracks
    house(49, -322, 11, 12, wood, dark);             // storehouse
    house(43, -280, 10, 13, wood, roof);             // stable

    // Market awnings, a town well, and lantern posts give the square a readable center.
    for (const [x, z, c] of [[-11, -331, 0x704a37], [0, -331, 0x766046], [11, -331, 0x564450]]) {
      box(x, ground + 1.25, z, 4.8, 2.2, 3.2, wood); box(x, ground + 2.5, z, 5.8, .35, 4.4, c); box(x, ground + .45, z + 1.7, 4.5, .9, .3, trim);
      w.colliders.push({ x, z, r: 3.1 });
    }
    add(new THREE.CylinderGeometry(1.35, 1.5, 1.5, 10), cut, -3, ground + .8, -346);
    add(new THREE.TorusGeometry(1.4, .18, 8, 16), trim, -3, ground + 1.56, -346).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(.16, .16, 2.8, 8), dark, -3, ground + 3, -346);
    w.colliders.push({ x: -3, z: -346, r: 1.7 });
    for (const [x, z] of [[-17, -315], [17, -315], [-17, -360], [17, -360], [-43, -311], [43, -311]]) {
      add(new THREE.CylinderGeometry(.18, .28, 4.5, 8), dark, x, ground + 2.25, z);
      add(new THREE.SphereGeometry(.38, 8, 6), glow, x, ground + 4.65, z);
      w.colliders.push({ x, z, r: .5 });
    }

    // The inner keep is the castle's fortified great hall: a roofed throne fortress with a portcullis and its own towers.
    const kx = KEEP.x, kz = KEEP.z, l = KEEP.halfW, d = KEEP.halfD, ky = walkHeightAt(kx, kz);
    const innerWall = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), yaw = -Math.atan2(z2 - z1, x2 - x1);
      box((x1 + x2) * .5, ky + 9.1, (z1 + z2) * .5, len, 18.2, 5.4, stone, yaw);
      lineColliders(x1, z1, x2, z2, 2.4, 2.35);
      for (let q = 3; q < len - 2; q += 4.2) { const t = q / len; box(x1 + (x2 - x1) * t, ky + 19, z1 + (z2 - z1) * t, 1.65, 1.35, 5.7, cut, yaw); }
    };
    innerWall(kx - l, kz - d, kx - l, kz + d); innerWall(kx + l, kz - d, kx + l, kz + d); innerWall(kx - l, kz - d, kx + l, kz - d);
    innerWall(kx - l, kz + d, kx - 7.5, kz + d); innerWall(kx + 7.5, kz + d, kx + l, kz + d);
    for (const [x, z] of [[kx - l, kz - d], [kx + l, kz - d], [kx - l, kz + d], [kx + l, kz + d]]) tower(x, z, true);
    tower(kx - 14, kz + d, true); tower(kx + 14, kz + d, true);
    const westRoof = box(kx - 17.5, ky + 30, kz, 35, 1.5, 65, dark); westRoof.rotation.z = Math.PI / 6;
    const eastRoof = box(kx + 17.5, ky + 30, kz, 35, 1.5, 65, dark); eastRoof.rotation.z = -Math.PI / 6;
    box(kx, ky + 32, kz, 2.8, 1.8, 64, trim);
    add(new THREE.ConeGeometry(6, 15, 8), dark, kx, ky + 38, kz);
    add(new THREE.TorusGeometry(6.1, .32, 8, 20), trim, kx, ky + 31.2, kz).rotation.x = Math.PI / 2;
    // Tall stone piers and slit windows give the hall a readable fortress facade beneath the roofline.
    for (const x of [-31, -23, 23, 31]) for (const z of [-27, 27]) box(kx + x, ky + 10.2, kz + z, 2.8, 20.4, 3.3, cut);
    for (const x of [-31, -23, 23, 31]) for (const z of [-18, -9, 9, 18]) box(kx + x, ky + 10.8, kz + z, .28, 3.1, .16, dark);
    // A broad lintel and iron bars frame the portcullis over the opened arena approach.
    box(kx, ky + 20.4, kz + d, 23, 2.8, 7, cut);
    this.throneBars = [];
    for (let x = -5.5; x <= 5.5; x += 2.2) this.throneBars.push(liveBox(kx + x, ky + 5.1, kz + d - 1.9, .28, 10.2, .32, trim));
    for (const x of [-20, 20]) for (const z of [-18, 18]) { const light = new THREE.PointLight(0xffb15b, 34, 34, 2); light.position.set(kx + x, ky + 10, kz + z); sc.add(light); }
    this.throneCols = [];
    for (let x = -6.3; x <= 6.3; x += 1.4) this.throneCols.push({ x: kx + x, z: kz + d, r: .95 });
    this.throneCols.forEach(c => w.colliders.push(c));
    this.throneDoor = liveBox(kx, ky + 5.1, kz + d, 14, 10.2, 3.5, dark);
    const arenaFloor = add(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: 0x393940, roughness: .96 }), kx, ky + .1, kz); arenaFloor.rotation.x = -Math.PI / 2;
    add(new THREE.CircleGeometry(25, 48), new THREE.MeshStandardMaterial({ color: 0x4a4137, roughness: .97 }), kx, ky + .13, kz).rotation.x = -Math.PI / 2;
    for (const [x, z] of [[-25, -25], [25, -25], [-25, 25], [25, 25]]) {
      const px = kx + x, pz = kz + z; add(new THREE.CylinderGeometry(1.25, 1.8, 15, 10), cut, px, ky + 7.5, pz); add(new THREE.CylinderGeometry(2.1, 1.7, 1, 10), stone, px, ky + 14.8, pz); w.colliders.push({ x: px, z: pz, r: 2.1 });
      box(px, ky + 10.2, pz, .3, .2, .3, glow);
    }
    // An elevated, layered throne remains visible through the hall's distant opening.
    for (let i = 0; i < 3; i++) box(kx, ky + .35 + i * .48, kz - 25 + i * 1.3, 11 - i * 2, .7, 4, cut);
    box(kx, ky + 4.2, kz - 30, 4.8, 4.4, 1.3, dark); box(kx, ky + 6.2, kz - 32.7, 5.6, .7, 1.2, trim);
    for (const side of [-1, 1]) { box(kx + side * 2.9, ky + 5.5, kz - 30, 1.1, 3, 1.5, stone); add(new THREE.ConeGeometry(.8, 2, 7), trim, kx + side * 2.9, ky + 8, kz - 30); }
    w.colliders.push({ x: kx, z: kz - 30, r: 4.2 });

    // Ring Stayers keep their posts beyond the beacon sanctuary and remain after Pargillion falls.
    for (const [name, x, z] of [['Ring Stayer (Sword)', -57, -389], ['Ring Stayer (Axe)', 57, -389]]) {
      const e = new Enemy(sc, name, x, z); e.mesh.rotation.y = x < 0 ? .8 : - .8; w.enemies.push(e);
    }

    this.innerOpen = p.opened.includes('throne-gate'); this.throneDoor.position.y = ky + (this.innerOpen ? 15 : 5.1);
    this.throneBars.forEach(m => { m.position.y = ky + (this.innerOpen ? 15 : 5.1); });
    if (this.innerOpen) this.throneCols.forEach(c => { const i = w.colliders.indexOf(c); if (i >= 0) w.colliders.splice(i, 1); });
    extras?.things.push({ k: 'act', x: kx, z: kz + d + 5, r: 3.5,
      prompt: () => `Press G to open ${CASTLE_NAME}'s throne gate`,
      enabled: () => p.dungeonDone && !p.bossesDown.includes('gate') && !p.opened.includes('throne-gate'),
      action: () => { p.opened.push('throne-gate'); ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 'The throne gate unlocks. Ash stirs beyond it.', '#ffe2a5'); }
    });
    this.open = p.bossesDown.includes('gate');
    if (this.open) this.outerCols.forEach(c => { const i = w.colliders.indexOf(c); if (i >= 0) w.colliders.splice(i, 1); });
    this.outerDoor.position.y = gy + (this.open ? -8 : 5.2);
  }

  update(dt) {
    const p = this.p, w = this.w, shouldOpen = p.bossesDown.includes('gate');
    const assets = w.ctx?.assets;
    if (!this.modelMounted && assets?.ready) {
      const model = assets.instance('world:hollow-keep-town');
      if (model) {
        model.root.name = 'Hollow Keep town and castle | Blender GLB';
        model.root.position.set(CASTLE.x, walkHeightAt(CASTLE.x, CASTLE.z), CASTLE.z);
        w.scene.add(model.root); this.fallbackGroup.visible = false; this.modelMounted = true;
      }
    }
    if (shouldOpen !== this.open) {
      this.open = shouldOpen;
      if (shouldOpen) for (const c of this.outerCols) { const i = w.colliders.indexOf(c); if (i >= 0) w.colliders.splice(i, 1); }
      else this.outerCols.forEach(c => { if (!w.colliders.includes(c)) w.colliders.push(c); });
      if (shouldOpen) this.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 'Pargillion falls. The northern keep gate opens.', '#ffe9a0');
    }
    const y = walkHeightAt(CASTLE.x, CASTLE.z + 90), target = y + (this.open ? -8 : 5.2);
    this.outerDoor.position.y += (target - this.outerDoor.position.y) * Math.min(1, dt * 1.2);
    // Open the inner portcullis when the escaped player reaches the hall approach.
    // This keeps the story transition clear while leaving the gate's progression lock intact.
    const gateApproachZ = KEEP.z + KEEP.halfD + 5;
    if (p.dungeonDone && !p.bossesDown.includes('gate') && !p.opened.includes('throne-gate') &&
        Math.hypot(p.pos.x - KEEP.x, p.pos.z - gateApproachZ) < 13) {
      p.opened.push('throne-gate');
      this.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 'The throne portcullis rises. Ash stirs in the hall.', '#ffe2a5');
    }
    const inner = p.opened.includes('throne-gate');
    if (inner !== this.innerOpen) {
      this.innerOpen = inner;
      if (inner) for (const c of this.throneCols) { const i = w.colliders.indexOf(c); if (i >= 0) w.colliders.splice(i, 1); }
      else this.throneCols.forEach(c => { if (!w.colliders.includes(c)) w.colliders.push(c); });
    }
    const ky = walkHeightAt(KEEP.x, KEEP.z), innerTarget = ky + (this.innerOpen ? 15 : 5.1);
    const rise = (innerTarget - this.throneDoor.position.y) * Math.min(1, dt * 1.7);
    this.throneDoor.position.y += rise; this.throneBars.forEach(m => { m.position.y += rise; });
    if (!this.open && (this.t -= dt) <= 0 && Math.hypot(p.pos.x - CASTLE.x, p.pos.z - (CASTLE.z + 100)) < 14) {
      this.t = 5; this.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 'The northern gate is sealed: defeat Pargillion in the throne hall.', '#ffd27a');
    }
  }
}
