// One line drawing per game, generated so no game artwork is needed.
const W = 600, H = 400, n = v => +v.toFixed(1);
const poly = (pts, close) => 'M' + pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L') + (close ? 'Z' : '');
const noise = (x, y) => Math.sin(x * 1.7 + y * 0.6) + Math.sin(x * 0.7 - y * 1.9 + 1.3) * 0.8 + Math.sin(x * 2.9 + y * 2.3 + 4) * 0.35;

function contour(level) { // marching squares, joined into long lines
  const s = 12, f = (i, j) => noise(i * s / 118, j * s / 118) + 0.9 * Math.exp(-((i * s - 400) ** 2 + (j * s - 170) ** 2) / 22000) * 2;
  const segs = [];
  for (let i = -1; i <= W / s; i++) for (let j = -1; j <= H / s; j++) {
    const v = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hit = [];
    for (let k = 0; k < 4; k++) { const a = v[k] - level, b = v[(k + 1) % 4] - level; if (a * b < 0) { const t = a / (a - b), p = c[k], q = c[(k + 1) % 4]; hit.push([(p[0] + (q[0] - p[0]) * t) * s, (p[1] + (q[1] - p[1]) * t) * s]); } }
    for (let k = 0; k + 1 < hit.length; k += 2) segs.push([hit[k], hit[k + 1]]);
  }
  const key = p => `${Math.round(p[0] * 10)},${Math.round(p[1] * 10)}`, map = new Map();
  segs.forEach((g, i) => g.forEach(p => map.set(key(p), [...(map.get(key(p)) || []), i])));
  const used = new Set(), lines = [];
  segs.forEach((g, i) => { if (used.has(i)) return; used.add(i); const line = [...g];
    for (const end of [1, 0]) for (;;) { const p = end ? line.at(-1) : line[0], nx = (map.get(key(p)) || []).find(j => !used.has(j)); if (nx === undefined) break; used.add(nx); const q = key(segs[nx][0]) === key(p) ? segs[nx][1] : segs[nx][0]; end ? line.push(q) : line.unshift(q); }
    if (line.length > 5) lines.push(poly(line)); });
  return lines;
}

const motifs = {
  contours() { const a = [], hot = []; for (let l = -1.5, i = 0; l < 3.1; l += 0.32, i++) (Math.abs(l - 1.7) < 0.1 ? hot : a).push(...contour(l)); return [a, hot]; },
  storm() { const a = []; for (let i = 0; i < 11; i++) { const t = i / 10, r = 330 * Math.pow(1 - t, 1.25) + 16, x = 300 + t * 110, y = 200 - t * 45; a.push(`M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0`); } return [a.filter((_, i) => i !== 6), [a[6]]]; },
  ridges() { const a = []; for (let j = 0; j < 15; j++) { const y = 105 + j * 20, p = []; for (let x = -10; x <= 610; x += 8) { const e = Math.exp(-((x - 340 - j * 4) ** 2) / 17000); p.push([x, y - e * Math.abs(noise(x / 46 + j * 0.9, j * 0.55)) * 52 - 2]); } a.push(poly(p)); } return [a.filter((_, i) => i !== 7), [a[7]]]; },
  arcs() { const a = []; for (let i = 0; i < 13; i++) { const r = 60 + i * 38, s = -0.05 - (i * 0.37 % 0.5), e = -1.55 + (i * 0.53 % 0.45); a.push(`M${n(40 + r * Math.cos(s))} ${n(400 + r * Math.sin(s))}A${r} ${r} 0 0 0 ${n(40 + r * Math.cos(e))} ${n(400 + r * Math.sin(e))}`); } return [a.filter((_, i) => i !== 5 && i !== 9), [a[5], a[9]]]; },
  blocks() { const a = [], hot = [], s = 34, cx = 330, cy = 90; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const h = Math.max(0, Math.round(1.6 + noise(i / 2.3, j / 2.1) * 1.1)) * 17, x = cx + (i - j) * s, y = cy + (i + j) * s / 2 - h; const top = poly([[x, y], [x + s, y + s / 2], [x, y + s], [x - s, y + s / 2]], true); (i === 3 && j === 3 ? hot : a).push(top); if (h) a.push(`M${n(x - s)} ${n(y + s / 2)}v${h}M${n(x)} ${n(y + s)}v${h}M${n(x + s)} ${n(y + s / 2)}v${h}`); } return [a, hot]; },
  corridor() { const a = []; for (let i = 0; i < 10; i++) { const k = Math.pow(0.735, i), x = 395 - 460 * k, y = 175 - 260 * k, w = 760 * k, h = 470 * k; a.push(`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`); } const f = 0.735 ** 9; for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) a.push(`M${n(395 - 460 + 760 * sx)} ${n(175 - 260 + 470 * sy)}L${n(395 - 460 * f + 760 * f * sx)} ${n(175 - 260 * f + 470 * f * sy)}`); return [a.filter((_, i) => i !== 3), [a[3]]]; },
  hexes() { const a = [], hot = [], r = 34, dx = r * 1.5, dy = r * Math.sqrt(3); for (let i = -1; i < 13; i++) for (let j = -1; j < 8; j++) { const x = i * dx, y = j * dy + (i % 2 ? dy / 2 : 0), p = []; for (let k = 0; k < 6; k++) p.push([x + (r - 4) * Math.cos(k * Math.PI / 3), y + (r - 4) * Math.sin(k * Math.PI / 3)]); const v = noise(i / 2.2, j / 1.6); if (v > -0.75) ((i === 7 && j === 2) || (i === 8 && j === 2) || (i === 8 && j === 3) ? hot : a).push(poly(p, true)); } return [a, hot]; },
  squares() { const a = []; for (let i = 0; i < 12; i++) { const r = 330 - i * 27, t = 0.22 + i * 0.075, p = []; for (let k = 0; k < 4; k++) p.push([360 + r * Math.cos(t + k * Math.PI / 2), 190 + r * Math.sin(t + k * Math.PI / 2)]); a.push(poly(p, true)); } return [a.filter((_, i) => i !== 7), [a[7]]]; },
};

export const art = name => {
  const [lines, hot] = motifs[name]();
  return `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="line" d="${lines.join('')}"/><path class="hot" d="${hot.join('')}"/>${hot.slice(0, 3).map(d => `<path class="pulse" pathLength="1" d="${d}"/>`).join('')}</svg>`;
};
