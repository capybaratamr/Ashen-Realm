import { pathToFileURL } from 'node:url';
const stub = new URL('./three-stub.mjs', import.meta.url).href;
export async function resolve(spec, ctx, next) { if (spec === 'three') return { url: stub, shortCircuit: true }; if (spec.startsWith('three/addons/')) throw new Error('addons unavailable in the Node harness'); return next(spec, ctx); }
