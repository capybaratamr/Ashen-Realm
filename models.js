// Character models built from primitives: an armored knight and four enemy silhouettes, with parts exposed for animation.
import * as THREE from 'three';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: .2, ...o });
const box = (w, h, d, mat, x, y, z, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); p.add(m); return m; };
const ball = (r, mat, x, y, z, p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat); m.position.set(x, y, z); p.add(m); return m; };
export function buildKnight() { // the UNARMORED character: plain clothes and skin. Armor pieces are added on top by armor.js (Player.syncArmorVisual)
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = M(0xc49a78), shirt = M(0x55524c), pants = M(0x3a3834), capeMat = M(0x7a1c24, { side: THREE.DoubleSide });
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .18, .9, 0); box(.24, .55, .26, pants, 0, -.28, 0, l); box(.22, .4, .24, pants, 0, -.7, 0, l); box(.24, .1, .32, skin, 0, -.92, .03, l); g.add(l); return l; });
  box(.72, .78, .42, shirt, 0, 1.3, 0, body); box(.74, .1, .44, pants, 0, .95, 0, body); ball(.22, skin, 0, 1.95, 0, body); box(.12, .12, .12, skin, 0, 1.72, 0, body); // torso, belt, head, neck
  const cape = new THREE.Group(); cape.position.set(0, 1.62, -.24); const cm = new THREE.Mesh(new THREE.PlaneGeometry(.7, 1.2), capeMat); cm.position.y = -.6; cape.add(cm); cape.visible = false; body.add(cape); // shown only with a cape-bearing chest piece
  const arm = new THREE.Group(); arm.position.set(.55, 1.5, 0); box(.18, .6, .18, shirt, 0, -.3, 0, arm); box(.16, .14, .16, skin, 0, -.62, 0, arm);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, 1.3), new THREE.MeshStandardMaterial({ color: 0xcfd4dc, metalness: .8, roughness: .3 })); blade.position.set(0, -.6, .75); arm.add(blade); body.add(arm);
  box(.18, .6, .18, shirt, -.55, 1.2, 0, body); box(.16, .14, .16, skin, -.55, .86, 0, body);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(.1, .9, .7), M(0x8a6a3a)); shield.position.set(-.55, 1.2, .35); shield.visible = false; body.add(shield);
  const anchor = (par, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); par.add(o); return o; };
  const slots = { head: anchor(body, 0, 1.95, 0), chest: anchor(body, 0, 0, 0), handR: anchor(arm, 0, -.46, 0), handL: anchor(body, -.55, 1.02, 0), legL: anchor(legs[0], 0, 0, 0), legR: anchor(legs[1], 0, 0, 0) };
  return { group: g, body, arm, blade, shield, legs, cape, capeMat, torsoMat: shirt, slots };
}
export function buildHorse() { // placeholder horse (final model: Hunyuan3D key 'horse'); legs are returned so they can swing
  const g = new THREE.Group(), mm = M(0x5a4636), dk = M(0x2a2018), legs = [];
  box(.8, .8, 1.8, mm, 0, 1, 0, g); box(.35, .8, .35, mm, 0, 1.5, 1, g); box(.35, .4, .7, mm, 0, 1.9, 1.4, g); box(.1, .5, .3, dk, 0, 1.75, .75, g); box(.1, .5, .1, dk, 0, 1.1, -.95, g); box(.7, .1, .5, dk, 0, 1.43, -.1, g);
  [[-.3, .8], [.3, .8], [-.3, -.8], [.3, -.8]].forEach(([x, z]) => { const l = new THREE.Group(); l.position.set(x, .7, z); box(.2, .7, .2, mm, 0, -.35, 0, l); g.add(l); legs.push(l); });
  return { group: g, legs };
}
export function buildMan() { // placeholder for the Mysterious Man: hooded, cloaked, with a staff and a lantern (final model: key 'npc:man')
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const robe = M(0x2a2e3a), hood = M(0x1c1e26), trim = M(0x6a6a74);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.9, 10), robe); cone.position.y = .95; body.add(cone); ball(.27, hood, 0, 2.0, 0, body); box(.22, .2, .1, M(0x0a0a0c), 0, 1.98, .2, body);
  box(.06, 2.3, .06, trim, .6, 1.15, .2, body); ball(.14, new THREE.MeshBasicMaterial({ color: 0xffb347 }), .6, 2.3, .2, body);
  return { group: g, body };
}
const LOOK = {
  'Husk Soldier': { sc: 1, torso: [.8, .9, .5], glow: 0xff3030, weapon: 'sword', helm: 1, shield: 1 },
  'Ember Wretch': { sc: 1.05, torso: [.85, .9, .5], glow: 0xff7a2a, weapon: 'torch', horns: 1, core: 1 },
  'Marsh Hag': { sc: 1, torso: [.6, .8, .4], glow: 0x9aff4a, weapon: 'claws', hunch: .35, hood: 1, long: 1 },
  'Frost Shade': { sc: 1.15, torso: [.6, 1.1, .4], glow: 0x9fe8ff, weapon: 'staff', robe: 1 },
  'Tide Brute': { sc: 1.4, torso: [1, 1.1, .6], glow: 0x66ffd0, weapon: 'sword', hunch: .2 },
  'Cog Sentinel': { sc: 1.1, torso: [.9, 1, .6], glow: 0xffc040, weapon: 'sword', helm: 1, core: 1 },
  'Glass Wisp': { sc: .8, torso: [.5, .8, .35], glow: 0xcff8ff, weapon: 'claws', robe: 1, long: 1 },
  'Bell Acolyte': { sc: 1.1, torso: [.6, 1, .4], glow: 0xfff0b0, weapon: 'staff', robe: 1, hood: 1 },
  'Lantern Stalker': { sc: 1, torso: [.6, .9, .4], glow: 0xffaa33, weapon: 'torch', hunch: .3, long: 1, horns: 1 },
  'Ring Stayer': { sc: 1.05, torso: [.75, .9, .45], glow: 0xff2020, weapon: 'sword', mask: 1, gloves: 1 } // placeholder: black mask, red gloves (final model comes from Hunyuan3D)
};
export function buildEnemy(name, mat, opts = {}) { // mat is shared by body parts so the hit-flash tints the whole enemy
  const L = LOOK[name], g = new THREE.Group(), body = new THREE.Group(), acc = M(0x1c1c22), gl = new THREE.MeshBasicMaterial({ color: L.glow }), top = 1.35 + L.torso[1] / 2;
  g.add(body); g.scale.setScalar(L.sc); body.rotation.x = L.hunch || 0;
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .2, .9, 0); if (!L.robe) box(.26, .9, .28, mat, 0, -.45, 0, l); g.add(l); return l; });
  box(...L.torso, mat, 0, 1.35, 0, body); ball(.26, mat, 0, top + .2, .05, body); box(.26, .06, .1, gl, 0, top + .22, .24, body); // torso, head, glowing eyes
  if (L.helm) box(.4, .3, .4, acc, 0, top + .27, .05, body);
  if (L.mask) { box(.36, .34, .34, new THREE.MeshStandardMaterial({ color: 0x0a0a0c }), 0, top + .2, .06, body); box(.24, .05, .05, gl, 0, top + .22, .24, body); }
  if (L.horns) [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.ConeGeometry(.07, .4, 5), acc); h.position.set(s * .2, top + .5, .05); h.rotation.z = -s * .4; body.add(h); });
  if (L.core) ball(.2, gl, 0, 1.4, .27, body);
  if (L.hood) { const h = new THREE.Mesh(new THREE.ConeGeometry(.35, .6, 6), acc); h.position.set(0, top + .45, 0); body.add(h); }
  if (L.robe) { const r = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.9, 8), mat); r.position.y = .95; body.add(r); }
  if (L.shield) box(.1, .8, .6, acc, -.6, 1.3, .3, body);
  const al = L.long ? 1.1 : .7; box(.2, al, .2, mat, -.5, 1.7 - al / 2, 0, body);
  const arm = new THREE.Group(); arm.position.set(.55, 1.7, 0); box(.2, al, .2, mat, 0, -al / 2, 0, arm);
  const wp = opts.weapon || L.weapon;
  if (wp === 'sword') box(.1, .1, 1.5, acc, 0, -.7, .8, arm);
  else if (wp === 'axe') { box(.09, .09, 1.3, acc, 0, -.7, .7, arm); box(.1, .45, .4, acc, 0, -.7, 1.3, arm); }
  else if (wp === 'spear') { box(.06, .06, 2.4, acc, 0, -.7, 1.1, arm); const tip = new THREE.Mesh(new THREE.ConeGeometry(.1, .4, 5), acc); tip.rotation.x = Math.PI / 2; tip.position.set(0, -.7, 2.45); arm.add(tip); }
  else if (wp === 'torch') { box(.12, .12, 1.3, acc, 0, -.7, .7, arm); ball(.22, gl, 0, -.7, 1.4, arm); }
  else if (wp === 'staff') { box(.08, .08, 1.8, acc, 0, -.7, .8, arm); ball(.18, gl, 0, -.7, 1.8, arm); }
  else [-1, 0, 1].forEach(i => box(.04, .04, .5, gl, i * .06, -al, .3, arm)); // claws
  if (L.gloves) { const red = new THREE.MeshStandardMaterial({ color: 0xa01020 }); box(.26, .26, .26, red, 0, -al, 0, arm); box(.26, .26, .26, red, -.5, 1.7 - al, 0, body); }
  body.add(arm);
  return { group: g, arm, legs, body };
}
