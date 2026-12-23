// Draws a slab of paint whose bottom edge drips. Shared by the build (static fallback) and the browser.
export function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

export function makeDrips(seed, density = 1) {
  const rnd = seeded(seed), out = [];
  let x = 0.03;
  while (x < 0.97) {
    out.push({ x, r: 3.5 + rnd() * 7.5, l: 0.12 + Math.pow(rnd(), 1.7) * 0.88, speed: 0.75 + rnd() * 0.6 });
    x += (0.045 + rnd() * 0.075) / density;
  }
  return out;
}

// w: width, base: slab height, reach: longest drip in px, slant: how far the left edge leans, grow(d): 0..1
export function dripPath(drips, { w, base, reach, slant = 0, grow = () => 1 }) {
  const n = v => v.toFixed(1);
  let d = `M${n(slant)} 0L0 ${n(base)}`, last = 0;
  for (const p of drips) {
    const x = p.x * w, r = p.r, l = Math.max(2, p.l * reach * grow(p)), s = Math.min(r * 2.4, l * 0.7);
    const start = x - r - s;
    if (start < last + 2 || x + r + s > w) continue;
    d += `Q${n((last + start) / 2)} ${n(base - Math.min(12, (start - last) * 0.18))} ${n(start)} ${n(base)}`;
    d += `C${n(x - r - s * 0.35)} ${n(base)} ${n(x - r)} ${n(base + s * 0.35)} ${n(x - r)} ${n(base + s)}`;
    d += `L${n(x - r)} ${n(base + Math.max(s, l - r))}`;
    const e = base + Math.max(s, l - r);
    d += `C${n(x - r * 1.35)} ${n(e + r)} ${n(x - r * 1.05)} ${n(e + r * 2.1)} ${n(x)} ${n(e + r * 2.1)}`;
    d += `C${n(x + r * 1.05)} ${n(e + r * 2.1)} ${n(x + r * 1.35)} ${n(e + r)} ${n(x + r)} ${n(e)}`;
    d += `L${n(x + r)} ${n(base + s)}`;
    d += `C${n(x + r)} ${n(base + s * 0.35)} ${n(x + r + s * 0.35)} ${n(base)} ${n(x + r + s)} ${n(base)}`;
    last = x + r + s;
  }
  return d + `L${n(w)} ${n(base)}L${n(w)} 0Z`;
}
