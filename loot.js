// Item ownership: you start with only your class's kit. Everything else is found: chests, bosses, strong enemies, chance drops (quests arrive with Phase 9).
import * as THREE from 'three';
import { WEAPONS } from './items.js';
import { ARMOR, SLOTS, pieceName } from './armor.js';
import { SPELLS, SPELL_BY_ID } from './magic.js';
export const wIndex = name => WEAPONS.findIndex(w => w.name === name);
export const RESERVED = ['w:Anvilfall Hammer', 'w:Cinderlash', 'w:Bulwark Door', 'w:Gale Pike', 'w:Bare Fists', 'w:Death', 's:familiar', 's:hound', 's:renew', 's:aegis']; // reserved for Pargillion's guaranteed drop or quest rewards
export function pool(p) { // everything the player does not own yet (and that is not quest-reserved)
  const out = [];
  for (const w of WEAPONS) if (!p.ownW.includes(wIndex(w.name)) && !RESERVED.includes('w:' + w.name)) out.push('w:' + w.name);
  for (const s of SPELLS) if (!p.ownS.includes(s.id) && !RESERVED.includes('s:' + s.id)) out.push('s:' + s.id);
  for (const a of ARMOR.slice(1)) for (const sl of SLOTS) if (!p.ownA.includes(a.id + ':' + sl)) out.push('a:' + a.id + ':' + sl); // armor drops one piece at a time
  return out;
}
export function grant(p, ctx, code) { // code: 'w:Weapon Name', 's:spellid' or 'a:setid:slot'; duplicates turn into motes
  const id = code.slice(2); let txt; const dup = () => { p.motes += 400; txt = 'Duplicate: +400 motes'; };
  if (code[0] === 'w') { const i = wIndex(id); if (p.ownW.includes(i)) dup(); else { p.ownW.push(i); txt = 'New weapon: ' + id; } }
  else if (code[0] === 'a') { if (p.ownA.includes(id)) dup(); else { p.ownA.push(id); const [set, sl] = id.split(':'); txt = 'New armor: ' + pieceName(set, sl); } }
  else if (p.ownS.includes(id)) dup(); else { p.ownS.push(id); txt = 'New spell: ' + SPELL_BY_ID[id].n; }
  ctx.ui.damage(p.pos.clone().add(new THREE.Vector3(0, 3.4, 0)), txt, '#ffe9a0');
}
export function chestItem(p, ctx) { // pick a category first (35% weapon, 25% spell, 40% armor piece), then an item in it
  const pl = pool(p); if (!pl.length) { p.motes += 500; return; } const by = { w: pl.filter(c => c[0] === 'w'), s: pl.filter(c => c[0] === 's'), a: pl.filter(c => c[0] === 'a') }, wt = { w: .35, s: .25, a: .4 }, ks = ['w', 's', 'a'].filter(k => by[k].length);
  let r = Math.random() * ks.reduce((t, k) => t + wt[k], 0), pick = ks[ks.length - 1]; for (const k of ks) { if ((r -= wt[k]) <= 0) { pick = k; break; } } grant(p, ctx, by[pick][Math.floor(Math.random() * by[pick].length)]);
}
export function rollDrop(p, ctx, strong) { if (Math.random() < (strong ? .15 : .04)) chestItem(p, ctx); } // 4% from normal enemies, 15% from strong ones
