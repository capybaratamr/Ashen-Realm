// Fake browser environment: universal stub for DOM objects, a real event registry, localStorage.
const stub = () => new Proxy(function () { }, {
  get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (!(k in t)) t[k] = stub(); return t[k]; },
  set(t, k, v) { t[k] = v; return true; }, apply() { return stub(); }, construct() { return stub(); }
});
const L = {}; globalThis.addEventListener = (t, f) => { (L[t] ||= []).push(f); }; globalThis.dispatchEvent = e => { for (const f of L[e.type] || []) f(e); return true; };
globalThis.fire = (type, props = {}) => globalThis.dispatchEvent({ type, target: { tagName: 'BODY' }, preventDefault() { }, ...props });
globalThis.KeyboardEvent = class { constructor(type, o = {}) { this.type = type; Object.assign(this, o); this.target = o.target || { tagName: 'BODY' }; } preventDefault() { } };
globalThis.MouseEvent = class { constructor(type, o = {}) { this.type = type; Object.assign(this, o); this.target = o.target || { tagName: 'BODY' }; } preventDefault() { } };
globalThis.Event = class { constructor(type) { this.type = type; } };
globalThis.window = globalThis; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1; globalThis.location = { search: '' };
const doc = stub(); doc.pointerLockElement = null; globalThis.document = doc;
const mem = new Map(); globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
