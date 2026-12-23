// Turns content.mjs into plain HTML pages in /public. Vercel runs this on every push.
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { art } from './art.mjs';
import { DISCORD, SITE, GAMES, PRODUCTS, ACCOUNT_GAMES, BAND, PARTNERS, FAQ } from './content.mjs';

const root = dirname(fileURLToPath(import.meta.url)), out = join(root, '..', 'public');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'static'), out, { recursive: true });

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = (...f) => createHash('sha1').update(f.map(x => readFileSync(join(root, 'static', x))).join('')).digest('hex').slice(0, 8);
const v = { css: hash('style.css'), js: hash('app.js') };

const svg = (d, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icon = {
  go: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), out: svg('<path d="M7 17 17 7M9 7h8v8"/>'), down: svg('<path d="m7 10 5 5 5-5"/>'),
  search: svg('<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>'),
  speed: svg('<path d="M4 18a9 9 0 1 1 16 0M12 14l4.5-5"/><circle cx="12" cy="14.5" r="1.4"/>'),
  stack: svg('<path d="m12 4 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 16l8 4 8-4"/>'),
  link: svg('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.3 10.9 7.4-3.7M8.3 13.1l7.4 3.7"/>'),
};
const btn = (label, href, kind = 'primary') => {
  const ext = href.startsWith('http');
  return `<a class="btn ${kind}" data-light href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="roll" data-t="${esc(label)}"><span>${esc(label)}</span></span>${ext ? icon.out : icon.go}</a>`;
};
const discord = (label, kind) => btn(label, DISCORD, kind);

const NAV = [['Home', '/'], ['Products', '/products'], ['Accounts', '/accounts'], ['Partners', null], ['Guides', '/guides'], ['Tutorials', '/tutorials'], ['Status', '/status'], ['Support', '/support']];
const forGame = id => PRODUCTS.filter(p => p.game === id);
const count = id => { const c = forGame(id).length; return c ? `${c} product${c === 1 ? '' : 's'}` : 'Coming soon'; };

const index = [
  ...GAMES.map(g => ({ t: g.name, d: 'Products', u: `/products/${g.id}` })),
  ...PRODUCTS.map(p => ({ t: p.name, d: 'Product', u: `/products/${p.game}` })),
  ...ACCOUNT_GAMES.map(g => ({ t: `${g.name} accounts`, d: 'Accounts', u: `/accounts/${g.id}` })),
  ...PARTNERS.map(p => ({ t: p.name, d: 'Partners', u: `/partners/${p.id}` })),
  ...[['Guides', '/guides'], ['Tutorials', '/tutorials'], ['Status', '/status'], ['Support', '/support']].map(([t, u]) => ({ t, d: 'Page', u })),
];

function layout({ path, title, desc, body, cls = '' }) {
  const top = '/' + (path.split('/')[1] || ''), full = path === '/' ? 'YXCHUB' : `${title} | YXCHUB`;
  const item = ([l, h]) => h ? `<a href="${h}"${top === h ? ' aria-current="page"' : ''}>${l}</a>`
    : `<div class="drop"><button aria-expanded="false" aria-controls="partners-menu"${top === '/partners' ? ' data-on' : ''}>${l}${icon.down}</button><div class="drop-menu" id="partners-menu">${PARTNERS.map(p => `<a href="/partners/${p.id}"${path === `/partners/${p.id}` ? ' aria-current="page"' : ''}>${p.name}</a>`).join('')}</div></div>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#08080a">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="YXCHUB"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/img/share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-64.png" type="image/png"><link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="preload" href="/fonts/saira.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=${v.css}"><script type="module" src="/app.js?v=${v.js}"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="/" aria-label="YXCHUB home"><img src="/img/wordmark.webp" width="1255" height="457" alt="YXCHUB"></a>
  <nav id="nav" aria-label="Main">${NAV.map(item).join('')}</nav>
  <div class="actions"><button class="icon-btn" id="search-open" aria-label="Search" title="Search (press /)">${icon.search}</button>${discord('Discord', 'line small')}<button class="icon-btn burger" id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i></button></div>
</div></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap foot-grid">
  <div><img src="/img/wordmark.webp" width="1255" height="457" alt="YXCHUB" loading="lazy"><p>Performance. Community. Identity.</p></div>
  <div><h2>Explore</h2><a href="/products">Products</a><a href="/accounts">Accounts</a><a href="/status">Status</a></div>
  <div><h2>Resources</h2><a href="/guides">Guides</a><a href="/tutorials">Tutorials</a><a href="/support">Support</a></div>
  <div><h2>Community</h2><a href="${DISCORD}" target="_blank" rel="noopener">Discord</a><a href="/partners/media">Media program</a><a href="/partners/referrals">Referrals</a></div>
</div><div class="wrap legal"><p>© YXCHUB, independent marketplace</p><p>Game names belong to their respective owners.</p></div></footer>
<dialog id="search" aria-label="Search"><form method="dialog" class="search-bar">${icon.search}<input id="q" type="search" placeholder="Search" aria-label="Search the site" autocomplete="off"><button class="close" aria-label="Close search">Esc</button></form><div id="results"></div></dialog>
<script type="application/json" id="index">${JSON.stringify(index).replace(/</g, '\\u003c')}</script>
</body></html>`;
}

const pages = [], page = p => pages.push(p);
const head = (title, lead, { crumb = '', drawing = '' } = {}) => `<section class="head">${drawing ? `<div class="head-art">${art(drawing)}</div>` : ''}<div class="wrap">${crumb ? `<p class="crumb">${crumb}</p>` : ''}<h1>${title}</h1><p class="lead">${lead}</p></div></section>`;
const tile = (g, base, note) => `<a class="tile cut" data-light href="${base}/${g.id}">${art(g.art)}<span class="tile-in"><span><strong>${esc(g.name)}</strong><small>${esc(g.tag)}</small></span><em>${esc(note)}</em></span></a>`;
const cta = () => `<section class="wrap block"><div class="cta cut" data-light><div><h2>See you on Discord.</h2><p>Follow new releases, announcements and creator opportunities, and get help with your products.</p>${discord('Join the community')}</div><img src="/img/mascot.webp" width="950" height="868" alt="" loading="lazy"></div></section>`;
const empty = (title, text, label) => `<div class="empty cut" data-light><h2>${title}</h2><p>${text}</p>${discord(label, 'line')}</div>`;

/* Home */
page({ path: '/', cls: 'home', title: 'YXCHUB', desc: 'Game performance tools, digital products and a community built around your setup.', body: `
<section class="hero" data-hero><canvas aria-hidden="true"></canvas>
  <div class="wrap hero-in"><div class="hero-copy"><h1><span class="ln"><span>Your game.</span></span><span class="ln"><span class="red">Your setup.</span></span></h1>
    <p class="lead">Game performance tools, digital products and a community built around your setup.</p>
    <div class="btns">${btn('Explore products', '/products')}${discord('Join Discord', 'line')}</div></div>
    <div class="hero-art"><img data-mascot src="/img/mascot.webp" width="950" height="868" alt="YXCHUB crowned graffiti mascot" fetchpriority="high"></div></div>
</section>
<section class="wrap band">${BAND.map(([i, t, d]) => `<div>${icon[i]}<div><h2>${t}</h2><p>${d}</p></div></div>`).join('')}</section>
<section class="wrap block"><div class="split"><h2>Choose your game</h2><a class="more" href="/products">All products${icon.go}</a></div>
  <div class="bento">${GAMES.map(g => tile(g, '/products', count(g.id))).join('')}</div></section>
${cta()}` });

/* Products */
const prod = p => `<article class="prod cut" data-light><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><div><b>${esc(p.price)}</b>${discord('Buy on Discord', 'line small')}</div></article>`;
page({ path: '/products', title: 'Products', desc: 'Browse YXCHUB products by game.', body: `${head('Products', 'Texture and performance tools, sorted by game.')}
<section class="wrap block tight">${PRODUCTS.length ? `<div class="prods">${PRODUCTS.map(prod).join('')}</div>` : ''}<div class="grid">${GAMES.map(g => tile(g, '/products', count(g.id))).join('')}</div></section>${cta()}` });
for (const g of GAMES) page({ path: `/products/${g.id}`, title: g.name, desc: `YXCHUB products for ${g.name}.`, body: `${head(esc(g.name), `Texture and performance tools for ${esc(g.name)}.`, { crumb: `<a href="/products">Products</a> / ${esc(g.name)}`, drawing: g.art })}
<section class="wrap block tight">${forGame(g.id).length ? `<div class="prods">${forGame(g.id).map(prod).join('')}</div>` : empty('Nothing released yet', `Details and pricing for ${esc(g.name)} will show up here first, then on Discord.`, 'Get release updates')}</section>` });

/* Accounts */
page({ path: '/accounts', title: 'Accounts', desc: 'Browse YXCHUB account inventory by game.', body: `${head('Accounts', 'Pick a game to see its inventory. Listings appear when stock is added and the game permits transfers.')}
<section class="wrap block tight"><div class="grid">${ACCOUNT_GAMES.map(g => tile(g, '/accounts', 'No listings')).join('')}</div></section>` });
for (const g of ACCOUNT_GAMES) page({ path: `/accounts/${g.id}`, title: `${g.name} accounts`, desc: `${g.name} account inventory.`, body: `${head(esc(g.name) + ' accounts', 'Available listings appear on this page.', { crumb: `<a href="/accounts">Accounts</a> / ${esc(g.name)}`, drawing: g.art })}
<section class="wrap block tight">${empty('No listings yet', `Check back for new ${esc(g.name)} inventory.`, 'Get stock updates')}</section>` });

/* Partners */
for (const p of PARTNERS) page({ path: `/partners/${p.id}`, title: p.name, desc: p.intro, body: `${head(esc(p.name), esc(p.intro))}
${p.facts.length ? `<section class="wrap block tight"><dl class="facts">${p.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
<section class="wrap block how"><h2>How it works</h2><ol>${p.steps.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol></section>` : ''}
<section class="wrap block${p.facts.length ? '' : ' tight'}"><div class="empty cut" data-light><h2>${p.facts.length ? 'Ready to start?' : 'Catch the next one'}</h2><p>${p.facts.length ? 'Applications are handled in the YXCHUB server.' : 'Join the server and turn on announcements.'}</p>${discord(p.cta)}</div></section>` });

/* Guides, tutorials, status */
const list = (title, lead, rows, filter) => `${head(title, lead)}<section class="wrap block tight" data-list>${filter ? `<label class="field">${icon.search}<input type="search" placeholder="Filter by game" aria-label="Filter by game" data-filter></label>` : ''}<ul class="rows">${rows.join('')}</ul><p class="none" hidden>No game matches that.</p></section>`;
const soon = (what, u) => GAMES.map(g => `<li data-text="${esc(g.name.toLowerCase())}"><a class="row" href="${u}/${g.id}"><strong>${esc(g.name)}</strong><span>${what}</span><em>Coming soon</em></a></li>`);
page({ path: '/guides', title: 'Guides', desc: 'Setup instructions, compatibility notes and troubleshooting.', body: list('Guides', 'Written setup instructions, compatibility notes and troubleshooting.', soon('Setup guide', '/products'), true) });
page({ path: '/tutorials', title: 'Tutorials', desc: 'Video walkthroughs and product demonstrations.', body: list('Tutorials', 'Video walkthroughs and product demonstrations.', soon('Video walkthrough', '/products'), true) });
page({ path: '/status', title: 'Status', desc: 'Product availability and maintenance information.', body: list('Status', 'Product availability and maintenance. Nothing has launched yet, so there are no incidents to show.', GAMES.map(g => `<li><a class="row" href="/products/${g.id}"><strong>${esc(g.name)}</strong><span>${esc(g.tag)}</span><em class="state" data-state="${esc(g.status)}">${esc(g.status)}</em></a></li>`)) });

/* Support, 404 */
page({ path: '/support', title: 'Support', desc: 'Get help and find setup documentation.', body: `${head('Support', 'Get help, find setup documentation and talk to the YXCHUB community.')}
<section class="wrap block tight"><ul class="links">${[['Discord', 'Open a ticket and talk to us.', DISCORD], ['Guides', 'Written instructions for your game.', '/guides'], ['Tutorials', 'Video walkthroughs.', '/tutorials'], ['Status', 'What is up and what is not.', '/status']].map(([t, d, u]) => `<li><a class="cut" data-light href="${u}"${u[0] === 'h' ? ' target="_blank" rel="noopener"' : ''}><strong>${t}</strong><span>${d}</span>${u[0] === 'h' ? icon.out : icon.go}</a></li>`).join('')}</ul></section>
<section class="wrap block how"><h2>Frequently asked questions</h2><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>` });
page({ path: '/404', title: 'Page not found', desc: 'This page does not exist.', body: `${head('Page not found', 'This link does not point to a published page.')}<section class="wrap block tight">${btn('Back to home', '/')}</section>` });

for (const p of pages) {
  const file = p.path === '/' ? 'index.html' : p.path.slice(1) + '.html';
  mkdirSync(dirname(join(out, file)), { recursive: true });
  writeFileSync(join(out, file), layout(p));
}
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(p => p.path !== '/404').map(p => `<url><loc>${SITE}${p.path}</loc></url>`).join('')}</urlset>\n`);
console.log(`Built ${pages.length} pages into public/`);
