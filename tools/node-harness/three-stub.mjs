// Minimal fake of the parts of THREE the game touches, so game LOGIC (not rendering) can run in Node.
export class Vector2 { constructor(x = 0, y = 0) { this.x = x; this.y = y; } }
export class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; } clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; } sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; } addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; } setScalar(s) { this.x = this.y = this.z = s; return this; } setY(y) { this.y = y; return this; } negate() { this.x = -this.x; this.y = -this.y; this.z = -this.z; return this; }
  lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; } length() { return Math.sqrt(this.lengthSq()); } normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; } distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  applyAxisAngle(a, ang) { const c = Math.cos(ang), s = Math.sin(ang), x = this.x * c + this.z * s, z = -this.x * s + this.z * c; this.x = x; this.z = z; return this; } project() { this.x = 0; this.y = 0; this.z = .5; return this; }
}
export class Euler { constructor() { this.x = this.y = this.z = 0; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
export const MathUtils = { clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };
export class Color {
  constructor(h = 0xffffff) { this.set(h); } get isColor() { return true; }
  set(h) { if (h && h.isColor) { this.r = h.r; this.g = h.g; this.b = h.b; } else { this.r = ((h >> 16) & 255) / 255; this.g = ((h >> 8) & 255) / 255; this.b = (h & 255) / 255; } return this; }
  setHex(h) { return this.set(h); } copy(c) { return this.set(c); } multiplyScalar(s) { this.r *= s; this.g *= s; this.b *= s; return this; }
  lerp(c, a) { this.r += (c.r - this.r) * a; this.g += (c.g - this.g) * a; this.b += (c.b - this.b) * a; return this; }
}
export class Object3D {
  constructor() { this.position = new Vector3(); this.rotation = new Euler(); this.scale = new Vector3(1, 1, 1); this.children = []; this.parent = null; this.visible = true; this.userData = {}; }
  add(...o) { for (const c of o) { if (c.parent) c.parent.remove(c); c.parent = this; this.children.push(c); } return this; }
  remove(...o) { for (const c of o) { const i = this.children.indexOf(c); if (i >= 0) { this.children.splice(i, 1); c.parent = null; } } return this; }
  traverse(f) { f(this); for (const c of this.children) c.traverse(f); } lookAt() { }
  clone() { const n = new this.constructor(this.geometry, this.material); n.position.copy(this.position); n.rotation.set(this.rotation.x, this.rotation.y, this.rotation.z); n.scale.copy(this.scale); for (const c of this.children) n.add(c.clone()); return n; }
}
export class Group extends Object3D { } export class Bone extends Object3D { get isBone() { return true; } }
export class Mesh extends Object3D { constructor(g, m) { super(); this.geometry = g; this.material = m; } get isMesh() { return true; } }
export class Points extends Mesh { } export class Scene extends Object3D { constructor() { super(); this.background = null; this.fog = null; } }
export class Fog { constructor(c, n, f) { this.color = new Color(c); this.near = n; this.far = f; } }
class Light extends Object3D { constructor(c, i = 1, d = 0, k = 2) { super(); this.intensity = i; this.distance = d; this.decay = k; } }
export class HemisphereLight extends Light { } export class DirectionalLight extends Light { } export class PointLight extends Light { } export class SpotLight extends Light { constructor(c, i, d, angle, pen, k = 2) { super(c, i, d, k); this.angle = angle; this.penumbra = pen; this.target = new Object3D(); } }
export class PerspectiveCamera extends Object3D { constructor(fov, aspect) { super(); this.fov = fov; this.aspect = aspect; } updateProjectionMatrix() { } }
class Material { constructor(o = {}) { Object.assign(this, o); this.color = new Color(o.color ?? 0xffffff); this.emissive = new Color(o.emissive ?? 0); this.opacity = o.opacity ?? 1; }
  clone() { const m = new this.constructor({}); m.color.set(this.color); m.emissive.set(this.emissive); return m; } dispose() { } }
export class MeshStandardMaterial extends Material { } export class MeshBasicMaterial extends Material { } export class PointsMaterial extends Material { }
class Pos { constructor(a) { this.array = a; this.count = a.length / 3; } getX(i) { return this.array[i * 3]; } getY(i) { return this.array[i * 3 + 1]; } getZ(i) { return this.array[i * 3 + 2]; } setY(i, v) { this.array[i * 3 + 1] = v; } }
class Geo { constructor(...a) { this.args = a; this.attributes = {}; } rotateX() { return this; } setAttribute(n, a) { this.attributes[n] = a; } computeVertexNormals() { } dispose() { } }
export class BufferGeometry extends Geo { } export class BoxGeometry extends Geo { } export class SphereGeometry extends Geo { } export class CylinderGeometry extends Geo { } export class ConeGeometry extends Geo { }
export class TorusGeometry extends Geo { } export class CircleGeometry extends Geo { } export class RingGeometry extends Geo { } export class CapsuleGeometry extends Geo { }
export class PlaneGeometry extends Geo { constructor(w, h, sx = 1, sy = 1) { super(w, h, sx, sy); const a = new Float32Array((sx + 1) * (sy + 1) * 3); for (let j = 0; j <= sy; j++) for (let i = 0; i <= sx; i++) { const k = (j * (sx + 1) + i) * 3; a[k] = (i / sx - .5) * w; a[k + 2] = (j / sy - .5) * h; } this.attributes.position = new Pos(a); } }
export class BufferAttribute { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } } export class Float32BufferAttribute extends BufferAttribute { }
export const LoopOnce = 2200, LoopRepeat = 2201, DoubleSide = 2;
export class NumberKeyframeTrack { constructor(name, times, values) { this.name = name; this.times = times; this.values = values; } }
export class AnimationClip { constructor(name, duration, tracks) { this.name = name; this.duration = duration; this.tracks = tracks; } }
class Action { constructor(m, c) { this.m = m; this.clip = c; this.t = 0; this.run = false; } reset() { this.t = 0; return this; } setEffectiveWeight() { return this; } setLoop(l) { this.loop = l; return this; } crossFadeFrom() { return this; } play() { this.run = true; this.m.active = this; return this; } isRunning() { return this.run && (this.loop !== LoopOnce || this.t < this.clip.duration); } }
export class AnimationMixer { constructor(r) { this.root = r; this.c = new Map(); } clipAction(c) { if (!this.c.has(c)) this.c.set(c, new Action(this, c)); return this.c.get(c); }
  update(dt) { const a = this.active; if (!a) return; a.t += dt; for (const tr of a.clip.tracks) if (tr.name === '.position[y]') this.root.position.y = tr.values[0] + (tr.values[1] - tr.values[0]) * Math.min(1, a.t / a.clip.duration); } stopAllAction() { } uncacheRoot() { } }
export class WebGLRenderer { constructor() { this.domElement = globalThis.document.createElement('canvas'); this.info = { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 } }; } setPixelRatio() { } setSize() { } setAnimationLoop(f) { globalThis.__loop = f; } render() { } }
