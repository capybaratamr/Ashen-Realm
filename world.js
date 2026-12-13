// Continent terrain, regional scenery, landmarks, rivers, and enemy groups.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { REGIONS, regionAt, blend, ARENAS, DUNGEON, SECRET_DUNGEON, inDungeon, inSecretDungeon, WORLD, CASTLE, LAND_POLYGON, LANDMARKS, RIVERS, ROADS, LAKES, BEACONS, insideLand, distanceToCoast, isSafeZone } from './regions.js';

const RIDGES = [
  { points: [[-430, 70], [-350, 120], [-300, 205], [-220, 270], [-170, 365]], height: 58, width: 96 },
  { points: [[-115, 435], [-75, 350], [-18, 285], [52, 220], [117, 178]], height: 48, width: 86 },
  { points: [[151, 405], [210, 360], [250, 312], [305, 288]], height: 44, width: 78 },
  { points: [[300, 100], [338, 160], [378, 205]], height: 30, width: 66 }
];
const SCARPS = [
  { points: [[-402, 80], [-350, 122], [-302, 190], [-240, 254], [-190, 329]], height: 17, width: 12 },
  { points: [[-105, 414], [-76, 344], [-18, 283], [52, 220], [118, 178]], height: 15, width: 11 }
];
const smooth = t => { t = THREE.MathUtils.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function lineDistance(x, z, points) {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - (a[0] + dx * t), z - (a[1] + dz * t)));
  }
  return best;
}
export function heightAt(x, z) {
  if (inDungeon(x, z)) return 0;
  if (!insideLand(x, z)) return WORLD.sea - 10;
  const R = regionAt(x, z), amp = blend(x, z).amp;
  let h = (Math.sin(x * .018 + z * .009) * 6 + Math.sin(z * .031 - x * .014) * 3.8 + Math.sin(x * .067 + z * .052) * 1.7) * amp;
  if (R.id === 'glass') h += 1.8 * Math.sin(x * .021 + Math.cos(z * .018) * 2);
  if (R.id === 'marsh') h *= .35;
  if (R.id === 'clock') h += 2.2 * Math.sin(x * .045) * Math.sin(z * .05);
  for (const ridge of RIDGES) { const d = lineDistance(x, z, ridge.points); h += ridge.height * Math.exp(-Math.pow(d / ridge.width, 2)); }
  for (const scarp of SCARPS) { const d = lineDistance(x, z, scarp.points); h += scarp.height * (1 - smooth((d - scarp.width * .25) / (scarp.width * .75))); }
  for (const river of RIVERS) { const d = lineDistance(x, z, river.points), half = river.width * .5; if (d < half + 12) h -= 4.8 * Math.pow(1 - smooth((d - half) / 12), 2); }
  for (const lake of LAKES) { const d = Math.hypot(x - lake.x, z - lake.z); if (d < lake.r + 22) h -= 9 * (1 - smooth((d - lake.r) / 22)); }
  const shore = smooth(distanceToCoast(x, z) / 42);
  const natural = WORLD.sea + (h - WORLD.sea) * shore;
  const dCastle = Math.hypot(x - CASTLE.x, z - CASTLE.z);
  const terrace = 1 - smooth((dCastle - 94) / 34);
  return natural + (-1.2 - natural) * terrace;
}

const BRIDGES = LANDMARKS.filter(l => l.type === 'bridge' && l.walkable);
export function walkHeightAt(x, z) {
  let y = heightAt(x, z);
  for (const b of BRIDGES) {
    const dx = Math.abs(x - b.x), dz = Math.abs(z - b.z);
    if (dx > 18 || dz > 11) continue;
    const deck = (heightAt(b.x, b.z - 10) + heightAt(b.x, b.z + 10)) * .5 + .18;
    const along = 1 - smooth((dx - 15) / 3), across = 1 - smooth((dz - 4) / 7), weight = along * across;
    y += (deck - y) * weight;
  }
  return y;
}

export const BOUND = WORLD.max;
function makeWaterRibbon(scene, river) {
  const positions = [], indices = [], width = river.width * .5;
  for (let i = 0; i < river.points.length - 1; i++) {
    const a = river.points[i], b = river.points[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), steps = Math.max(2, Math.ceil(len / 12)), px = -dz / len, pz = dx / len;
    for (let j = 0; j <= steps; j++) {
      if (i && j === 0) continue;
      const t = j / steps, x = a[0] + dx * t, z = a[1] + dz * t, y = heightAt(x, z) + .22;
      positions.push(x + px * width, y, z + pz * width, x - px * width, y, z - pz * width);
      if (positions.length > 6) { const n = positions.length / 3 - 2; indices.push(n - 2, n - 1, n, n - 1, n + 1, n); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setIndex(indices); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x315f70, roughness: .25, metalness: .08, transparent: true, opacity: .9, side: THREE.DoubleSide })); scene.add(m);
}
function makeRoadRibbon(scene, road) {
  const positions = [], indices = [], width = road.width * .5;
  for (let i = 0; i < road.points.length - 1; i++) {
    const a = road.points[i], b = road.points[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), steps = Math.max(2, Math.ceil(len / 10)), px = -dz / len, pz = dx / len;
    for (let j = 0; j <= steps; j++) {
      if (i && j === 0) continue;
      const t = j / steps, x = a[0] + dx * t, z = a[1] + dz * t, y = walkHeightAt(x, z) + .12;
      positions.push(x + px * width, y, z + pz * width, x - px * width, y, z - pz * width);
      if (positions.length > 6) { const n = positions.length / 3 - 2; indices.push(n - 2, n - 1, n, n - 1, n + 1, n); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setIndex(indices); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x695643, roughness: 1, side: THREE.DoubleSide })));
}

function buildLandmark(scene, colliders, site, materials, geometries) {
  const { x, z, type } = site, y = heightAt(x, z), add = (kind, color, ox, oy, oz, sx = 1, sy = 1, sz = 1, rot = 0, emissive = 0) => {
    const geo = geometries[kind] || (geometries[kind] = kind === 'box' ? new THREE.BoxGeometry(1, 1, 1) : kind === 'cone' ? new THREE.ConeGeometry(.5, 1, 6) : kind === 'cylinder' ? new THREE.CylinderGeometry(.5, .65, 1, 8) : kind === 'sphere' ? new THREE.SphereGeometry(.5, 8, 6) : new THREE.TorusGeometry(.5, .12, 6, 12));
    const key = color + ':' + emissive, mat = materials[key] || (materials[key] = new THREE.MeshStandardMaterial({ color, emissive, roughness: .88 }));
    const m = new THREE.Mesh(geo, mat); m.position.set(x + ox, y + oy, z + oz); m.scale.set(sx, sy, sz); m.rotation.y = rot; scene.add(m); return m;
  };
  const stone = 0x625f5a, dark = 0x383940, wood = 0x49372c, roof = 0x332b2a;
  if (type === 'village') {
    if (site.id === 'ironwake-market') return; // its stalls and houses are built as part of the enclosed castle town
    const houses = [[-8, -5, 1], [7, -7, .8], [-3, 9, .7], [12, 5, .62]];
    for (const [dx, dz, s] of houses) {
      add('box', wood, dx, 2.2 * s, dz, 5 * s, 4.4 * s, 4.6 * s); add('cone', roof, dx, 5.3 * s, dz, 4.3 * s, 2.4 * s, 4.2 * s, Math.PI / 4);
      colliders.push({ x: x + dx, z: z + dz, r: 3.5 * s });
    }
  } else if (type === 'bridge') {
    if (site.id === 'sable-bridge') {
      const deck = (heightAt(x, z - 10) + heightAt(x, z + 10)) * .5 + .18;
      add('box', 0x655d51, 0, deck - y - .4, 0, 32, .8, 9);
      for (const side of [-1, 1]) {
        add('box', 0x51483d, 0, deck - y + 1.05, side * 4.25, 32, 1.1, .42);
        for (const dx of [-14, -7, 0, 7, 14]) add('cylinder', 0x51483d, dx, deck - y + .65, side * 4.25, .42, 1.3, .42);
        for (let dx = -15; dx <= 15; dx += 2) colliders.push({ x: x + dx, z: z + side * 4.25, r: .38 });
      }
      for (const dx of [-8, 8]) add('cylinder', 0x51483d, dx, deck - y - 1.4, 0, 1, 3.2, 1);
    } else {
      add('box', 0x655d51, -5, .05, 0, 18, .65, 8);
      add('box', 0x51483d, -5, .95, -3.8, 18, 1.1, .4); add('box', 0x51483d, -5, .95, 3.8, 18, 1.1, .4);
      add('box', 0x51483d, 8, -1.2, 1.5, 10, .55, 6, .2);
      for (const dx of [-12, -6, 0]) add('cylinder', 0x51483d, dx, -.55, 0, .42, 1.2, .42);
    }
  } else if (type === 'camp') {
    for (const [dx, dz, c] of [[-5, -3, 0x705b49], [6, 3, 0x4a5551]]) { add('cone', c, dx, 2.1, dz, 3.3, 4.2, 3.3, Math.PI / 4); colliders.push({ x: x + dx, z: z + dz, r: 2.2 }); }
    add('sphere', 0xff7b32, 0, .55, 0, .65, .8, .65, 0, 0xff3a10); colliders.push({ x, z, r: 1.4 });
  } else if (type === 'watchtower') {
    add('cylinder', stone, 0, 9, 0, 5, 18, 5); add('cone', dark, 0, 19.2, 0, 6, 4.5, 6); add('torus', 0x927e61, 0, 10, 0, 5.4, .6, 5.4); colliders.push({ x, z, r: 4 });
  } else if (type === 'cave') {
    add('cone', 0x444447, -4, 5.5, 0, 8, 11, 7); add('cone', 0x515154, 4, 4.5, 1, 7, 9, 8); add('box', 0x080a0e, 0, 2.2, 2, 5, 4.4, .4); colliders.push({ x: x - 5, z, r: 3 }, { x: x + 5, z: z + 1, r: 3 });
  } else if (type === 'temple' || type === 'ruins') {
    add('box', stone, 0, .8, 0, 19, 1.6, 16);
    for (const [dx, dz] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) { add('cylinder', stone, dx, 4.5, dz, 1.4, 7.4, 1.4); if (type === 'ruins') add('box', dark, dx * .5, 8.1, dz, 7, .9, 1.2, .18); colliders.push({ x: x + dx, z: z + dz, r: .9 }); }
    add('box', type === 'ruins' ? 0x9c7443 : 0x756a59, 0, 2.2, 0, 2.2, 2.8, 2.2, 0, 0x201309);
  } else if (type === 'fortress') {
    for (const [dx, dz, sx, sz] of [[0, -12, 24, 3], [0, 12, 24, 3], [-12, 0, 3, 24], [12, 0, 3, 24]]) {
      add('box', stone, dx, 3.5, dz, sx, 7, sz);
      const len = Math.max(sx, sz), n = Math.ceil(len / 3), horizontal = sz === 3;
      for (let i = 0; i <= n; i++) { const q = -len / 2 + len * i / n; colliders.push({ x: x + dx + (horizontal ? q : 0), z: z + dz + (horizontal ? 0 : q), r: 1.65 }); }
    }
    for (const [dx, dz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { add('cylinder', dark, dx, 7, dz, 2.6, 14, 2.6); add('cone', stone, dx, 15, dz, 3, 3, 3); colliders.push({ x: x + dx, z: z + dz, r: 2.5 }); }
  } else if (type === 'pass') {
    for (let i = 0; i < 5; i++) { const side = i % 2 ? 1 : -1, dz = -18 + i * 9; add('cone', 0x54585b, side * (9 + i % 3), 10 + i % 3 * 2, dz, 10, 20 + i % 3 * 5, 8, .2); colliders.push({ x: x + side * 9, z: z + dz, r: 4 }); }
    add('box', 0x7a766b, 0, 14, 0, 24, 2.4, 3);
  }
}

export function buildWorld(scene) {
  scene.background = new THREE.Color(0x536570); scene.fog = new THREE.Fog(0x536570, 55, 235);
  const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x302820, .8); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6b0, 1.1); sun.position.set(-180, 210, -40); scene.add(sun);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.size + 260, WORLD.size + 260), new THREE.MeshStandardMaterial({ color: 0x132a39, roughness: .34, metalness: .12 })); sea.rotation.x = -Math.PI / 2; sea.position.y = WORLD.sea; scene.add(sea);

  const g = new THREE.PlaneGeometry(WORLD.size + 20, WORLD.size + 20, 360, 360); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = heightAt(x, z); p.setY(i, h);
    const c = blend(x, z).col, light = THREE.MathUtils.clamp(.82 + h * .0024, .62, 1.25);
    colors.push(c[0] * light, c[1] * light, c[2] * light);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96 })));
  for (const river of RIVERS) makeWaterRibbon(scene, river);
  for (const road of ROADS) makeRoadRibbon(scene, road);
  for (const lake of LAKES) { const water = new THREE.Mesh(new THREE.CircleGeometry(lake.r, 48), new THREE.MeshStandardMaterial({ color: 0x355f68, transparent: true, opacity: .82, roughness: .2, side: THREE.DoubleSide })); water.rotation.x = -Math.PI / 2; water.position.set(lake.x, lake.y, lake.z); scene.add(water); }

  const colliders = [], enemies = [], mats = {}, geos = {};
  const mk = (kind, color, x, y, z, sx = 1, sy = 1, sz = 1, emissive = 0, rot = 0) => {
    const geo = geos[kind] || (geos[kind] = kind === 'cone' ? new THREE.ConeGeometry(.5, 1, 6) : kind === 'cylinder' ? new THREE.CylinderGeometry(.5, .7, 1, 7) : kind === 'sphere' ? new THREE.SphereGeometry(.5, 8, 6) : kind === 'torus' ? new THREE.TorusGeometry(.5, .12, 6, 12) : new THREE.BoxGeometry(1, 1, 1));
    const key = color + ':' + emissive, mat = mats[key] || (mats[key] = new THREE.MeshStandardMaterial({ color, emissive, roughness: .9 }));
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = rot; scene.add(m); return m;
  };
  const instanced = !!(THREE.InstancedMesh && THREE.Object3D), batches = new Map();
  const scatter = (kind, color, x, y, z, sx = 1, sy = 1, sz = 1, emissive = 0, rot = 0) => {
    if (!instanced) return mk(kind, color, x, y, z, sx, sy, sz, emissive, rot);
    const key = kind + ':' + color + ':' + emissive; let batch = batches.get(key);
    if (!batch) batches.set(key, batch = { kind, color, emissive, rows: [] });
    batch.rows.push([x, y, z, sx, sy, sz, rot]);
  };

  // Region-specific silhouettes and vegetation. Sampling is seeded, avoids water, routes, sites, arenas, and every pillar sanctuary.
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const siteClear = (x, z) => LANDMARKS.some(l => Math.hypot(x - l.x, z - l.z) < (l.clear || 28));
  const routeClear = (x, z) => ROADS.some(r => lineDistance(x, z, r.points) < r.width * .5 + 5);
  for (const R of REGIONS) {
    const count = R.id === 'hollow' ? 26 : R.id === 'clock' ? 42 : 56;
    let placed = 0, tries = 0;
    while (placed < count && tries++ < count * 9) {
      const x = R.cx + (rnd() - .5) * R.r * 1.72, z = R.cz + (rnd() - .5) * R.r * 1.72;
      if (!insideLand(x, z) || regionAt(x, z) !== R || Math.hypot(x - CASTLE.x, z - CASTLE.z) < CASTLE.radius + 24 || distanceToCoast(x, z) < 13 || isSafeZone(x, z, 22) || siteClear(x, z) || routeClear(x, z) || RIVERS.some(r => lineDistance(x, z, r.points) < r.width * .5 + 8) || ARENAS.some(a => Math.hypot(x - a[0], z - a[1]) < a[2] + 12) || LAKES.some(l => Math.hypot(x - l.x, z - l.z) < l.r + 12)) continue;
      const y = heightAt(x, z), yaw = rnd() * 6.283, s = .72 + rnd() * .9;
      if (R.id === 'forest') { scatter('cylinder', 0x3a2922, x, y + 4 * s, z, .8 * s, 8 * s, .8 * s, 0, yaw); scatter('cone', 0x182e22, x, y + 9 * s, z, 5.8 * s, 11 * s, 5.8 * s, 0, yaw); if (placed % 4 === 0) scatter('sphere', 0xe3b65e, x + 1.3, y + 2.7 * s, z, .5, .5, .5, 0x88611e); }
      else if (R.id === 'marsh') { scatter('cylinder', 0x66804b, x, y + 1.8, z, .18, 3.6 * s, .18, 0, yaw); if (placed % 3 === 0) scatter('cone', 0x37463a, x, y + 4.5 * s, z, 2.3, 8 * s, 2.3, 0, yaw); }
      else if (R.id === 'glass') { scatter('cone', 0xc6d6c6, x, y + 3.8 * s, z, 1.5 * s, 7.6 * s, 1.5 * s, 0x29332c, yaw); scatter('cone', 0xa39a79, x + 2.4, y + .8, z - 1.4, 2.4, 1.6, 2.4, 0, yaw); }
      else if (R.id === 'monastery') { scatter('cylinder', 0x5b514a, x, y + 3.2 * s, z, .65 * s, 6.4 * s, .65 * s, 0, yaw); scatter('cone', 0xe1edf4, x, y + 7 * s, z, 3.5 * s, 7 * s, 3.5 * s, 0, yaw); }
      else if (R.id === 'highlands') { scatter('cone', 0x555b60, x, y + 5 * s, z, 4 * s, 10 * s, 3 * s, 0, yaw); if (placed % 3 === 0) scatter('box', 0x777a78, x + 3, y + 1, z + 2, 3, 2, 4, 0, yaw); }
      else if (R.id === 'clock') { scatter('cylinder', 0x8b7047, x, y + 3.5 * s, z, .9, 7 * s, .9, 0, yaw); if (placed % 2 === 0) scatter('torus', 0xb08a40, x, y + 6.5 * s, z, 1.7, .5, 1.7, 0, yaw); }
      else if (R.id === 'cinder') { scatter('cone', 0x302b2c, x, y + 4.6 * s, z, 3.6 * s, 9.2 * s, 3.6 * s, 0x42160b, yaw); if (placed % 4 === 0) scatter('box', 0x8e4227, x + 2, y + .3, z, 2.6, .6, .7, 0x581b0e, yaw); }
      else if (R.id === 'ash') { scatter('cylinder', 0x77734c, x, y + .55 * s, z, .12 * s, 1.1 * s, .12 * s, 0, yaw); if (placed % 4 === 0) scatter('cone', 0x55524a, x + 1, y + 1.4 * s, z, 1.1 * s, 2.8 * s, 1.2 * s, 0, yaw); }
      else { scatter('cylinder', 0x403a34, x, y + 2.4 * s, z, .5 * s, 4.8 * s, .6 * s, 0, yaw); if (placed % 3 === 0) scatter('cone', 0x302d2a, x + 1, y + 5.2 * s, z, 2.6 * s, 5.4 * s, 2.6 * s, 0, yaw); }
      if (placed % 2 === 0) colliders.push({ x, z, r: R.id === 'glass' || R.id === 'highlands' ? 1.3 : .9 });
      placed++;
    }
  }
  if (instanced) for (const b of batches.values()) {
    const geo = geos[b.kind] || (geos[b.kind] = b.kind === 'cone' ? new THREE.ConeGeometry(.5, 1, 6) : b.kind === 'cylinder' ? new THREE.CylinderGeometry(.5, .7, 1, 7) : b.kind === 'sphere' ? new THREE.SphereGeometry(.5, 8, 6) : b.kind === 'torus' ? new THREE.TorusGeometry(.5, .12, 6, 12) : new THREE.BoxGeometry(1, 1, 1));
    const key = b.color + ':' + b.emissive, mat = mats[key] || (mats[key] = new THREE.MeshStandardMaterial({ color: b.color, emissive: b.emissive, roughness: .9 }));
    const mesh = new THREE.InstancedMesh(geo, mat, b.rows.length), proxy = new THREE.Object3D();
    b.rows.forEach((v, i) => { proxy.position.set(v[0], v[1], v[2]); proxy.scale.set(v[3], v[4], v[5]); proxy.rotation.y = v[6]; proxy.updateMatrix(); mesh.setMatrixAt(i, proxy.matrix); });
    mesh.instanceMatrix.needsUpdate = true; scene.add(mesh);
  }

  const structureMats = {}, structureGeos = {};
  for (const site of LANDMARKS) buildLandmark(scene, colliders, site, structureMats, structureGeos);

  // Enemy squads gather at sites and on dangerous approaches, never inside the pillar sanctuaries.
  const spawnEnemy = (name, x, z, opts) => {
    if (!insideLand(x, z) || Math.hypot(x - CASTLE.x, z - CASTLE.z) < CASTLE.radius + 16 || isSafeZone(x, z, 45) || ARENAS.some(a => Math.hypot(x - a[0], z - a[1]) < a[2] + 8)) return;
    enemies.push(new Enemy(scene, name, x, z, opts));
  };
  for (let ri = 0; ri < REGIONS.length; ri++) {
    const R = REGIONS[ri], kinds = R.enemies;
    for (let n = 0; n < (R.id === 'hollow' ? 0 : 4); n++) {
      let found = false;
      for (let tries = 0; tries < 18 && !found; tries++) {
        const a = rnd() * Math.PI * 2, d = R.r * (.46 + rnd() * .32), x = R.cx + Math.cos(a) * d, z = R.cz + Math.sin(a) * d;
        if (insideLand(x, z) && Math.hypot(x - CASTLE.x, z - CASTLE.z) > CASTLE.radius + 16 && regionAt(x, z) === R && !isSafeZone(x, z, 45) && !siteClear(x, z) && !ARENAS.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + 10)) { spawnEnemy(kinds[(n + ri) % kinds.length], x, z); found = true; }
      }
    }
  }
  for (const site of LANDMARKS) {
    if (site.group && !isSafeZone(site.x, site.z, 45)) site.group.forEach((name, i) => spawnEnemy(name, site.x + (i - (site.group.length - 1) / 2) * 8, site.z + (i % 2 ? 7 : -7)));
    if (site.elite && !isSafeZone(site.x, site.z, 45)) spawnEnemy(site.elite, site.x + 15, site.z + 9, { elite: true, title: 'Ashbound ' + site.elite, scale: 1.3 });
  }

  // The smith's anvil sits outside his house along the town's south lane.
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1), new THREE.MeshStandardMaterial({ color: 0x333840, metalness: .28 })); anvil.position.set(40, heightAt(40, -352) + .6, -352); scene.add(anvil); colliders.push({ x: 40, z: -352, r: 1.2 });

  const world = { colliders, enemies, smith: { x: 40, z: -352 }, sun, hemi, safeZones: BEACONS, landmarks: LANDMARKS, waterLevel: WORLD.sea };
  world.inSafeZone = (x, z, padding = 0) => isSafeZone(x, z, padding);
  world.update = dt => {
    const player = world.player;
    for (const e of enemies) {
      if (!player || e.isBoss) { e.update(dt, world); continue; }
      const far = Math.hypot(e.pos.x - player.pos.x, e.pos.z - player.pos.z) > 185;
      if (e.alive) e.mesh.visible = !far;
      if (far && e.s === 'idle') continue;
      e.update(dt, world);
    }
  };
  return world;
}

// Keep the player on the irregular continent (or inside the separate tutorial dungeon).
export function clampWorld(pos) {
  if (inSecretDungeon(pos.x, pos.z)) { pos.x = Math.max(SECRET_DUNGEON.x - SECRET_DUNGEON.hx + 1, Math.min(SECRET_DUNGEON.x + SECRET_DUNGEON.hx - 1, pos.x)); pos.z = Math.max(SECRET_DUNGEON.z - SECRET_DUNGEON.hz + 1, Math.min(SECRET_DUNGEON.z + SECRET_DUNGEON.hz - 1, pos.z)); return; }
  if (inDungeon(pos.x, pos.z)) { pos.x = Math.max(DUNGEON.x - DUNGEON.hx + 1, Math.min(DUNGEON.x + DUNGEON.hx - 1, pos.x)); pos.z = Math.max(DUNGEON.z - DUNGEON.hz + 1, Math.min(DUNGEON.z + DUNGEON.hz - 1, pos.z)); return; }
  if (insideLand(pos.x, pos.z)) return;
  let qx = 0, qz = 0, best = Infinity;
  for (let i = 0; i < LAND_POLYGON.length; i++) {
    const a = LAND_POLYGON[i], b = LAND_POLYGON[(i + 1) % LAND_POLYGON.length], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((pos.x - a[0]) * dx + (pos.z - a[1]) * dz) / (dx * dx + dz * dz)));
    const x = a[0] + dx * t, z = a[1] + dz * t, d = Math.hypot(pos.x - x, pos.z - z);
    if (d < best) { best = d; qx = x; qz = z; }
  }
  const len = Math.hypot(qx, qz) || 1;
  qx -= qx / len * 7; qz -= qz / len * 7;
  for (let i = 0; i < 12 && !insideLand(qx, qz); i++) { qx *= .97; qz *= .97; }
  pos.x = qx; pos.z = qz;
}
