// Armor: 13 sets x 4 slots (head, chest, hands, legs), each with a simple placeholder model. Equipment is per slot:
// p.equip = { head, chest, hands, legs }, each holding a set id or null. An unarmored character shows NO armor at all.
// Final art will come from Hunyuan3D as GLB; the slot structure here is what those models will plug into.
import * as THREE from 'three';
export const SLOTS = ['head', 'chest', 'hands', 'legs'], SHARE = { head: .15, chest: .4, hands: .15, legs: .3 }, SLOT_LABEL = { head: 'Head', chest: 'Chest', hands: 'Hands', legs: 'Legs' };
const S = (id, name, col, trim, st, w, def, poise, x = {}) => ({ id, name, col, trim, st, w, def, poise, ...x }); // st = [head, chest, hands, legs] styles; w/def/poise are whole-set totals
export const ARMOR = [ // indices 0-5 are stable (older code and saves use them); 6-13 are the eight class sets
  S('bare', 'Bare Skin', 0x9a7a60, 0, [0, 0, 0, 0], 0, 0, 0),
  S('rags', "Wanderer's Rags", 0x6a5a48, 0x3a3228, ['hood', 'rags', 'wrap', 'pants'], 2, .03, 0),
  S('warden', 'Warden Leathers', 0x7a5a3a, 0x3a2a1a, ['cap', 'leather', 'glove', 'boots'], 7, .12, 6),
  S('gilt', 'Gilt Mail', 0xb8a060, 0x6a5a30, ['helm', 'plate', 'gaunt', 'greaves'], 14, .22, 16),
  S('cinder', 'Cinderplate', 0x5a3a3a, 0xc4541c, ['horned', 'plate', 'gaunt', 'greaves'], 24, .32, 30),
  S('colossus', 'Colossus Harness', 0x4a5058, 0x2a2e34, ['bucket', 'harness', 'gaunt', 'greaves'], 38, .42, 50),
  S('oath', 'Oathsworn Plate', 0x8a94a8, 0x8a1c24, ['helm', 'plate', 'gaunt', 'greaves'], 14, .22, 16, { plume: 0x8a1c24, cape: 0x7a1c24 }), // Knight
  S('silk', 'Silkblade Leathers', 0x2a2a34, 0xa01820, ['band', 'leather', 'glove', 'boots'], 7, .12, 6), // Duelist
  S('ironhide', 'Ironhide Harness', 0x5a4a3a, 0x8a8a8a, ['horned', 'harness', 'wrap', 'greaves'], 16, .26, 22), // Brute
  S('star', 'Starweave Robes', 0x2a3a8a, 0xd8c050, ['hood', 'robe', 'wrap', 'pants'], 2, .04, 0), // Sorcerer
  S('vesper', 'Vesper Vestments', 0xe8e0d0, 0xc8a24a, ['circlet', 'robe', 'glove', 'pants'], 5, .10, 4), // Cleric
  S('hunter', "Hunter's Garb", 0x4a6a3a, 0x2a3a22, ['hood', 'coat', 'glove', 'boots'], 6, .11, 4, { cape: 0x3a5a2a }), // Ranger
  S('moon', 'Moonthread Wraps', 0xb0b8d8, 0x6a70a0, ['band', 'wraps', 'wrap', 'pants'], 2, .04, 0), // Dancer
  S('trav', "Traveler's Coat", 0x6a4a30, 0x3a2a1a, ['cap', 'coat', 'glove', 'boots'], 7, .12, 6) // Wayfarer
];
const LABEL = { hood: 'Hood', cap: 'Cap', helm: 'Helm', horned: 'Horned Helm', bucket: 'Great Helm', circlet: 'Circlet', band: 'Headband', rags: 'Rags', leather: 'Jerkin', plate: 'Cuirass', harness: 'Harness', robe: 'Robe', coat: 'Coat', wraps: 'Wraps', wrap: 'Wraps', glove: 'Gloves', gaunt: 'Gauntlets', pants: 'Trousers', boots: 'Boots', greaves: 'Greaves' };
const METAL = new Set(['helm', 'horned', 'bucket', 'plate', 'gaunt', 'greaves', 'harness']);
export const armorIndexOf = id => (id == null ? 0 : Math.max(0, ARMOR.findIndex(a => a.id === id)));
export const piecesOfSet = id => (id === 'bare' ? [] : SLOTS.map(s => id + ':' + s)); // ownership codes look like 'gilt:chest'
export function pieceName(setId, slot) { const a = ARMOR.find(x => x.id === setId); return a ? `${a.name.split(' ')[0]} ${LABEL[a.st[SLOTS.indexOf(slot)]]}` : '?'; }
export function pieceStats(setId, slot) { const a = ARMOR.find(x => x.id === setId), k = SHARE[slot]; return a ? { w: a.w * k, def: a.def * k, poise: a.poise * k } : { w: 0, def: 0, poise: 0 }; }
export function armorStats(equip) { const t = { n: 'Custom', w: 0, def: 0, poise: 0 }; for (const s of SLOTS) if (equip[s]) { const v = pieceStats(equip[s], s); t.w += v.w; t.def += v.def; t.poise += v.poise; } return t; }
export function equipSet(p, i) { const a = ARMOR[i]; for (const s of SLOTS) p.equip[s] = !a || i === 0 ? null : a.id; } // wear a whole set (0 = nothing)
export function buildPiece(slot, setId) { // simple placeholder geometry for one worn piece; positions are relative to the slot anchor on the model
  const a = ARMOR.find(x => x.id === setId), g = new THREE.Group(); if (!a) return g; const st = a.st[SLOTS.indexOf(slot)]; if (!st) return g;
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: METAL.has(st) ? .5 : .05 }), main = mat(a.col), trim = mat(a.trim || a.col), glow = new THREE.MeshBasicMaterial({ color: 0xffb347 }), dark = new THREE.MeshBasicMaterial({ color: 0x0a0a0c });
  const B = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; }, Sp = (r, m, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m); o.position.set(x, y, z); g.add(o); return o; };
  const Co = (r, h, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), m); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); return o; };
  switch (st) {
    case 'hood': Sp(.3, main, 0, .02, -.03); B(.4, .5, .1, trim, 0, -.2, -.26); break;
    case 'cap': B(.46, .14, .46, trim, 0, .2, 0); B(.54, .04, .54, main, 0, .13, 0); break;
    case 'helm': case 'horned': Sp(.27, main, 0, .02, 0); B(.3, .06, .1, glow, 0, .03, .22); if (a.plume) Co(.08, .4, mat(a.plume), 0, .34, -.05); if (st === 'horned') { Co(.06, .35, trim, .22, .3, 0, -.5); Co(.06, .35, trim, -.22, .3, 0, .5); } break;
    case 'bucket': B(.54, .58, .54, main, 0, .02, 0); B(.34, .05, .1, dark, 0, .05, .28); B(.56, .06, .56, trim, 0, .3, 0); break;
    case 'circlet': { const o = new THREE.Mesh(new THREE.TorusGeometry(.24, .025, 6, 14), trim); o.position.set(0, .14, 0); o.rotation.x = Math.PI / 2; g.add(o); B(.06, .1, .06, trim, 0, .18, .24); break; }
    case 'band': B(.46, .07, .46, trim, 0, .1, 0); B(.07, .3, .05, trim, .1, -.05, -.24); break;
    case 'rags': B(.78, .8, .46, main, 0, 1.3, 0); for (const x of [-.25, 0, .25]) B(.12, .35, .05, trim, x, .85, .21); break;
    case 'leather': B(.76, .64, .44, main, 0, 1.36, 0); B(.8, .1, .48, trim, 0, .98, 0); B(.08, .7, .47, trim, .2, 1.3, 0); break;
    case 'plate': B(.82, .72, .5, main, 0, 1.32, 0); B(.56, .34, .1, trim, 0, 1.5, .27); Sp(.22, main, .52, 1.62, 0); Sp(.22, main, -.52, 1.62, 0); B(.84, .1, .52, trim, 0, .96, 0); break;
    case 'harness': B(.1, .78, .46, trim, .2, 1.3, 0); B(.1, .78, .46, trim, -.2, 1.3, 0); Sp(.3, main, .56, 1.64, 0); Sp(.3, main, -.56, 1.64, 0); B(.7, .12, .5, trim, 0, 1.7, 0); break;
    case 'robe': B(.8, .82, .48, main, 0, 1.3, 0); Co(.5, 1, main, 0, .55, 0); B(.82, .1, .5, trim, 0, .98, 0); B(.5, .12, .5, trim, 0, 1.7, 0); break;
    case 'coat': B(.8, .8, .48, main, 0, 1.3, 0); B(.82, .95, .5, main, 0, .62, 0); B(.06, 1.5, .52, trim, 0, 1, 0); B(.56, .14, .5, trim, 0, 1.68, 0); break;
    case 'wraps': [1.02, 1.18, 1.34, 1.5, 1.66].forEach((y, i) => B(.76, .07, .46, i % 2 ? trim : main, 0, y, 0)); break;
    case 'wrap': B(.22, .3, .22, main, 0, 0, 0); B(.24, .04, .24, trim, 0, .1, 0); break;
    case 'glove': B(.22, .26, .22, main, 0, -.02, 0); B(.26, .07, .26, trim, 0, .12, 0); break;
    case 'gaunt': B(.26, .32, .26, main, 0, 0, 0); B(.3, .07, .3, trim, 0, .14, 0); B(.28, .08, .3, trim, 0, -.12, 0); break;
    case 'pants': B(.27, .56, .29, main, 0, -.28, 0); B(.26, .4, .28, main, 0, -.7, 0); break;
    case 'boots': B(.26, .5, .28, trim, 0, -.27, 0); B(.3, .3, .38, main, 0, -.8, .03); break;
    case 'greaves': B(.28, .5, .3, trim, 0, -.27, 0); B(.3, .42, .34, main, 0, -.7, .01); Sp(.14, main, 0, -.5, .12); break;
  }
  return g;
}
