// Melee enemies. State machine: idle/chase -> windup (telegraph) -> strike -> recover; also stagger and parried (riposte window).
import * as THREE from 'three';
import { heightAt, walkHeightAt } from './world.js';
import { Status } from './combat.js';
import { buildEnemy } from './models.js';
import { ModelSlot } from './charmodel.js';
import { pushOut } from './util.js';
import { rollDrop } from './loot.js';
import { isSafeZone } from './regions.js';
const V = new THREE.Vector3(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const KINDS = {
  'Husk Soldier': { col: 0x8a5a3c, hp: 90, type: 'physical', amt: 14, poise: 40, status: ['bleed', 40], res: {} },
  'Ember Wretch': { col: 0xc4541c, hp: 70, type: 'fire', amt: 12, poise: 25, status: null, res: { fire: .6, magic: -.2 } },
  'Marsh Hag': { flee: 1, col: 0x4f7a3a, hp: 80, type: 'physical', amt: 10, poise: 30, status: ['poison', 45], res: { holy: -.3 } },
  'Frost Shade': { flee: 1, col: 0x8fc4e0, hp: 75, type: 'magic', amt: 12, poise: 30, status: ['frost', 45], res: { fire: -.4, magic: .5 } },
  'Tide Brute': { spd: 2.4, col: 0x3a5a66, hp: 140, type: 'physical', amt: 22, poise: 80, status: null, res: { fire: -.2 } },
  'Cog Sentinel': { col: 0x9a7a3a, hp: 100, type: 'lightning', amt: 16, poise: 70, status: null, res: { lightning: .5, physical: .2 } },
  'Glass Wisp': { spd: 5, flee: 1, col: 0xcfeaf0, hp: 55, type: 'magic', amt: 10, poise: 15, status: ['bleed', 30], res: { magic: .5 } },
  'Bell Acolyte': { col: 0xb8c8e8, hp: 85, type: 'holy', amt: 13, poise: 35, status: ['frost', 30], res: { holy: .5, fire: -.3 } },
  'Lantern Stalker': { spd: 4.2, col: 0x3a5a3a, hp: 80, type: 'fire', amt: 14, poise: 30, status: ['poison', 30], res: { fire: .5 } },
  // Ring Stayers hold their post (stay), chase only within their leash, and each weapon has its own tempo. All leave lootable bodies.
  'Ring Stayer (Sword)': { look: 'Ring Stayer', weapon: 'sword', stay: 1, leash: 18, aggro: 11, lootable: 1, col: 0x2a2a30, hp: 70, type: 'physical', amt: 11, poise: 30, status: null, res: {}, wind: .65, reach: 3, stop: 2.1, rec: .8, cdt: 1.3 },
  'Ring Stayer (Axe)': { look: 'Ring Stayer', weapon: 'axe', stay: 1, leash: 18, aggro: 11, lootable: 1, col: 0x35302a, hp: 95, type: 'physical', amt: 20, poise: 60, status: ['bleed', 25], res: {}, wind: 1.05, reach: 3.2, stop: 2.3, rec: 1.1, cdt: 1.6, spd: 2.8 },
  'Ring Stayer (Spear)': { look: 'Ring Stayer', weapon: 'spear', stay: 1, leash: 18, aggro: 12, lootable: 1, col: 0x2a3036, hp: 75, type: 'physical', amt: 12, poise: 35, status: null, res: {}, wind: .8, reach: 4.6, stop: 3.6, rec: .9, cdt: 1.4, lunge: 3.2 }
};
export class Enemy {
  constructor(scene, name, x, z, options = {}) {
    const base = KINDS[name], k = this.k = options.elite ? { ...base, hp: Math.round(base.hp * 2.5), amt: Math.round(base.amt * 1.35), poise: Math.round(base.poise * 1.5), spd: (base.spd || 3.2) * 1.12 } : base;
    this.name = options.title || name; this.isEnemy = true; this.isMiniBoss = !!options.elite; this.res = k.res;
    this.maxHp = this.hp = k.hp; this.maxPoise = this.poise = k.poise; this.poiseT = 0; this.slow = 1; this.status = new Status(this);
    this.home = new THREE.Vector3(x, heightAt(x, z), z); this.s = 'idle'; this.t = 0; this.cd = 1; this.flash = 0; this.dead = 0; this.speed = k.spd || 3.2; this.aggro = k.aggro || 16;
    this.mat = new THREE.MeshStandardMaterial({ color: k.col }); const m = buildEnemy(k.look || name, this.mat, { weapon: k.weapon }); this.mesh = m.group; if (options.scale) this.mesh.scale.setScalar(options.scale); this.arm = m.arm; this.legs = m.legs; this.ph = 0; this.noAggro = 0; this.corpse = false; this.looted = false; this.slot = new ModelSlot(this, 'enemy:' + name, [m.body, ...m.legs]); this.mesh.position.copy(this.home); scene.add(this.mesh); this.pos = this.mesh.position;
  }
  get alive() { return this.hp > 0; }
  set(s) { this.s = s; this.t = 0; }
  onStagger() { if (this.alive) this.set('stagger'); }
  takeDamage(d) {
    this.hp -= d; this.flash = .12; if (this.hp > 0) return;
    this.dead = 1e9; // stays dead until the player rests at a pillar
    if (this.k.lootable) { this.corpse = true; this.looted = false; this.mesh.rotation.z = 1.5; this.mesh.position.y = heightAt(this.pos.x, this.pos.z) + .3; return; } // leaves a body to loot
    this.mesh.visible = false; if (this.pw) { const r = Math.round(this.maxHp * .8); this.pw.motes += r; this.ctx.ui.damage(this.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), '+' + r + ' motes', '#ffd27a'); rollDrop(this.pw, this.ctx, this.maxHp >= 100); }
  }
  loot(p, ctx) { // G on a body: motes + a drop roll
    if (!this.corpse || this.looted) return false; this.looted = true; const r = Math.round(this.maxHp * .8); p.motes += r; p.looted = (p.looted || 0) + 1;
    ctx.ui.damage(this.pos.clone().add(new THREE.Vector3(0, 2, 0)), 'Looted: +' + r + ' motes', '#ffd27a'); rollDrop(p, ctx, this.maxHp >= 100); return true;
  }
  statusHurt(n, c) { if (!this.alive) return; this.takeDamage(n); this.ctx.ui.damage(this.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), n, '#' + c.toString(16).padStart(6, '0')); }
  update(dt, w) {
    this.ctx = w.ctx; const p = this.pw = w.player;
    const fh = this.flash > 0 ? 0xffffff : this.s === 'windup' ? 0x661100 : 0; if (this.flash > 0) this.flash -= dt; this.mat.emissive.setHex(fh); this.slot.flash(fh);
    if (!this.alive) { // respawn after a delay
      if ((this.dead -= dt) <= 0) { this.hp = this.maxHp; this.poise = this.maxPoise; this.mesh.visible = true; this.pos.copy(this.home); this.status.reset(); this.set('idle'); }
      return;
    }
    this.status.update(dt); dt *= this.slow; // frost slows the whole AI
    if ((this.poiseT -= dt) <= 0) this.poise = Math.min(this.maxPoise, this.poise + 12 * dt);
    this.cd -= dt; this.t += dt;
    const d = V.subVectors(p.pos, this.pos); d.y = 0; const dist = d.length();
    const sanctuary = (w.inSafeZone && w.inSafeZone(p.pos.x, p.pos.z)) || isSafeZone(p.pos.x, p.pos.z);
    if (sanctuary) {
      this.aggro = this.k.aggro || 16; this.noAggro = Math.max(this.noAggro, .25);
      if (['chase', 'windup', 'strike', 'recover', 'stagger', 'parried'].includes(this.s)) this.set('return');
    } else if (this.aggro > (this.k.aggro || 16) && dist > 60) this.aggro = this.k.aggro || 16; // pack-alert aggro expires once the player is far away
    const face = () => { this.mesh.rotation.y += wrap(Math.atan2(d.x, d.z) - this.mesh.rotation.y) * Math.min(1, dt * 8); };
    switch (this.s) {
      case 'return': {
        const back = V.subVectors(this.home, this.pos).setY(0), homeDist = back.length();
        if (homeDist < 1.2) this.set('idle');
        else { back.normalize(); this.mesh.rotation.y = Math.atan2(back.x, back.z); this.pos.addScaledVector(back, this.speed * dt); }
        break;
      }
      case 'idle': case 'chase':
        if (p.dead || dist > this.aggro || (this.noAggro > 0 && (this.noAggro -= dt) > 0)) { // idle: patrol around home (stationary enemies hold their post)
          this.s = 'idle'; if (this.k.stay) { V.subVectors(this.home, this.pos).setY(0); if (V.length() > 1) { this.mesh.rotation.y = Math.atan2(V.x, V.z); this.pos.addScaledVector(V.normalize(), this.speed * .8 * dt); } break; }
          if (!this.pt) this.pt = this.home.clone(); if (this.t % 5 < dt) this.pt.set(this.home.x + (Math.random() - .5) * 12, 0, this.home.z + (Math.random() - .5) * 12);
          V.subVectors(this.pt, this.pos).setY(0); if (V.length() > 1) { this.mesh.rotation.y = Math.atan2(V.x, V.z); this.pos.addScaledVector(V.normalize(), 1.2 * dt); } break;
        }
        if (this.k.flee && this.hp < this.maxHp * .25) { d.negate().normalize(); this.mesh.rotation.y = Math.atan2(d.x, d.z); this.pos.addScaledVector(d, this.speed * 1.1 * dt); break; } // wounded enemies flee
        if (!sanctuary && this.s === 'idle') for (const o of w.enemies) if (o !== this && o.alive && o.s === 'idle' && o.pos.distanceTo(this.pos) < (this.k.stay ? 9 : 14)) o.aggro = o.k.stay ? 14 : 28; // pack alert: neighbours join in, but can't pull a camp across a pillar's safe perimeter
        if (this.k.leash && Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > this.k.leash) { this.noAggro = 4; this.s = 'idle'; break; } // too far from its post: go back
        this.s = 'chase'; face();
        if (dist > (this.k.stop || 2.3)) { d.normalize(); this.pos.addScaledVector(d, this.speed * dt); } else if (this.cd <= 0) this.set('windup');
        break;
      case 'windup': face(); if (this.t > (this.k.wind || .7)) { this.set('strike'); if (dist < (this.k.reach || 3.2)) p.receive(this, { amt: this.k.amt * (1 + .5 * (p.ng || 0)) * (w.diff || 1), type: this.k.type, poise: 25, status: this.k.status }, w.ctx); } break; // .7s telegraph
      case 'strike': if (this.k.lunge) { const yy = this.mesh.rotation.y; this.pos.x += Math.sin(yy) * this.k.lunge / .15 * dt; this.pos.z += Math.cos(yy) * this.k.lunge / .15 * dt; } if (this.t > .15) this.set('recover'); break;
      case 'recover': if (this.t > (this.k.rec || .7)) { this.cd = this.k.cdt || 1.2; this.set('chase'); } break;
      case 'stagger': if (this.t > 1.2) this.set('chase'); break;
      case 'parried': if (this.t > 2.5) this.set('chase'); break; // riposte window
    }
    pushOut(this.pos, w.colliders, .5); // enemies respect walls and props
    this.pos.y = walkHeightAt(this.pos.x, this.pos.z);
    this.ph += dt * (this.s === 'chase' ? 9 : 0); this.legs[0].rotation.x = Math.sin(this.ph) * .7; this.legs[1].rotation.x = -Math.sin(this.ph) * .7; // walk cycle
    this.slot.poll(this.ctx.assets); if (this.slot.active) { this.slot.update(dt); const c = { windup: 'windup', strike: 'strike', recover: 'recover', stagger: 'stagger', parried: 'stagger', chase: 'walk' }[this.s] || 'idle'; if (!this.slot.play(c, { once: c !== 'walk' && c !== 'idle' })) this.slot.play('idle'); }
    this.arm.rotation.x = this.s === 'windup' ? -2 : this.s === 'strike' ? .6 : -.3;
  }
}
