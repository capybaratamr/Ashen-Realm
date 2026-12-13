// Onboarding + world feedback: lore intro, step-by-step tutorial, objective, region banners, day/night, HUD info panel, minimap, help (H).
import * as THREE from 'three';
import { WORLD, REQUIRED_BEACONS, LANDMARKS, ROADS, isExplored, regionAt, exploreArea } from './regions.js';
import { isTyping } from './util.js';
import { INTRO as LORE } from './lore.js'; // story text lives in lore.js
const CONTROLS = 'WASD move · Mouse camera · Shift sprint · Space roll/backstep · F jump\nLeft click attack/combo · E or Ctrl + hold Left click = charged heavy (slower, hits harder) · Right click guard (raise just before a hit to parry, then left click = riposte)\nQ lock-on · R switch target · 1/2 weapon · C weapon skill\nT cast spell (hold for some) · Z next spell · M memorize spells\nV Crimson flask (heal) · B Cerulean flask (FP) · G rest at a beacon (armor, flasks, fast travel)\nY call / mount / dismount your horse · N full map · G open chests / pull levers (hit suspicious walls) · P save/load · H help · K skip tutorial · Esc pause/settings';
const STEPS = [
  { t: 'You wake in a cold, dark cell. Move with W A S D and look with the mouse.', done: g => g.moved > 5 },
  { t: 'Something in the wall looks loose. Walk up to the glowing stone and press G.', done: g => g.p.keyItems.includes('cell_key') },
  { t: 'Go to the cell door and press G to unlock it.', done: g => g.p.opened.includes('cell') },
  { t: 'The guards took your gear. Look for it in the room north of the corridor, and press G at the chests.', done: g => g.p.kitTaken },
  { t: 'Hold SHIFT while moving to sprint. The green bar is stamina: sprinting, attacking and rolling spend it.', done: g => g.seen.sprint },
  { t: 'Click the LEFT mouse button to attack. Click again quickly for a combo. (Ctrl + hold Left click: a slower charged strike that hits harder.)', done: g => g.seen.attack },
  { t: 'Press SPACE while moving to roll. You are invulnerable for part of the roll.', done: g => g.seen.roll },
  { t: 'Ring Stayers guard the room ahead. Press Q to lock on to the nearest enemy.', done: g => g.seen.lock },
  { t: 'Hold RIGHT mouse to guard. Raise it just before a strike lands to parry, then left-click to riposte!', done: g => g.seen.guard },
  { t: 'Defeat the guards. Each raises its weapon and glows before striking: roll, guard or parry. They stay near their posts.', done: g => g.w.enemies.filter(e => e.dungeon).every(e => !e.alive) },
  { t: 'Stand over a fallen guard and press G to loot them.', done: g => (g.p.looted || 0) > 0 },
  { t: 'Press V to drink your Crimson Flask. The red bar is health; the blue bar is focus (FP, flask on B).', done: g => g.seen.drink },
  { t: 'Climb the stairs at the end of the dungeon to escape.', done: g => g.p.dungeonDone },
  { t: 'Someone is waiting outside. Walk up to the stranger and listen (Enter, Space or a click continues).', done: g => g.p.manMet },
  { t: 'Press Y to call your horse, walk up to her and press Y again to mount. Press Y once more to climb down.', done: g => g.seen.horse },
  { t: 'Walk to the glowing pillar in the courtyard and press G to rest there.', done: g => g.p.litBeacons.includes('Hollow Beacon') },
  { t: 'Spend your ashmotes: click + beside an attribute to level up. Close the menu with G when you are done.', done: g => g.p.level > 1 }
];
export class Guide {
  constructor(p, w, ui) {
    this.p = p; this.w = w; this.ui = ui; this.seen = {}; this.moved = 0; this.lx = p.pos.x; this.lz = p.pos.z; this.time = .3; this.it = 0; this.exploreT = 0; this.open = false; this.tc = new THREE.Color();
    const mk = (css, tag = 'div') => { const e = document.createElement(tag); e.style.cssText = 'position:fixed;font-family:Georgia,serif;color:#e8dcc0;pointer-events:none;z-index:4;' + css; e.className = 'gui'; document.body.appendChild(e); return e; };
    this.info = mk('right:18px;top:16px;text-align:right;font-size:14px;text-shadow:0 0 4px #000;line-height:1.5;max-width:340px');
    this.prompt = mk('left:50%;bottom:130px;transform:translateX(-50%);text-align:center;font-size:20px;text-shadow:0 0 6px #000;background:#0008;padding:8px 18px;border:1px solid #ffffff22;max-width:70%');
    this.banner = mk('left:0;right:0;top:26%;text-align:center;font-size:44px;letter-spacing:4px;text-shadow:0 0 12px #000;opacity:0;transition:opacity 1s');
    this.map = mk('right:18px;bottom:18px;border:1px solid #ffffff44;background:#0008', 'canvas'); this.map.width = this.map.height = 150;
    if (!Array.isArray(p.exploredCells)) p.exploredCells = [];
    if (!Array.isArray(p.discoveredLandmarks)) p.discoveredLandmarks = [];
    if (!p.exploredCells.some(Boolean)) exploreArea(p, p.pos.x, p.pos.z, 82);
    this.over = mk('inset:0;background:#05070cf2;display:none;overflow:auto;padding:5% 12%;font-size:17px;line-height:1.6'); Object.assign(this.over.style, { pointerEvents: 'auto', zIndex: 8 });
    addEventListener('keydown', e => {
      if (isTyping(e)) return; if ((e.code === 'Enter' || e.code === 'KeyH') && this.open) this.hide(); else if (e.code === 'KeyH' && !ui.menu) this.show(false); else if (e.code === 'KeyK') p.tut = STEPS.length;
    });
    let seenIntro = false; try { seenIntro = localStorage.getItem('ashenrealm.intro'); } catch { } if (!seenIntro) this.show(true);
  }
  objective() { const n = REQUIRED_BEACONS.filter(name => this.p.litBeacons.includes(name)).length; if (!this.p.dungeonDone) return 'Escape the dungeon beneath the castle.'; if (!this.p.bossesDown.includes('gate')) return this.p.opened.includes('throne-gate') ? 'Enter the throne hall and defeat Pargillion, the Soot.' : 'Explore Ironwake Market, then find the sealed throne gate inside Hollow Keep. Press G to challenge Pargillion.'; return this.p.tut < STEPS.length ? 'Learn the basics (follow the prompts at the bottom).' : n < REQUIRED_BEACONS.length ? `Find the regional pillars: ${n}/${REQUIRED_BEACONS.length} lit. Explore north from Hollow Keep and follow the roads, river crossings, and passes.` : 'All regional pillars are lit. The observatory gate far to the north is open: face the Fallen Astronomer.'; }
  show(first) { this.open = true; this.ui.menu = true; document.exitPointerLock(); this.over.style.display = 'block'; this.over.innerHTML = `<h1 style="letter-spacing:6px">ASHEN REALM</h1><p>${LORE}</p><h3>Your goal</h3><p>${this.objective()}</p><h3>Controls</h3><pre style="font-family:inherit;white-space:pre-wrap">${CONTROLS}</pre><p><b>Press Enter${first ? '' : ' or H'} to ${first ? 'begin' : 'close'}, then click the game to capture the mouse.</b></p>`; }
  hide() { this.open = false; this.ui.menu = false; this.over.style.display = 'none'; try { localStorage.setItem('ashenrealm.intro', '1'); } catch { } }
  update(dt, rig) {
    const p = this.p, w = this.w, st = p.tut || 0; this.seen[p.state] = true; if (rig.target) this.seen.lock = true; if (p.mounted) this.seen.horse = true; if (p.onGround && Math.hypot(p.vel.x, p.vel.z) > 5.5) this.seen.sprint = true;
    this.moved += Math.hypot(p.pos.x - this.lx, p.pos.z - this.lz); this.lx = p.pos.x; this.lz = p.pos.z;
    const s = STEPS[st]; if (s && !this.open && s.done(this)) { p.tut = st + 1; this.seen = {}; this.moved = 0; }
    this.prompt.style.display = s ? 'block' : 'none'; if (s) this.prompt.innerHTML = `Tutorial ${st + 1}/${STEPS.length}<br>${s.t}<br><small style="opacity:.6">K skips the tutorial · H help</small>`;
    const R = regionAt(p.pos.x, p.pos.z);
    if (R.id !== 'sea' && R !== this.reg) { this.reg = R; if (w.ctx.sound) w.ctx.sound.ambient(R.id); if (!p.discovered.includes(R.id)) p.discovered.push(R.id); this.banner.innerHTML = `${R.name}<div style="font-size:18px;letter-spacing:1px;margin-top:8px">${R.lore}</div>`; this.banner.style.opacity = 1; clearTimeout(this.bt); this.bt = setTimeout(() => this.banner.style.opacity = 0, 4000); }
    if (R.id !== 'dungeon' && R.id !== 'sea' && (this.exploreT -= dt) <= 0) { this.exploreT = .3; exploreArea(p, p.pos.x, p.pos.z); }
    this.time += dt / 480; const day = R.id === 'dungeon' ? .6 : Math.sin(this.time * 6.283) * .5 + .5; // 8-minute day/night cycle
    const dk = R.id === 'dungeon' ? .55 : (w.darkness ? .12 : 1); w.sun.intensity = (.15 + day) * dk; w.hemi.intensity = (.25 + day * .6) * dk; if (R.id === 'dungeon') { w.sun.intensity = .08; w.hemi.intensity = .55; } /* underground: ambient only, no 'sunlight' through the ceiling */ this.tc.set(R.sky).multiplyScalar((.2 + .8 * day) * dk);
    const bg = w.scene.background; bg.lerp(this.tc, Math.min(1, dt * .8)); w.scene.fog.color.copy(bg); const fg = w.scene.fog, fk = Math.min(1, dt * .8); fg.far += ((w.darkness ? 18 : R.fog) - fg.far) * fk; fg.near += ((w.darkness ? 3 : (R.fogNear ?? 40)) - fg.near) * fk; fg.near = Math.min(fg.near, fg.far - 1); // near must stay below far, or the whole scene fogs out (this was why the dungeon was nearly black)
    if ((this.it -= dt) <= 0) { this.it = .25; this.info.innerHTML = `Ashmotes <b>${p.motes}</b>${p.keyItems.includes('kindling') ? ' · Level ' + p.level : ''}<br>Crimson Flask ${p.flask[0]}/${p.flaskMax[0]} (V) · Cerulean ${p.flask[1]}/${p.flaskMax[1]} (B)<br>Load ${Math.round(p.ratio * 100)}% ${p.tierName}<br><b>${R.name}</b><br><i>${this.objective()}</i>${p.lost ? '<br><span style="color:#ffd27a">Your lost motes glow where you fell.</span>' : ''}`; }
    const c = this.map.getContext('2d'), size = c.canvas.width, range = 135, scale = size / (range * 2), cell = WORLD.size / WORLD.grid; c.fillStyle = '#09131c'; c.fillRect(0, 0, size, size);
    for (let iz = 0; iz < WORLD.grid; iz++) for (let ix = 0; ix < WORLD.grid; ix++) {
      if (!p.exploredCells[iz * WORLD.grid + ix]) continue;
      const x = WORLD.min + (ix + .5) * cell, z = WORLD.min + (iz + .5) * cell, dx = x - p.pos.x, dz = z - p.pos.z;
      if (Math.abs(dx) > range + cell || Math.abs(dz) > range + cell) continue;
      const r = regionAt(x, z); if (r.id === 'sea') continue; const rgb = r.col.map(v => Math.round(v * 255)); c.fillStyle = `rgb(${rgb.join(',')})`;
      c.fillRect(size / 2 + dx * scale - cell * scale / 2, size / 2 - dz * scale - cell * scale / 2, cell * scale + .5, cell * scale + .5);
    }
    const mx = x => size / 2 + (x - p.pos.x) * scale, mz = z => size / 2 - (z - p.pos.z) * scale;
    c.strokeStyle = '#baa17c'; c.lineWidth = 1.2;
    for (const road of ROADS) { c.beginPath(); let drawing = false;
      for (let i = 0; i < road.points.length - 1; i++) { const a = road.points[i], b = road.points[i + 1], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9));
        for (let j = 0; j <= n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
          if (Math.abs(x - p.pos.x) < range && Math.abs(z - p.pos.z) < range && isExplored(p, x, z)) { if (!drawing) c.moveTo(mx(x), mz(z)); else c.lineTo(mx(x), mz(z)); drawing = true; } else drawing = false;
        }
      }
      c.stroke();
    }
    for (const l of LANDMARKS) if ((p.discoveredLandmarks || []).includes(l.id) && Math.hypot(l.x - p.pos.x, l.z - p.pos.z) < range) { c.fillStyle = l.objective ? '#ffd27a' : '#e8dcc0'; c.fillRect(mx(l.x) - 2, mz(l.z) - 2, 4, 4); }
    for (const b of w.beacons) if ((p.discoveredLandmarks || []).includes('beacon:' + b.id) && Math.hypot(b.x - p.pos.x, b.z - p.pos.z) < range) { c.fillStyle = p.litBeacons.includes(b.name) ? '#ffb347' : '#d2d8da'; c.fillRect(mx(b.x) - 2, mz(b.z) - 2, 4, 4); }
    c.fillStyle = c.strokeStyle = '#fff'; c.beginPath(); c.arc(size / 2, size / 2, 3, 0, 6.283); c.fill(); c.beginPath(); c.moveTo(size / 2, size / 2); c.lineTo(size / 2 + Math.sin(p.face) * 9, size / 2 - Math.cos(p.face) * 9); c.stroke();
  }
}
