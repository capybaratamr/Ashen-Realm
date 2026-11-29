import './env.mjs';
process.on('unhandledRejection', e => console.log('UNHANDLED REJECTION:', (e && e.stack) || e));
let g; try { await import('./game/main.js'); g = globalThis.__ashen; console.log('BOOT OK. scene children:', g.scene.children.length, '| enemies:', g.world.enemies.length); }
catch (e) { console.log('BOOT FAILED:\n', e.stack); process.exit(1); }
try { for (let i = 0; i < 120; i++) g.step(1 / 60); console.log('120 frames OK (class select pending:', !g.player.cls, ')'); } catch (e) { console.log('STEP FAILED:\n', e.stack); process.exit(1); }
// typing guard with real handler dispatch
g.guide.hide(); globalThis.fire('keydown', { code: 'KeyH', target: { tagName: 'TEXTAREA' } }); console.log('typing guard (H in textarea opens help?):', g.guide.open ? 'FAIL' : 'ok');
globalThis.fire('keydown', { code: 'KeyH' }); console.log('H outside text field opens help:', g.guide.open ? 'ok' : 'FAIL'); globalThis.fire('keydown', { code: 'Enter' });
const { runSelfTest } = await import('./game/selftest.js'); await runSelfTest(g);
let bad = 0; for (const r of globalThis.__selftest) { if (!r.ok) bad++; console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.note ? '  ::  ' + r.note.slice(0, 200) : '')); }
console.log(bad ? `\n${bad} FAILED` : '\nALL PASSED');
