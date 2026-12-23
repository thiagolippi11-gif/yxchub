import { makeDrips, dripPath } from './drip.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* Old links from the previous site used #/something */
if (location.pathname === '/' && location.hash.startsWith('#/')) {
  const [a, b] = location.hash.slice(2).split('/');
  const to = { products: '/packs', status: '/packs', guides: '/guides', tutorials: '/guides', support: '/support',
    partners: '/partners' + ({ media: '#creators', referrals: '#referrals', resellers: '#resellers', giveaways: '#giveaways' }[b] || '') }[a];
  if (to) location.replace(to);
}

/* ---------- Paint: grows in on load, then runs further as you scroll ---------- */
const paints = $$('[data-paint]').map(svg => {
  const o = JSON.parse(svg.dataset.paint);
  return { svg, shapes: $$('[data-shape]', svg), o, drips: makeDrips(o.seed, o.density) };
});
const t0 = performance.now(), INTRO = 1900;
const easeOut = t => 1 - Math.pow(1 - t, 3);
let scrollAim = scrollY, scrollNow = scrollY, painting = false;

function size(p) {
  const r = p.svg.getBoundingClientRect(), small = innerWidth <= 820;
  p.w = r.width; p.h = r.height;
  const hero = p.svg.classList.contains('hero-paint');
  p.base = hero ? (small ? 220 : 430) : p.o.base;
  p.reach = hero ? (small ? 88 : p.o.reach) : p.o.reach * (small ? 0.55 : 1);
  p.slant = small ? 0 : p.o.slant; p.flow = small ? 0.25 : 0.62;
  p.svg.setAttribute('viewBox', `0 0 ${p.w} ${p.h}`);
}
function drawPaint(now) {
  const t = calm.matches ? 1 : Math.min(1, (now - t0) / INTRO);
  scrollNow += (scrollAim - scrollNow) * 0.14;
  if (Math.abs(scrollAim - scrollNow) < 0.3) scrollNow = scrollAim;
  const run = calm.matches ? 0 : Math.min(1, scrollNow / 620);
  for (const p of paints) {
    const d = dripPath(p.drips, {
      w: p.w, base: p.base, reach: p.reach, slant: p.slant,
      grow: d => easeOut(Math.min(1, t * d.speed * 1.35)) * 0.72 + run * d.speed * p.flow,
    });
    p.shapes.forEach(s => s.setAttribute('d', d));
  }
  if (t < 1 || scrollNow !== scrollAim) requestAnimationFrame(drawPaint); else painting = false;
}
const repaint = () => { if (!painting && paints.length) { painting = true; requestAnimationFrame(drawPaint); } };
if (paints.length) {
  paints.forEach(size); repaint();
  addEventListener('resize', () => { paints.forEach(size); repaint(); });
  addEventListener('scroll', () => { scrollAim = Math.min(scrollY, 700); if (scrollAim !== scrollNow) repaint(); }, { passive: true });
}

/* ---------- Mascot follows the pointer a little ---------- */
const art = $('[data-mascot]');
if (art) {
  $('.eyes', art).classList.add('wake');
  setTimeout(() => $('.eyes', art).classList.remove('wake'), 2300);
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    const m = $('.mascot', art); let x = 0, y = 0, ax = 0, ay = 0, on = false;
    const tick = () => {
      x += (ax - x) * 0.08; y += (ay - y) * 0.08;
      m.style.setProperty('--mx', `${(x * 16).toFixed(2)}px`); m.style.setProperty('--my', `${(y * 12).toFixed(2)}px`); m.style.setProperty('--mr', `${(x * 1.6).toFixed(3)}deg`);
      if (Math.abs(ax - x) + Math.abs(ay - y) > 0.002) requestAnimationFrame(tick); else on = false;
    };
    $('.hero').addEventListener('pointermove', e => { ax = e.clientX / innerWidth * 2 - 1; ay = e.clientY / innerHeight * 2 - 1; if (!on) { on = true; requestAnimationFrame(tick); } });
    $('.hero').addEventListener('pointerleave', () => { ax = ay = 0; if (!on) { on = true; requestAnimationFrame(tick); } });
  }
}

/* ---------- Menu ---------- */
const menu = $('#menu'), nav = $('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => { if (!e.target.closest('.top')) setMenu(false); });

/* ---------- Toast and copy ---------- */
const toast = $('#toast'); let toastT;
const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 1900); };
const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); say(ok); } catch { say('Your browser blocked copying'); } };
$$('[data-copy-table]').forEach(b => b.addEventListener('click', () => {
  const rows = $$('tbody tr', b.closest('section')).map(r => `${r.cells[0].textContent}: ${r.cells[1].textContent}`);
  copy(`${$('h1').textContent}\n${rows.join('\n')}`, 'Settings copied');
}));
$$('[data-copy-text]').forEach(b => b.addEventListener('click', () => copy($('#' + b.dataset.copyText).textContent, 'Template copied')));

/* ---------- Search ---------- */
const dlg = $('#search'), q = $('#q'), results = $('#results'), index = JSON.parse($('#index').textContent);
let pick = 0;
const mark = () => { const l = $$('a', results); l.forEach((a, i) => a.setAttribute('aria-selected', i === pick)); l[pick]?.scrollIntoView({ block: 'nearest' }); };
const find = () => {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = index.filter(i => words.every(w => `${i.t} ${i.d} ${i.k}`.toLowerCase().includes(w))).slice(0, 9);
  results.replaceChildren(...(hits.length ? hits.map(h => {
    const a = document.createElement('a'); a.href = h.u;
    for (const [tag, text] of [['strong', h.t], ['small', h.k], ['span', h.d]]) a.append(Object.assign(document.createElement(tag), { textContent: text }));
    return a;
  }) : [Object.assign(document.createElement('p'), { textContent: 'Nothing matches that. Try a game name or a setting.' })]));
  pick = 0; mark();
};
const openSearch = () => { if (!dlg.open) { dlg.showModal(); q.value = ''; find(); q.focus(); } };
$('#search-open').addEventListener('click', openSearch);
q.addEventListener('input', find);
q.addEventListener('keydown', e => {
  const n = $$('a', results).length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { pick = (pick + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(); } }
  if (e.key === 'Enter') { e.preventDefault(); $$('a', results)[pick]?.click(); }
});
results.addEventListener('pointermove', e => { const i = $$('a', results).indexOf(e.target.closest('a')); if (i >= 0 && i !== pick) { pick = i; mark(); } });
results.addEventListener('click', e => { if (e.target.closest('a')) dlg.close(); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
addEventListener('keydown', e => {
  if ((e.key === '/' && !e.target.closest('input,textarea')) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') setMenu(false);
});

/* ---------- Screen check: times real frames and snaps to the nearest common rate ---------- */
const RATES = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 160, 165, 170, 175, 180, 200, 240, 280, 300, 360, 390, 480, 500, 540];
let screenHz = null;
const measure = () => new Promise(done => {
  const t = []; let first = null;
  const f = now => { first ??= now; t.push(now); if (now - first < 1300) requestAnimationFrame(f); else {
    const gaps = t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b);
    const mid = gaps.slice(Math.floor(gaps.length * 0.2), Math.ceil(gaps.length * 0.8));
    const hz = 1000 / (mid.reduce((a, b) => a + b, 0) / mid.length);
    const near = RATES.reduce((a, b) => Math.abs(b - hz) < Math.abs(a - hz) ? b : a);
    done(Math.abs(near - hz) / hz < 0.035 ? near : Math.round(hz));
  } };
  requestAnimationFrame(f);
});
const verdictHz = hz => hz < 50 ? `This screen is refreshing about ${hz} times a second. Your browser may be saving battery, so plug in and measure again.`
  : hz <= 75 ? 'This is a normal office rate. If your monitor is sold as 120 Hz or more, Windows is set too low, and no game setting will fix that.'
  : 'That is a fast screen. If the box promised a higher number, you can still raise it in Windows.';
async function checkScreen() {
  const boxes = $$('[data-screen]'); if (!boxes.length) return;
  boxes.forEach(b => b.classList.add('measuring'));
  const spin = calm.matches ? 0 : setInterval(() => boxes.forEach(b => { $('[data-hz]', b).textContent = String(Math.floor(30 + Math.random() * 210)); }), 70);
  const hz = await measure(); clearInterval(spin); screenHz = hz;
  boxes.forEach(b => { b.classList.remove('measuring'); $('[data-hz]', b).textContent = hz; $('[data-hz-text]', b).textContent = verdictHz(hz); });
  $$('[data-hz-input]').forEach(i => { if (!i.dataset.touched && hz >= 50) { i.value = hz; i.dispatchEvent(new Event('input', { bubbles: true })); } });
}
$$('[data-hz-input]').forEach(i => i.addEventListener('input', e => { if (e.isTrusted) i.dataset.touched = 1; }));
$$('[data-hz-again]').forEach(b => b.addEventListener('click', checkScreen));
const firstScreen = $('[data-screen]');
if (firstScreen) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); checkScreen(); } }, { threshold: 0.2 }).observe(firstScreen);

/* ---------- Frame rate lanes ---------- */
const lanes = $('[data-lanes]');
if (lanes) {
  const c = $('canvas', lanes), g = c.getContext('2d');
  let W, H, speed = 1, dist = 0, last = 0, visible = false, paused = calm.matches, raf = 0;
  const star = new Path2D('M12 0c1 7.600 3.400 11 12 12-8.600 1-11 4.400-12 12-1-7.600-3.400-11-12-12C8.600 11 11 7.600 12 0Z');
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const draw = () => {
    const small = W < 600, left = small ? 0 : 190, rates = [30, 60, screenHz && screenHz > 60 ? screenHz : 120], row = H / 3;
    const real = screenHz || 60;
    g.clearRect(0, 0, W, H);
    rates.forEach((r, i) => {
      const y = row * i + row / 2, size = small ? 44 : 58, span = W - left + size * 2;
      if (i) { g.fillStyle = '#2a2528'; g.fillRect(0, row * i, W, 1); }
      const step = 420 * speed / r, d = Math.floor(dist / step) * step, x = left - size + (d % span);
      const ghost = 5;
      g.save(); g.beginPath(); g.rect(left, 0, W - left, H); g.clip();
      for (let k = ghost; k >= 0; k--) {
        const gx = x - k * step; if (gx < left - size) continue;
        g.save(); g.translate(gx, y - size / 2 + (small ? 10 : 0)); g.scale(size / 24, size / 24);
        g.globalAlpha = k ? 0.34 * (1 - k / (ghost + 1)) : 1; g.fillStyle = k ? '#c8111d' : '#f6f3f2'; g.fill(star); g.restore();
      }
      g.restore();
      g.fillStyle = '#f6f3f2'; g.textBaseline = 'middle';
      g.font = `italic 900 ${small ? 21 : 34}px Anybody, sans-serif`; g.fillText(`${r} FPS`, small ? 14 : 26, small ? row * i + 20 : y - 10);
      g.fillStyle = '#aca5a7'; g.font = `500 ${small ? 14 : 15}px Hanken, sans-serif`;
      const label = r > real ? `needs a ${r} Hz screen` : `new frame every ${(1000 / r).toFixed(1)} ms`;
      if (small) { g.textAlign = 'right'; g.fillText(label, W - 14, row * i + 20); g.textAlign = 'left'; } else g.fillText(label, 26, y + 18);
    });
  };
  const loop = now => { if (last) dist += Math.min(60, now - last) / 1000 * 420 * speed; last = now; draw(); raf = visible && !paused ? requestAnimationFrame(loop) : 0; };
  const go = () => { if (!raf && visible && !paused) { last = 0; raf = requestAnimationFrame(loop); } };
  fit(); dist = 620; draw(); document.fonts?.ready.then(draw);
  addEventListener('resize', () => { fit(); draw(); });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; go(); }).observe(c);
  $$('[data-speed]', lanes).forEach(b => b.addEventListener('click', () => { speed = +b.dataset.speed; press(b); if (paused) draw(); }));
  const pb = $('[data-pause]', lanes); pb.textContent = paused ? 'Play' : 'Pause';
  pb.addEventListener('click', () => { paused = !paused; pb.textContent = paused ? 'Play' : 'Pause'; go(); });
}
function press(b) { $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b)); }

/* ---------- Guide list ---------- */
const lib = $('[data-library]');
if (lib) {
  let kind = ''; const f = $('[data-filter]', lib);
  const apply = () => { let n = 0; const w = f.value.toLowerCase().trim(); $$('.rows li', lib).forEach(li => { const show = (!kind || li.dataset.kind === kind) && li.dataset.text.includes(w); li.hidden = !show; n += show; }); $('.none', lib).hidden = n > 0; };
  $$('.seg [data-kind]', lib).forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; press(b); document.startViewTransition && !calm.matches ? document.startViewTransition(apply) : apply(); }));
  f.addEventListener('input', apply);
  $$('[data-progress]', lib).forEach(s => { const d = (store.get('guide:' + s.dataset.progress) || []).length; if (d) s.textContent = d >= +s.dataset.total ? 'Done' : `${d} of ${s.dataset.total} done`; });
}

/* ---------- Guide progress ---------- */
const guide = $('[data-guide]');
if (guide) {
  const key = 'guide:' + guide.dataset.guide, boxes = $$('[data-step]', guide), saved = store.get(key) || [];
  boxes.forEach(b => { b.checked = saved.includes(+b.dataset.step); });
  const sync = () => {
    const done = boxes.filter(b => b.checked).map(b => +b.dataset.step); store.set(key, done);
    if (!boxes.length) return;
    $('[data-done]', guide).textContent = done.length; $('[data-meter]', guide).style.width = `${done.length / boxes.length * 100}%`; $('[data-reset]', guide).hidden = !done.length;
  };
  boxes.forEach(b => b.addEventListener('change', () => { sync(); if (boxes.every(x => x.checked)) say('All steps done'); }));
  $('[data-reset]', guide)?.addEventListener('click', () => { boxes.forEach(b => { b.checked = false; }); sync(); });
  sync();
}

/* ---------- Bottleneck finder ---------- */
const swap = box => { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); };
const bn = $('[data-bottleneck]');
if (bn) {
  const form = $('form', bn), box = $('.verdict', bn); let res = '', shown = '';
  const link = (t, u) => Object.assign(document.createElement('a'), { textContent: t, href: u, className: 'text-btn' });
  const R = {
    start: ['Fill in your FPS to start', 'You will get a likely answer and the settings to try first.', []],
    cap: ['You are hitting a cap', 'Your FPS matches your refresh rate and the graphics card has room to spare. V-Sync or a frame limit is holding it there. That is fine if the game feels good.', [['Frame caps and sync', '/guides/frame-caps-and-sync']]],
    gpu: ['Your graphics card is the limit', 'It is working flat out. Turn on DLSS, FSR or XeSS first, then lower shadows, volumetric lighting and effects.', [['What to lower first', '/guides/settings-that-cost-the-most']]],
    cpu: ['Your processor is the limit', 'The graphics card is waiting around. Lower view distance and object detail, and close background apps. Dropping resolution will not help much.', [['Windows settings', '/guides/windows-settings']]],
    mixed: ['These answers do not agree', 'Check that V-Sync and frame caps are off, then test again in the same spot.', [['How to run the test', '/guides/find-your-bottleneck']]],
    close: ['It is close', 'Both parts are working about as hard as each other. Lower your resolution and see if the FPS jumps. That will settle it.', [['How to run the test', '/guides/find-your-bottleneck']]],
  };
  const judge = () => {
    const fps = +form.fps.value, hz = +form.hz.value, gpu = +form.gpu.value;
    form.gpu.style.setProperty('--p', `${(gpu - 10) / 90 * 100}%`); $('[data-gpu-out]', bn).textContent = gpu + '%';
    const capped = hz && Math.abs(fps - hz) <= Math.max(4, hz * 0.03) && gpu < 92;
    const k = !fps ? 'start' : capped ? 'cap' : (gpu >= 95 && res === 'same') || (gpu < 75 && res === 'up') ? 'mixed' : res === 'up' || (gpu >= 95 && !res) ? 'gpu' : res === 'same' || gpu < 85 ? 'cpu' : 'close';
    if (k === shown) return; shown = k;
    const [t, p, l] = R[k]; $('[data-v-title]', bn).textContent = t; $('[data-v-text]', bn).textContent = p; $('[data-v-links]', bn).replaceChildren(...l.map(x => link(...x))); swap(box);
  };
  form.addEventListener('input', judge); form.addEventListener('submit', e => e.preventDefault());
  $$('[data-res]', bn).forEach(b => b.addEventListener('click', () => { res = b.dataset.res; press(b); judge(); }));
  judge();
}

/* ---------- Frame cap ---------- */
const cap = $('[data-cap]');
if (cap) {
  const form = $('form', cap); let vrr = true, val = 141;
  const work = () => {
    const hz = Math.max(30, Math.min(999, +form.hz.value || 144)); val = vrr ? hz - 3 : hz;
    $('[data-cap-out]', cap).textContent = val;
    $('[data-cap-text]', cap).textContent = vrr
      ? `Three below your refresh rate keeps you inside the G-SYNC or FreeSync range. Each frame gets ${(1000 / val).toFixed(1)} ms.`
      : `Match your refresh rate, or go lower if your PC cannot hold it in a fight. Each frame gets ${(1000 / val).toFixed(1)} ms.`;
  };
  form.addEventListener('input', work); form.addEventListener('submit', e => e.preventDefault());
  $$('[data-vrr]', cap).forEach(b => b.addEventListener('click', () => { vrr = b.dataset.vrr === '1'; press(b); work(); }));
  $('[data-cap-copy]', cap).addEventListener('click', () => copy(String(val), `${val} copied`));
  work();
}
