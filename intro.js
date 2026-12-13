// Intro cinematic, played once after class selection: the player walks toward the castle, a Ring Stayer knocks them out, fade to the
// castle dungeon. Real-time scripted (the game is paused during it). There is no skip: it only plays for a save that has not seen it.
import * as THREE from 'three';
import { buildEnemy } from './models.js';
import { heightAt } from './world.js';
import { wIndex } from './loot.js';
import { START, CASTLE } from './regions.js';
const MEET = 8.3, RAISE = 9.4, HIT = 10.4, PUSH = 11.3, FADEOUT = 13.2, SWITCH = 14.4, END = 16.4;
export class Intro {
  constructor(p, w, ui, rig, sound) {
    Object.assign(this, { p, w, ui, rig, sound, active: false, dungeon: null, guard: null, t0: 0, last: 0, stepT: 0, gph: 0, moved: false, hit: false, flashT: -1 });
    const mk = css => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;pointer-events:none;' + css; document.body.appendChild(e); return e; };
    this.fadeEl = mk('inset:0;background:#000;opacity:0;z-index:16'); this.top = mk('left:0;right:0;top:0;height:11vh;background:#000;display:none;z-index:15'); this.bot = mk('left:0;right:0;bottom:0;height:11vh;background:#000;display:none;z-index:15');
  }
  get t() { return (performance.now() - this.t0) / 1000; }
  advance(s) { this.t0 -= s * 1000; } // test hook: jump the clock
  flash() { this.flashT = performance.now(); this.fadeEl.style.opacity = 1; } // black-to-clear fade after a teleport
  update() {
    const p = this.p;
    if (!this.active) {
      if (this.flashT > 0) { const k = (performance.now() - this.flashT) / 1200; this.fadeEl.style.opacity = Math.max(0, 1 - k); if (k >= 1) this.flashT = -1; }
      if (p.cls && !p.introDone && !this.ui.menu) this.start(); return;
    }
    this.tick();
  }
  start() {
    const p = this.p; this.active = true; this.t0 = performance.now(); this.last = performance.now(); this.moved = false; this.hit = false; this.ui.menu = true; p.cutscene = true; document.body.classList.add('cinematic'); document.exitPointerLock();
    this.top.style.display = this.bot.style.display = 'block'; p.state = 'free'; p.fallAng = 0; p.onGround = true; p.pos.set(START.x, heightAt(START.x, START.z), START.z); p.face = Math.PI; p.vel.set(0, 0, 0);
    this.guard = buildEnemy('Ring Stayer', new THREE.MeshStandardMaterial({ color: 0x2a2a30 }), { weapon: 'sword' }); this.guard.group.visible = false; this.guard.group.position.set(CASTLE.x, heightAt(CASTLE.x, CASTLE.z + 105), CASTLE.z + 105); this.w.scene.add(this.guard.group);
    if (this.sound) { this.sound.sfx('sting'); this.sound.ambient('hollow'); }
  }
  tick() {
    const t = this.t, p = this.p, g = this.guard, now = performance.now(), dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
    const tw = Math.min(t, MEET), pz = START.z - 2.6 * tw, gz = CASTLE.z + 105 + 2.2 * Math.max(0, tw - 4);
    if (t < SWITCH) {
      const walking = t < MEET; p.pos.set(START.x, heightAt(START.x, pz), pz); p.vel.set(0, 0, walking ? -2.6 : 0); p.face = Math.PI; p.onGround = true;
      if (walking) { p.walk(dt); if ((this.stepT -= dt) <= 0) { this.stepT = .5; if (this.sound) this.sound.sfx('step'); } }
      if (g) {
        g.group.position.set(CASTLE.x, heightAt(CASTLE.x, gz), gz); g.group.visible = t >= 3.5; this.gph += dt * (t >= 4 && t < MEET ? 8 : 0); g.legs[0].rotation.x = Math.sin(this.gph) * .6; g.legs[1].rotation.x = -Math.sin(this.gph) * .6;
        g.arm.rotation.x = t >= HIT ? .6 : t >= RAISE ? -2.2 : -.3; // wind-up, then the blow
      }
      if (!this.hit && t >= HIT) { this.hit = true; const c = this.w.ctx; if (this.sound) { this.sound.sfx('hit'); this.sound.sfx('boom'); } c.fx.shake = .7; c.particles.burst(new THREE.Vector3(0, p.pos.y + 1.5, p.pos.z), 0xffffff, 24, 5); }
      p.fallAng = t >= HIT ? Math.min(1.45, (t - HIT) * 3) : 0;
      let pos, look;
      if (t < 4.2) { pos = new THREE.Vector3(START.x - 24 + 2.5 * t, 9, START.z + 12); look = new THREE.Vector3(START.x, 8, START.z - 36); } // wide establishing shot
      else if (t < MEET) { pos = new THREE.Vector3(1.8, p.pos.y + 2.6, p.pos.z + 6); look = new THREE.Vector3(0, p.pos.y + 1.5, p.pos.z - 8); } // tracking behind the player
      else if (t < PUSH) { pos = new THREE.Vector3(-1.6, p.pos.y + 1.2, p.pos.z + 2.4); look = new THREE.Vector3(0, p.pos.y + 1.6, gz); } // face-off
      else { const k = Math.min(1, (t - PUSH) / 1.9); pos = new THREE.Vector3(-1 + .7 * k, p.pos.y + 2 - 1.2 * k, p.pos.z + 3 - 1.8 * k); look = new THREE.Vector3(0, p.pos.y + .3, p.pos.z); } // slow push-in on the fallen player
      this.rig.cine = { pos, look };
    } else {
      if (!this.moved) { // the guards take the gear; the player wakes up in the dungeon
        this.moved = true; if (g) { this.w.scene.remove(g.group); this.guard = null; } p.fallAng = 0; p.ownW = [wIndex('Bare Fists')]; p.wi = p.ownW[0]; p.armorIdx = 0; p.ownA = []; p.kitTaken = false; p.blade.scale.z = p.def.rng; p.introDone = true; this.dungeon.enter();
      }
      const k = Math.min(1, (t - SWITCH) / 2); this.rig.cine = { pos: new THREE.Vector3(p.pos.x + .5, p.pos.y + .35 + 1.4 * k, p.pos.z), look: new THREE.Vector3(p.pos.x + 4, p.pos.y + 1.4, p.pos.z) };
    }
    this.fadeEl.style.opacity = t < .8 ? 1 - t / .8 : t < FADEOUT ? 0 : t < SWITCH ? (t - FADEOUT) / (SWITCH - FADEOUT) : Math.max(0, 1 - (t - SWITCH) / 2);
    if (t >= END) this.finish();
  }
  finish() { const p = this.p; this.active = false; this.ui.menu = false; p.cutscene = false; p.fallAng = 0; document.body.classList.remove('cinematic'); this.top.style.display = this.bot.style.display = 'none'; this.rig.cine = null; this.fadeEl.style.opacity = 0; }
}
