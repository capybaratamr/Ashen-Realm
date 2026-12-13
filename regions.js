// Shared world map data. The continent runs south-to-north, with the keep on its southern cape.
import { REGION_LORE } from './lore.js';

export const WORLD = { min: -470, max: 470, size: 940, grid: 94, sea: -10 };
export const CASTLE = { x: 0, z: -355, radius: 100 };
export const START = { x: 0, z: -210 };
export const EXIT = { x: 0, z: -325 };
export const MAP_REVEAL_RADIUS = 58;

// A deliberately uneven coastline: a southern cape, western bays, and an eastern headland.
export const LAND_POLYGON = [
  [-80, -456], [8, -468], [92, -446], [148, -405], [229, -381], [292, -326],
  [337, -259], [390, -220], [422, -151], [393, -78], [444, 7], [420, 81],
  [382, 151], [333, 191], [315, 264], [250, 337], [190, 396], [112, 438],
  [32, 421], [-44, 447], [-127, 410], [-208, 379], [-295, 340], [-369, 280],
  [-393, 198], [-432, 126], [-402, 49], [-448, -32], [-411, -111], [-366, -198],
  [-337, -286], [-259, -356], [-208, -421], [-128, -454]
];

export const REGIONS = [
  { id: 'hollow', name: 'Hollow Keep', cx: 0, cz: -350, r: 205, col: [.30, .35, .27], sky: 0x727b84, fog: 210, amp: .9, enemies: ['Husk Soldier'], lore: 'The last walled refuge faces a sea of ash.' },
  { id: 'ash', name: 'Ashen Reach', cx: 0, cz: -70, r: 205, col: [.48, .43, .34], sky: 0x9a8876, fog: 235, amp: 1.15, enemies: ['Husk Soldier', 'Ember Wretch'], lore: 'Old roads vanish beneath the grey fall.' },
  { id: 'forest', name: 'Lantern Forest', cx: -225, cz: -72, r: 205, col: [.16, .27, .20], sky: 0x435b58, fog: 120, amp: 1.1, enemies: ['Lantern Stalker', 'Marsh Hag', 'Frost Shade'], lore: 'Each lantern holds a name. Do not blow one out.' },
  { id: 'marsh', name: 'Sunken Salt Marsh', cx: 245, cz: -24, r: 200, col: [.20, .36, .34], sky: 0x66847c, fog: 105, amp: .45, enemies: ['Marsh Hag', 'Tide Brute', 'Husk Soldier'], lore: 'Brine seeps from the old tideworks. The low water is poisoned.' },
  { id: 'glass', name: 'Glass Desert', cx: 326, cz: -166, r: 190, col: [.72, .65, .46], sky: 0xb7a778, fog: 260, amp: .42, enemies: ['Glass Wisp', 'Ember Wretch', 'Cog Sentinel'], lore: 'The dunes ring like glass beneath a dim, red sun.' },
  { id: 'clock', name: 'Clockwork Ruin City', cx: 116, cz: 145, r: 195, col: [.47, .36, .25], sky: 0x857465, fog: 205, amp: .8, enemies: ['Cog Sentinel', 'Ember Wretch', 'Husk Soldier'], lore: 'Brass districts tick beneath a sky that has forgotten time.' },
  { id: 'highlands', name: 'Shattered Highlands', cx: -258, cz: 200, r: 205, col: [.38, .40, .40], sky: 0x74828a, fog: 145, amp: 1.55, enemies: ['Tide Brute', 'Husk Soldier', 'Lantern Stalker'], lore: 'Broken ridges divide the old kingdom into narrow passes.' },
  { id: 'monastery', name: 'Frozen Monastery', cx: -51, cz: 354, r: 185, col: [.72, .82, .91], sky: 0x9fb4cc, fog: 130, amp: 1.3, enemies: ['Frost Shade', 'Bell Acolyte', 'Husk Soldier'], lore: 'Bell-ringers prayed here until the cold answered.' },
  { id: 'cinder', name: 'Cinder March', cx: 244, cz: 324, r: 185, col: [.40, .25, .20], sky: 0x815b51, fog: 190, amp: 1.2, enemies: ['Ember Wretch', 'Tide Brute', 'Lantern Stalker'], lore: 'Warmth survives only in cracks beneath the black stone.' }
];

export const BEACONS = [
  { id: 'hollow', name: 'Hollow Beacon', x: -15, z: -311, region: 'hollow', major: true, safe: 66 },
  { id: 'ash-reach', name: 'Ashen Reach Beacon', x: 7, z: -188, region: 'ash', major: true, safe: 68 },
  { id: 'lantern-wood', name: 'Lantern Forest Beacon', x: -220, z: -78, region: 'forest', major: true, safe: 68 },
  { id: 'salt-marsh', name: 'Sunken Salt Marsh Beacon', x: 245, z: -24, region: 'marsh', major: true, safe: 68 },
  { id: 'glass-desert', name: 'Glass Desert Beacon', x: 370, z: -205, region: 'glass', major: true, safe: 68 },
  { id: 'clockwork-city', name: 'Clockwork Ruin City Beacon', x: 190, z: 145, region: 'clock', major: true, safe: 68 },
  { id: 'shattered-heights', name: 'Shattered Heights Beacon', x: -240, z: 170, region: 'highlands', major: true, safe: 68 },
  { id: 'frozen-monastery', name: 'Frozen Monastery Beacon', x: -51, z: 354, region: 'monastery', major: true, safe: 68 },
  { id: 'cinder-march', name: 'Cinder March Beacon', x: 200, z: 375, region: 'cinder', major: true, safe: 68 },
  { id: 'sable-ford', name: 'Sable Ford', x: 38, z: -64, region: 'ash', safe: 62 },
  { id: 'westwatch', name: 'Westwatch Camp', x: -105, z: 6, region: 'forest', safe: 62 },
  { id: 'drowned-causeway', name: 'Drowned Causeway', x: 166, z: -113, region: 'marsh', safe: 62 },
  { id: 'cairn-pass', name: 'Cairn Pass', x: -150, z: 101, region: 'highlands', safe: 62 },
  { id: 'starless-chapel', name: 'Starless Chapel', x: 24, z: 37, region: 'ash', safe: 62 },
  { id: 'frostfall-trail', name: 'Frostfall Trail', x: -105, z: 248, region: 'monastery', safe: 62 },
  { id: 'old-waterworks', name: 'Old Waterworks', x: 176, z: 82, region: 'marsh', safe: 62 },
  { id: 'ember-quarry', name: 'Ember Quarry', x: 145, z: 300, region: 'cinder', safe: 62 },
  { id: 'sea-watch', name: 'Sea Watch', x: -344, z: 92, region: 'highlands', safe: 62 }
];
export const REQUIRED_BEACONS = BEACONS.filter(b => b.major).map(b => b.name);
export const isSafeZone = (x, z, padding = 0) => BEACONS.some(b => Math.hypot(x - b.x, z - b.z) <= b.safe + padding);

// Landmark records drive the map, environment structures, discovery notes, and tucked-away supplies.
export const LANDMARKS = [
  { id: 'ironwake-market', name: 'Ironwake Market', region: 'hollow', type: 'village', x: 6, z: -327, discovery: 42, cache: 1, clear: 40, note: 'The stalls still face the road. Every price board has been scraped clean.' },
  { id: 'sable-bridge', name: 'Sable Bridge', region: 'ash', type: 'bridge', x: 25, z: -78, walkable: true, discovery: 34, note: 'A stone span crosses the dark river. The old toll bell has no clapper.' },
  { id: 'pilgrim-camp', name: 'Pilgrim Camp', region: 'ash', type: 'camp', x: 84, z: -126, discovery: 34, cache: 1, group: ['Husk Soldier', 'Ember Wretch'], note: 'Cold cookfires and a line of bootprints end at the riverbank.' },
  { id: 'mourners-chapel', name: 'Mourners’ Chapel', region: 'ash', type: 'temple', x: -103, z: -163, discovery: 38, cache: 1, objective: 'Relight the chapel brazier', note: 'Names have been carved into every step, then crossed out one by one.' },
  { id: 'mosswake', name: 'Mosswake Village', region: 'forest', type: 'village', x: -254, z: -62, discovery: 40, cache: 1, group: ['Lantern Stalker', 'Marsh Hag'], note: 'The doors are barred from the inside. Lanterns still burn in empty windows.' },
  { id: 'blackbriar-watch', name: 'Blackbriar Watch', region: 'forest', type: 'watchtower', x: -326, z: 24, discovery: 38, group: ['Lantern Stalker'], note: 'The lookout points inland, toward a threat that never came from the sea.' },
  { id: 'rootgate-cave', name: 'Rootgate Cave', region: 'forest', type: 'cave', x: -160, z: 70, discovery: 36, cache: 1, group: ['Frost Shade'], note: 'Roots have grown through the ceiling and wrapped around an iron door.' },
  { id: 'sunken-stead', name: 'Sunken Stead', region: 'marsh', type: 'village', x: 253, z: -52, discovery: 40, cache: 1, group: ['Marsh Hag', 'Tide Brute'], note: 'Only the upper floors remain above the brine. A child’s height marks end underwater.' },
  { id: 'brinewatch', name: 'Brinewatch Tower', region: 'marsh', type: 'watchtower', x: 356, z: 34, discovery: 36, group: ['Tide Brute'], note: 'A signal mirror faces the mainland, its silver clouded by salt.' },
  { id: 'saltcrypt', name: 'Salt Crypt', region: 'marsh', type: 'cave', x: 193, z: -120, discovery: 36, cache: 1, elite: 'Tide Brute', note: 'The sealed stones are etched with tide heights, not names.' },
  { id: 'clockwork-ward', name: 'Clockwork Ward', region: 'clock', type: 'ruins', x: 91, z: 160, discovery: 40, cache: 1, group: ['Cog Sentinel', 'Ember Wretch'], note: 'The district clock is stopped between the hour of the flood and the hour of the fire.' },
  { id: 'gearfort', name: 'Gearfort', region: 'clock', type: 'fortress', x: 210, z: 184, discovery: 40, cache: 1, elite: 'Cog Sentinel', note: 'The gate turns when the wind blows, but opens for no living hand.' },
  { id: 'glassward', name: 'Glassward Shrine', region: 'glass', type: 'temple', x: 333, z: -184, discovery: 38, cache: 1, note: 'The altar has melted into the floor. Its shadow still stands upright.' },
  { id: 'mirage-crossing', name: 'Mirage Crossing', region: 'glass', type: 'bridge', x: 389, z: -100, discovery: 32, group: ['Glass Wisp'], note: 'A bridge ends halfway across a dry ravine; the far half lies below.' },
  { id: 'ashvein-camp', name: 'Ashvein Camp', region: 'glass', type: 'camp', x: 340, z: -235, discovery: 35, cache: 1, group: ['Ember Wretch', 'Glass Wisp'], note: 'The tents are made from banners taken from three different armies.' },
  { id: 'cairn-pass', name: 'Cairn Pass', region: 'highlands', type: 'pass', x: -329, z: 171, discovery: 40, group: ['Tide Brute', 'Husk Soldier'], note: 'Stone cairns mark the safe path. Every fallen marker points away from the summit.' },
  { id: 'winter-monastery', name: 'Winter Monastery', region: 'monastery', type: 'temple', x: -54, z: 361, discovery: 42, cache: 1, elite: 'Bell Acolyte', note: 'The bell rope has frozen solid. Beneath it, the floor is warm.' },
  { id: 'frostwatch', name: 'Frostwatch', region: 'monastery', type: 'watchtower', x: -146, z: 292, discovery: 36, group: ['Frost Shade', 'Bell Acolyte'], note: 'The tower’s final log records a dawn that never arrived.' },
  { id: 'cinderhold-outpost', name: 'Cinderhold Outpost', region: 'cinder', type: 'fortress', x: 270, z: 341, discovery: 40, cache: 1, elite: 'Ember Wretch', note: 'The blackened shields face north. The tracks leading away are bare-footed.' },
  { id: 'emberfall-quarry', name: 'Emberfall Quarry', region: 'cinder', type: 'cave', x: 190, z: 258, discovery: 36, cache: 1, group: ['Ember Wretch', 'Tide Brute'], note: 'The miners cut a staircase down into a seam of light.' },
  { id: 'deep-vault', name: 'The Deep Vault', region: 'highlands', type: 'cave', x: -252, z: 302, discovery: 38, cache: 1, elite: 'Tide Brute', note: 'The vault door is open. The dust inside has never been disturbed.' },
  { id: 'northstar-observatory', name: 'Northstar Observatory', region: 'monastery', type: 'ruins', x: 45, z: 405, discovery: 42, objective: 'Open the observatory gate', note: 'Every brass lens is aimed at a different empty patch of sky.' }
];

export const RIVERS = [
  { id: 'sable', width: 13, points: [[-36, 425], [-75, 330], [-27, 240], [-74, 151], [-30, 61], [28, -29], [23, -118], [91, -218], [76, -330], [118, -456]] },
  { id: 'west-tributary', width: 7, points: [[-385, 103], [-300, 75], [-218, 40], [-142, 3], [-73, 19], [-30, 61]] }
];
// Ancient packed-earth routes connect the southern keep to the interior, with branches toward the coast and high passes.
export const ROADS = [
  { id: 'kings-road', width: 7, points: [[-12, -286], [-4, -230], [-12, -180], [-34, -132], [8, -93], [25, -78], [41, -58], [30, -12], [6, 42], [-55, 91], [-111, 145], [-133, 212], [-105, 274], [-52, 322]] },
  { id: 'salt-road', width: 5, points: [[41, -58], [100, -46], [153, -21], [211, -10], [271, 7], [329, 24]] },
  { id: 'cairn-road', width: 5, points: [[-55, 91], [-126, 82], [-205, 112], [-271, 148], [-329, 171], [-345, 222]] },
  { id: 'winter-road', width: 5, points: [[-111, 145], [-174, 211], [-160, 277], [-104, 326], [-52, 354]] },
  { id: 'cinder-road', width: 5, points: [[30, -12], [94, 44], [152, 102], [208, 174], [244, 243], [270, 296]] }
];
export const LAKES = [{ id: 'brine-lake', x: 276, z: 0, r: 43, y: -3.5 }];

export const ARENAS = [
  [0, -410, 32], [365, -20, 38], [80, 210, 40], [260, -260, 40],
  [-180, 350, 40], [250, 260, 40], [-345, -100, 38], [-330, 240, 40], [80, 420, 46]
];

export const DUNGEON = { x: 600, z: 600, hx: 70, hz: 40 };
export const SECRET_DUNGEON = { x: 820, z: 600, hx: 50, hz: 32 };
export const inSecretDungeon = (x, z) => Math.abs(x - SECRET_DUNGEON.x) < SECRET_DUNGEON.hx && Math.abs(z - SECRET_DUNGEON.z) < SECRET_DUNGEON.hz;
export const inDungeon = (x, z) => (Math.abs(x - DUNGEON.x) < DUNGEON.hx && Math.abs(z - DUNGEON.z) < DUNGEON.hz) || inSecretDungeon(x, z);
export const DUNGEON_REGION = { id: 'dungeon', name: 'Castle Dungeon', cx: DUNGEON.x, cz: DUNGEON.z, r: 70, col: [.2, .2, .22], sky: 0x0b0a09, fog: 48, fogNear: 8, amp: 0, enemies: [], lore: 'Cold stone, and older cries.' };
const SEA_REGION = { id: 'sea', name: 'Open Sea', cx: 0, cz: 0, r: 1, col: [.08, .14, .20], sky: 0x405866, fog: 360, amp: 0, enemies: [], lore: '' };

export function insideLand(x, z) {
  let hit = false;
  for (let i = 0, j = LAND_POLYGON.length - 1; i < LAND_POLYGON.length; j = i++) {
    const [xi, zi] = LAND_POLYGON[i], [xj, zj] = LAND_POLYGON[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

export function distanceToCoast(x, z) {
  let best = Infinity;
  for (let i = 0; i < LAND_POLYGON.length; i++) {
    const a = LAND_POLYGON[i], b = LAND_POLYGON[(i + 1) % LAND_POLYGON.length], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - (a[0] + dx * t), z - (a[1] + dz * t)));
  }
  return insideLand(x, z) ? best : -best;
}

function regionScore(r, x, z) {
  const d = Math.hypot((x - r.cx) * (r.wide || 1), z - r.cz) / r.r;
  return d + .027 * Math.sin(x * .013 + r.cx * .03) * Math.cos(z * .011 - r.cz * .02) + .014 * Math.sin((x + z) * .022);
}
export function regionAt(x, z) {
  if (inDungeon(x, z)) return DUNGEON_REGION;
  if (!insideLand(x, z)) return SEA_REGION;
  if (Math.hypot(x - CASTLE.x, z - CASTLE.z) <= CASTLE.radius + 55) return REGIONS[0];
  let best = REGIONS[0], score = Infinity;
  for (const r of REGIONS) { const d = regionScore(r, x, z); if (d < score) { score = d; best = r; } }
  return best;
}
export function blend(x, z) {
  if (!insideLand(x, z)) return { col: SEA_REGION.col, amp: 0 };
  const w = REGIONS.map(r => Math.exp(-Math.pow(regionScore(r, x, z), 2) * 1.5));
  let sum = 0, amp = 0; const col = [0, 0, 0];
  for (let n = 0; n < REGIONS.length; n++) { const r = REGIONS[n], k = w[n]; sum += k; amp += r.amp * k; for (let c = 0; c < 3; c++) col[c] += r.col[c] * k; }
  return { col: col.map(v => v / sum), amp: amp / sum };
}

export function mapCellIndex(x, z) {
  const ix = Math.floor((x - WORLD.min) / WORLD.size * WORLD.grid), iz = Math.floor((z - WORLD.min) / WORLD.size * WORLD.grid);
  return ix < 0 || iz < 0 || ix >= WORLD.grid || iz >= WORLD.grid ? -1 : iz * WORLD.grid + ix;
}
export function isExplored(p, x, z) { const i = mapCellIndex(x, z); return i >= 0 && !!p.exploredCells?.[i]; }
export function exploreArea(p, x, z, radius = MAP_REVEAL_RADIUS) {
  if (inDungeon(x, z)) return false;
  if (!Array.isArray(p.exploredCells)) p.exploredCells = [];
  if (!Array.isArray(p.discoveredLandmarks)) p.discoveredLandmarks = [];
  const cell = WORLD.size / WORLD.grid, loX = Math.max(0, Math.floor((x - radius - WORLD.min) / cell)), hiX = Math.min(WORLD.grid - 1, Math.floor((x + radius - WORLD.min) / cell));
  const loZ = Math.max(0, Math.floor((z - radius - WORLD.min) / cell)), hiZ = Math.min(WORLD.grid - 1, Math.floor((z + radius - WORLD.min) / cell));
  let changed = false;
  for (let iz = loZ; iz <= hiZ; iz++) for (let ix = loX; ix <= hiX; ix++) {
    const cx = WORLD.min + (ix + .5) * cell, cz = WORLD.min + (iz + .5) * cell;
    if (Math.hypot(cx - x, cz - z) > radius || !insideLand(cx, cz)) continue;
    const i = iz * WORLD.grid + ix; if (!p.exploredCells[i]) { p.exploredCells[i] = 1; changed = true; }
  }
  for (const l of LANDMARKS) if (Math.hypot(l.x - x, l.z - z) <= (l.discovery || 36) && !p.discoveredLandmarks.includes(l.id)) { p.discoveredLandmarks.push(l.id); changed = true; }
  for (const b of BEACONS) if (Math.hypot(b.x - x, b.z - z) <= 44 && !p.discoveredLandmarks.includes('beacon:' + b.id)) { p.discoveredLandmarks.push('beacon:' + b.id); changed = true; }
  return changed;
}

export function migrateLegacyPosition(x, z) {
  if (inDungeon(x, z)) return [x, z];
  const old = [
    ['hollow', 0, 0], ['marsh', 100, 0], ['clock', 31, 95], ['glass', -81, 59],
    ['monastery', -81, -59], ['forest', 31, -95]
  ];
  let pick = old[0], best = Infinity;
  for (const q of old) { const d = Math.hypot(x - q[1], z - q[2]); if (d < best) { best = d; pick = q; } }
  const r = REGIONS.find(q => q.id === pick[0]);
  return [r.cx + (x - pick[1]) * 1.7, r.cz + (z - pick[2]) * 1.7];
}

for (const r of REGIONS) r.lore = REGION_LORE[r.id] || r.lore;
