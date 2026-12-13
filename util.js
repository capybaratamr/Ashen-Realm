// Small shared helpers (leaf module).
export const isTyping = e => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || !!(e.target && e.target.isContentEditable); // hotkeys must ignore typing in text fields
export function pushOut(pos, cols, r, previous = null) { // repeated circle resolution keeps fast movement and exact-center contacts from slipping through props
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (const o of cols) {
      const m = o.r + r, dx0 = pos.x - o.x, dz0 = pos.z - o.z, d20 = dx0 * dx0 + dz0 * dz0;
      if (d20 >= m * m) continue;
      let dx = dx0, dz = dz0, d = Math.sqrt(d20);
      if (d < 1e-5) {
        dx = previous ? previous.x - o.x : 0; dz = previous ? previous.z - o.z : 0; d = Math.hypot(dx, dz);
        if (d < 1e-5 && previous) { dx = previous.x - pos.x; dz = previous.z - pos.z; d = Math.hypot(dx, dz); }
        if (d < 1e-5) { dx = 1; dz = 0; d = 1; }
      }
      pos.x = o.x + dx / d * (m + .015); pos.z = o.z + dz / d * (m + .015); moved = true;
    }
    if (!moved) break;
  }
}
