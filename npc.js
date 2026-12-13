// The Mysterious Man: meets you outside the dungeon, gives you a permanent horse, and teaches the leveling pillars.
// Placeholder model (the final one comes from Hunyuan3D, key 'npc:man'). All his words live in lore.js (MAN_NAME, MAN_LINES).
import * as THREE from 'three';
import { buildMan } from './models.js';
import { heightAt } from './world.js';
import { ModelSlot } from './charmodel.js';
import { MAN_NAME, MAN_LINES } from './lore.js';
import { EXIT } from './regions.js';
const MX = EXIT.x + 7, MZ = EXIT.z + 7, ACTS = { 'horse:0': 'horse', 'pillar:1': 'level' }; // which line triggers the gifts
export class Man {
  constructor(p, w, ui, extras, dialogue, sound) {
    Object.assign(this, { p, w, ui, extras, dialogue, sound }); const m = buildMan(); this.mesh = m.group; this.mesh.position.set(MX, heightAt(MX, MZ), MZ); this.mesh.visible = false; w.scene.add(this.mesh); this.pos = this.mesh.position; w.colliders.push({ x: MX, z: MZ, r: .7 });
    this.slot = new ModelSlot(this, 'npc:man', [m.body]);
    extras.things.push({ k: 'act', x: MX, z: MZ, r: 3, prompt: () => 'Press G to talk', enabled: () => p.dungeonDone && p.manMet && !dialogue.active, action: () => this.talk('again') });
  }
  lines(key) { return MAN_LINES[key].map((t, i) => ({ who: MAN_NAME, t, act: ACTS[key + ':' + i] })); }
  talk(key) {
    const lines = key === 'meet' ? [...this.lines('greet'), ...this.lines('horse'), ...this.lines('pillar')] : this.lines(key);
    this.dialogue.start(lines, l => this.act(l.act), () => { if (key === 'meet') this.p.manMet = true; });
  }
  act(name) {
    const p = this.p, say = (t, c) => this.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 2.4, 0)), t, c || '#ffd27a');
    if (name === 'horse') {
      const firstGift = !p.horse;
      p.horse = true;
      if (!this.extras.horsePlaced) this.extras.placeHorse(MX + 2.6, MZ + 1);
      if (firstGift) { if (this.sound) this.sound.sfx('whistle'); say('The horse is yours. Press Y to call her.'); }
    } else if (name === 'level') {
      const firstLesson = !p.levelTaught;
      if (!p.keyItems.includes('kindling')) p.keyItems.push('kindling');
      if (firstLesson) { p.levelTaught = true; p.motes += 200; }
      say(firstLesson ? 'The Kindling Stone is yours. +200 ashmotes. You can now level up at pillars.' : 'Use the Kindling Stone at a pillar to level up.');
    }
  }
  update(dt) {
    const p = this.p, near = Math.hypot(p.pos.x - MX, p.pos.z - MZ); this.mesh.visible = p.dungeonDone;
    if (this.mesh.visible) { const a = Math.atan2(p.pos.x - MX, p.pos.z - MZ); this.mesh.rotation.y += Math.atan2(Math.sin(a - this.mesh.rotation.y), Math.cos(a - this.mesh.rotation.y)) * Math.min(1, dt * 4); }
    this.slot.poll(this.w.ctx.assets); if (this.slot.active) { this.slot.update(dt); this.slot.play('idle'); }
    if (p.dungeonDone && !p.manMet && !this.dialogue.active && !this.ui.menu && !p.cutscene && !p.dead && near < 18) this.talk('meet'); // he approaches you as you climb out
  }
}
