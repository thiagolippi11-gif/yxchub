// Turns content.mjs into plain HTML pages in /public. Vercel runs this on every push.
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dripPath, makeDrips } from './static/drip.js';
import { DISCORD, SITE, PACKS, GUIDES, PARTNERS, FAQ } from './content.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, '..', 'public');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'static'), out, { recursive: true });

// The sheet of paint that pours down a button on hover
const pour = [[.05, 7, .5], [.14, 9, 1], [.25, 6, .35], [.35, 8, .8], [.47, 10, .45], [.58, 7, 1], [.69, 9, .6], [.79, 6, .9], [.9, 9, .5]].map(([x, r, l]) => ({ x, r, l }));
for (const [n, c] of [['bone', '#f6f3f2'], ['red', '#c8111d']])
  writeFileSync(join(out, 'img', `pour-${n}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" preserveAspectRatio="none"><path fill="${c}" d="${dripPath(pour, { w: 240, base: 118, reach: 44 })}"/></svg>`);

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = f => createHash('sha1').update(readFileSync(join(root, 'static', f))).digest('hex').slice(0, 8);
const v = { css: hash('style.css'), js: createHash('sha1').update(hash('app.js') + hash('drip.js')).digest('hex').slice(0, 8) };

const ext = 'target="_blank" rel="noopener"';
const btn = (label, href, kind = 'primary', attrs = '') =>
  `<a class="btn ${kind}" href="${href}" ${href.startsWith('http') ? ext : ''} ${attrs}><span>${label}</span></a>`;
const discord = (label, kind = 'primary') => btn(label, DISCORD, kind);

const paint = ({ seed, cls = '', base, reach, slant = 0, density = 1, w = 1200, bg = '' }) => {
  const d = dripPath(makeDrips(seed, density), { w, base, reach, slant });
  const id = 'p' + seed;
  return `<svg class="paint ${cls}" data-paint='${JSON.stringify({ seed, base, reach, slant, density })}' viewBox="0 0 ${w} ${base + reach + 40}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5151f"/><stop offset=".55" stop-color="#bd0f1a"/><stop offset="1" stop-color="#8e0911"/></linearGradient>${bg ? `<clipPath id="${id}c"><path data-shape d="${d}"/></clipPath>` : ''}</defs><path data-shape fill="url(#${id}g)" d="${d}"/>${bg ? `<g clip-path="url(#${id}c)">${bg}</g>` : ''}</svg>`;
};

// The zigzag and wave lines from the original YXCHUB background, now scratched into the paint
const scratch = '<g fill="none" stroke="#8a0810" stroke-linejoin="bevel"><path stroke-width="7" opacity=".75" d="M-40 175 330 60 240 260 700 95 560 330 1100 140"/><path stroke-width="2" opacity=".8" d="M-40 200 330 85 240 285 700 120 560 355 1100 165"/><path stroke="#ee3a44" stroke-width="1.5" opacity=".45" d="M-60 420C180 170 330 470 560 250S860 40 1100 90M-60 440C190 190 340 490 570 270S870 60 1100 110M-60 460C200 210 350 510 580 290S880 80 1100 130"/></g>';

const NAV = [['Packs', '/packs'], ['Guides', '/guides'], ['Tools', '/tools'], ['Partners', '/partners'], ['Support', '/support']];

const steps = g => g.sections.reduce((n, s) => n + (s.steps?.length || 0), 0);
const searchIndex = [
  ...GUIDES.map(g => ({ t: g.title, d: g.win, u: `/guides/${g.slug}`, k: 'Guide' })),
  { t: 'Screen check', d: 'See what refresh rate your screen is really running at.', u: '/tools#screen', k: 'Tool' },
  { t: 'Bottleneck finder', d: 'Processor or graphics card? Find out which one is holding you back.', u: '/tools#bottleneck', k: 'Tool' },
  { t: 'Frame cap calculator', d: 'Get the right FPS cap for your monitor.', u: '/tools#cap', k: 'Tool' },
  ...PACKS.map(p => ({ t: p.name, d: p.line, u: `/packs#${p.id}`, k: 'Pack' })),
  ...PARTNERS.map(p => ({ t: p.name, d: p.line, u: `/partners#${p.id}`, k: 'Partners' })),
  { t: 'Support', d: 'Get help and read common questions.', u: '/support', k: 'Page' },
];

const icon = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 7.6 3.400 11 12 12-8.600 1-11 4.400-12 12-1-7.600-3.400-11-12-12C8.600 11 11 7.600 12 0Z"/></svg>',
};

function layout({ path, title, desc, body, cls = '' }) {
  const active = '/' + (path.split('/')[1] || '');
  const full = path === '/' ? 'YXCHUB: get more FPS from the PC you have' : `${title} | YXCHUB`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#121012">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="YXCHUB">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-64.png" type="image/png"><link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="preload" href="/fonts/anybody-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/img/pour-bone.svg" as="image"><link rel="preload" href="/img/pour-red.svg" as="image">
<link rel="stylesheet" href="/style.css?v=${v.css}">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="/app.js?v=${v.js}"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap bar">
    <a class="brand" href="/" aria-label="YXCHUB home"><img src="/img/wordmark.webp" width="1255" height="457" alt="YXCHUB"></a>
    <nav id="nav" aria-label="Main">
      ${NAV.map(([l, h]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${l}</a>`).join('\n      ')}
    </nav>
    <div class="actions">
      <button class="icon-btn" id="search-open" aria-label="Search" title="Search (press /)">${icon.search}</button>
      ${discord('Join Discord', 'primary small')}
      <button class="icon-btn burger" id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i></button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-brand"><img src="/img/wordmark.webp" width="1255" height="457" alt="YXCHUB" loading="lazy"><p>More frames from the PC you already have.</p></div>
    <div><h2>Site</h2>${NAV.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</div>
    <div><h2>Popular guides</h2>${['fortnite', 'rust', 'windows-settings', 'find-your-bottleneck'].map(s => GUIDES.find(g => g.slug === s)).map(g => `<a href="/guides/${g.slug}">${esc(g.short)}</a>`).join('')}</div>
    <div><h2>Community</h2><a href="${DISCORD}" ${ext}>Discord</a><a href="/partners#creators">Creator program</a><a href="/partners#referrals">Referrals</a></div>
  </div>
  <div class="wrap legal"><p>YXCHUB is independent. Game names belong to their owners, who do not sponsor or endorse this site.</p></div>
</footer>
<dialog id="search" aria-label="Search">
  <form method="dialog" class="search-bar">${icon.search}<input id="q" type="search" placeholder="Search guides, tools and packs" aria-label="Search guides, tools and packs" autocomplete="off"><button class="close" aria-label="Close search">Esc</button></form>
  <div id="results"></div>
</dialog>
<div id="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="index">${JSON.stringify(searchIndex).replace(/</g, '\\u003c')}</script>
</body>
</html>`;
}

const pages = [];
const page = p => pages.push(p);
const head = (title, lead, seed, extra = '') => `<section class="head">${paint({ seed, cls: 'head-paint', base: 16, reach: 150, density: 1 })}<div class="wrap"><h1>${title}</h1><p class="lead">${lead}</p>${extra}</div></section>`;

const community = () => `<section class="wrap community">
  <div class="community-in">
    <div><h2>Stuck on a setting?</h2><p>Post your specs and your FPS on Discord and we will look at it with you. New packs and giveaways get announced there first.</p>${discord('Join the Discord')}</div>
    <img src="/img/mascot.webp" width="950" height="868" alt="" loading="lazy">
  </div>
</section>`;

const screenCheck = (full) => `<div class="screen" id="screen" data-screen>
    <div class="screen-num"><output data-hz aria-live="polite">00</output><span>Hz</span></div>
    <div class="screen-copy">
      <p data-hz-text>Measuring how fast this screen is refreshing.</p>
      <details class="fix"${full ? ' open' : ''}><summary><span>Set it to full speed</span></summary>
        <ol><li>Right-click the desktop and choose Display settings.</li><li>Open Advanced display.</li><li>Pick your gaming monitor if you have more than one.</li><li>Choose the highest refresh rate in the list.</li></ol>
      </details>
      <button class="btn ghost small" data-hz-again><span>Measure again</span></button>
    </div>
  </div>`;

/* ---------- Home ---------- */
const games = GUIDES.filter(g => g.kind === 'Games');
page({
  path: '/', cls: 'home', title: 'YXCHUB', desc: 'Free FPS guides and tools for Windows and the shooters you play. Test your screen, find your bottleneck and fix the settings that cost the most.',
  body: `<section class="hero">
  ${paint({ seed: 11, cls: 'hero-paint', base: 430, reach: 250, slant: 130, density: 1.5, w: 800, bg: scratch })}
  <div class="wrap hero-in">
    <div class="hero-copy">
      <h1><span>Your game.</span> <span class="red">Your setup.</span></h1>
      <p class="lead">YXCHUB helps you tune Windows, your graphics settings and your textures, so shooters run smoother on the PC you already have.</p>
      <div class="btns">${btn('Test my setup', '/tools', 'primary', 'data-flare')}${btn('Read the guides', '/guides', 'ghost', 'data-flare')}</div>
    </div>
    <div class="hero-art" data-mascot>
      <div class="mascot">
        <img src="/img/mascot.webp" width="950" height="868" alt="YXCHUB mascot: a black crowned face with silver edges and red eyes" fetchpriority="high">
        <svg class="eyes" viewBox="0 0 950 868" aria-hidden="true"><path d="M291 477Q390 512 459 541Q420 556 389 559Q350 552 330 530Z"/><path d="M521 545Q600 512 667 471Q655 505 632 529Q600 553 571 558Q545 556 521 545Z"/></svg>
      </div>
    </div>
  </div>
</section>

<section class="wrap block">
  <h2>Check your screen first</h2>
  ${screenCheck(false)}
</section>

<section class="wrap block">
  <div class="split-head"><h2>See what more frames look like</h2><p>All three stars move at the same speed. The only difference is how often each one is drawn.</p></div>
  <div class="lanes" data-lanes>
    <canvas height="330" role="img" aria-label="Three stars crossing the screen at the same speed, drawn at different frame rates. Higher frame rates look smoother."></canvas>
    <div class="lanes-bar"><div class="seg" role="group" aria-label="Star speed"><button data-speed="0.6">Slow</button><button data-speed="1" aria-pressed="true">Normal</button><button data-speed="1.8">Fast</button></div><button class="text-btn" data-pause>Pause</button></div>
  </div>
</section>

<section class="games">
  <div class="wrap"><div class="split-head"><h2>Pick your game</h2><p>Each guide starts with the one change that matters most, then gives you the full list to copy.</p></div></div>
  <div class="game-list">
    ${games.map(g => `<a class="game" href="/guides/${g.slug}"><span class="wrap"><strong>${esc(g.short)}</strong><em>${esc(g.win)}</em></span></a>`).join('\n    ')}
  </div>
  <div class="wrap after-list">${btn('See all guides', '/guides', 'ghost')}</div>
</section>

<section class="wrap block making">
  <div><h2>Packs are on the way</h2><p>Packs are finished setups, so you can skip the menus. Nothing is for sale yet. These three come first.</p>${btn('See what is planned', '/packs', 'ghost')}</div>
  <ul>${PACKS.map(p => `<li><a href="/packs#${p.id}"><strong>${esc(p.name)}</strong><span>${esc(p.line)}</span></a></li>`).join('')}</ul>
</section>
${community()}`,
});

/* ---------- Packs ---------- */
page({
  path: '/packs', title: 'Packs', desc: 'Ready-made game and Windows setups from YXCHUB. The first three packs are in progress.',
  body: `${head('Packs', 'A pack is a finished setup, so you do not have to work through every menu yourself. The first three are being built now, and nothing is for sale yet.', 4)}
<section class="wrap packs">
  ${PACKS.map(p => `<article class="pack" id="${p.id}">
    <div class="pack-main"><h2>${esc(p.name)}</h2><p class="lead">${esc(p.line)}</p><p class="state"><i></i>${esc(p.state)}</p></div>
    <div class="pack-side"><h3>What it covers</h3><ul class="ticks">${p.covers.map(c => `<li>${icon.star}${esc(c)}</li>`).join('')}</ul><h3>Who it is for</h3><p>${esc(p.forWho)}</p></div>
  </article>`).join('\n  ')}
</section>
<section class="wrap block promise">
  <h2>What our packs stay away from</h2>
  <p class="lead">Packs only change settings you could change yourself. They do not touch a game while it is running, its anti-cheat, or files it does not allow you to edit. No aim help, no seeing through walls, nothing that gets you banned.</p>
  <div class="btns">${discord('Get told when packs land')}${btn('Use the free guides', '/guides', 'ghost')}</div>
</section>`,
});

/* ---------- Guides ---------- */
page({
  path: '/guides', title: 'Guides', desc: 'Free FPS guides for Fortnite, Apex Legends, Rust, ARC Raiders, Minecraft and Windows.',
  body: `${head('Guides', 'Free, short and in the order you should do them. New to this? Start with finding your bottleneck.', 7)}
<section class="wrap library" data-library>
  <div class="tools-row"><div class="seg" role="group" aria-label="Filter guides"><button data-kind="" aria-pressed="true">All</button><button data-kind="Games">Games</button><button data-kind="PC setup">PC setup</button></div>
  <label class="field"><span class="sr">Filter by name</span><input type="search" placeholder="Filter by name or setting" data-filter></label></div>
  <ul class="rows">${GUIDES.map(g => `<li data-kind="${g.kind}" data-text="${esc((g.title + ' ' + g.win + ' ' + g.sections.flatMap(s => (s.table || []).map(r => r[0])).join(' ')).toLowerCase())}"><a class="row" href="/guides/${g.slug}"><strong>${esc(g.short)}</strong><span>${esc(g.win)}</span><small data-progress="${g.slug}" data-total="${steps(g)}"></small></a></li>`).join('')}</ul>
  <p class="none" hidden>No guide matches that. Try a game name, or a setting like “shadows”.</p>
</section>
${community()}`,
});

for (const g of GUIDES) {
  let n = 0;
  const total = steps(g);
  const body = g.sections.map(s => {
    let h = `<section><div class="sec-head"><h2>${esc(s.h)}</h2>${s.table ? '<button class="btn ghost small" data-copy-table><span>Copy settings</span></button>' : ''}</div>`;
    if (s.p) h += `<p>${esc(s.p)}</p>`;
    if (s.steps) h += `<ol class="steps">${s.steps.map(([t, d]) => `<li><label><input type="checkbox" data-step="${n++}"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7"/></svg></i><span><strong>${esc(t)}</strong><small>${esc(d)}</small></span></label></li>`).join('')}</ol>`;
    if (s.table) h += `<table><thead><tr><th scope="col">Setting</th><th scope="col">Set it to</th><th scope="col">Why</th></tr></thead><tbody>${s.table.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table>`;
    return h + '</section>';
  }).join('');
  const others = GUIDES.filter(o => o !== g && o.kind === g.kind).slice(0, 3);
  page({
    path: `/guides/${g.slug}`, title: g.title, desc: g.lead,
    body: `${head(esc(g.title), esc(g.lead), 20 + GUIDES.indexOf(g))}
<div class="wrap guide" data-guide="${g.slug}">
  <article>${body}
    ${g.next ? `<p class="next">${btn(g.next[1], '/' + g.next[0])}</p>` : ''}
    ${g.sources ? `<p class="source">Checked in December 2026 against ${g.sources.map(([l, u]) => `<a href="${u}" ${ext}>${l}</a>`).join(' and ')}. Menus move around after updates.</p>` : ''}
  </article>
  <aside>
    <div class="win"><h2>Biggest win</h2><p>${esc(g.win)}</p></div>
    ${total ? `<div class="prog"><p><b data-done>0</b> of ${total} steps done</p><div class="meter"><i data-meter></i></div><button class="text-btn" data-reset hidden>Start over</button></div>` : ''}
    <div class="more"><h2>${g.kind === 'Games' ? 'Other games' : 'Read next'}</h2>${others.map(o => `<a href="/guides/${o.slug}">${esc(o.short)}</a>`).join('')}</div>
  </aside>
</div>`,
  });
}

/* ---------- Tools ---------- */
page({
  path: '/tools', title: 'Tools', desc: 'Check your real refresh rate, find out if your processor or graphics card is holding you back, and get the right frame cap.',
  body: `${head('Tools', 'Three quick checks that tell you what to fix first. They run in your browser and send nothing anywhere.', 9)}
<section class="wrap block">
  <h2>Screen check</h2>
  ${screenCheck(true)}
</section>
<section class="wrap block tool" id="bottleneck" data-bottleneck>
  <div><h2>Bottleneck finder</h2><p>Play somewhere busy for a minute, then fill this in. Your graphics driver’s overlay shows both numbers.</p>
    <form>
      <label class="field"><span>FPS in a fight</span><input type="number" inputmode="numeric" min="1" max="999" name="fps" placeholder="90"></label>
      <label class="field"><span>Your monitor’s refresh rate</span><input type="number" inputmode="numeric" min="30" max="999" name="hz" placeholder="144" data-hz-input></label>
      <label class="field range"><span>Graphics card usage <b data-gpu-out>75%</b></span><input type="range" min="10" max="100" value="75" name="gpu"></label>
      <fieldset><legend>When you lowered the resolution, FPS</legend><div class="seg"><button type="button" data-res="up">Went up a lot</button><button type="button" data-res="same">Barely moved</button><button type="button" data-res="" aria-pressed="true">Not tested</button></div></fieldset>
    </form>
  </div>
  <div class="verdict" aria-live="polite"><h3 data-v-title>Fill in your FPS to start</h3><p data-v-text>You will get a likely answer and the settings to try first.</p><div data-v-links></div></div>
</section>
<section class="wrap block tool" id="cap" data-cap>
  <div><h2>Frame cap calculator</h2><p>A cap keeps your frame rate steady. The right number depends on your monitor.</p>
    <form>
      <label class="field"><span>Refresh rate</span><input type="number" inputmode="numeric" min="30" max="999" name="hz" value="144" data-hz-input></label>
      <fieldset><legend>G-SYNC or FreeSync</legend><div class="seg"><button type="button" data-vrr="1" aria-pressed="true">On</button><button type="button" data-vrr="0">Off or not sure</button></div></fieldset>
    </form>
  </div>
  <div class="verdict cap"><p class="cap-num"><output data-cap-out>141</output><span>FPS</span></p><p data-cap-text></p><button class="btn primary small" data-cap-copy><span>Copy number</span></button></div>
</section>
${community()}`,
});

/* ---------- Partners ---------- */
page({
  path: '/partners', title: 'Partners', desc: 'Creator, referral and reseller programs from YXCHUB.',
  body: `${head('Partners', 'Four ways to work with us. The paid programs open with the first packs, and you can apply now.', 13)}
<section class="wrap partners">
  ${PARTNERS.map(p => `<article id="${p.id}"><div><h2>${esc(p.name)}</h2><p class="lead">${esc(p.line)}</p></div><div>${p.terms.length ? `<dl>${p.terms.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}<p>${esc(p.how)}</p>${discord(p.cta, 'ghost')}</div></article>`).join('\n  ')}
</section>`,
});

/* ---------- Support ---------- */
const tpl = `Game:\nFPS now / FPS I want:\nProcessor:\nGraphics card:\nMemory:\nMonitor refresh rate:\nWhat I already tried:`;
page({
  path: '/support', title: 'Support', desc: 'Get help with a guide, a setting or a drop in FPS.',
  body: `${head('Support', 'Real people answer on Discord. Bring your specs and you will get a useful answer faster.', 17)}
<section class="wrap block tool">
  <div><h2>Ask for help</h2><p>Copy this, fill it in and post it in the server. It covers what we would ask you anyway.</p><div class="btns">${discord('Open Discord')}<button class="btn ghost" data-copy-text="tpl"><span>Copy the template</span></button></div></div>
  <pre id="tpl" class="verdict">${tpl}</pre>
</section>
<section class="wrap block faq"><h2>Common questions</h2><div>${FAQ.map(([q, a]) => `<details><summary><span>${esc(q)}</span></summary><p>${esc(a)}</p></details>`).join('')}</div></section>`,
});

page({
  path: '/404', title: 'Page not found', desc: 'This page does not exist.',
  body: `${head('Nothing here', 'That page moved or never existed. The site was rebuilt, so older links may not work.', 23, `<div class="btns">${btn('Go home', '/')}${btn('Browse guides', '/guides', 'ghost')}</div>`)}<div class="spacer"></div>`,
});

for (const p of pages) {
  const file = p.path === '/' ? 'index.html' : p.path.slice(1) + '.html';
  mkdirSync(dirname(join(out, file)), { recursive: true });
  writeFileSync(join(out, file), layout(p));
}
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(p => p.path !== '/404').map(p => `<url><loc>${SITE}${p.path}</loc></url>`).join('')}</urlset>\n`);
console.log(`Built ${pages.length} pages into public/`);
