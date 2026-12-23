const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Old links used #/products/rust/product-1. Send them to the real page. */
if (location.pathname === '/' && location.hash.startsWith('#/')) {
  const [a, b] = location.hash.slice(2).split('/').filter(Boolean);
  if (['products', 'accounts', 'partners', 'guides', 'tutorials', 'status', 'support'].includes(a)) location.replace(`/${a}${b && ['products', 'accounts', 'partners'].includes(a) ? '/' + b : ''}`);
}

/* Header, menu, dropdown */
const top = $('.top'), menu = $('#menu'), drop = $('.drop > button');
const setMenu = o => { top.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
const setDrop = o => drop.setAttribute('aria-expanded', o);
const onScroll = () => top.classList.toggle('on', scrollY > 12);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
menu.addEventListener('click', () => setMenu(!top.classList.contains('open')));
drop.addEventListener('click', () => setDrop(drop.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => { if (!e.target.closest('.drop')) setDrop(false); if (!e.target.closest('.top')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') { setDrop(false); setMenu(false); } });

/* Light that follows the pointer across every panel and button nearby */
if (matchMedia('(hover: hover)').matches) {
  const lit = $$('[data-light]'); let ev = null;
  const move = () => { const { clientX: x, clientY: y } = ev; ev = null;
    for (const el of lit) { const r = el.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) continue; el.style.setProperty('--x', `${x - r.left}px`); el.style.setProperty('--y', `${y - r.top}px`); } };
  addEventListener('pointermove', e => { if (!ev) requestAnimationFrame(move); ev = e; }, { passive: true });
}

/* Search */
const dlg = $('#search'), q = $('#q'), results = $('#results'), index = JSON.parse($('#index').textContent); let pick = 0;
const mark = () => { const l = $$('a', results); l.forEach((a, i) => a.setAttribute('aria-selected', i === pick)); l[pick]?.scrollIntoView({ block: 'nearest' }); };
const find = () => {
  const w = q.value.toLowerCase().split(/\s+/).filter(Boolean), hits = index.filter(i => w.every(x => `${i.t} ${i.d}`.toLowerCase().includes(x))).slice(0, 12);
  results.replaceChildren(...(hits.length ? hits.map(h => { const a = Object.assign(document.createElement('a'), { href: h.u, textContent: h.t }); a.append(Object.assign(document.createElement('small'), { textContent: h.d })); return a; }) : [Object.assign(document.createElement('p'), { textContent: 'No matching results.' })]));
  pick = 0; mark();
};
const openSearch = () => { if (!dlg.open) { dlg.showModal(); q.value = ''; find(); q.focus(); } };
$('#search-open').addEventListener('click', openSearch);
q.addEventListener('input', find);
q.addEventListener('keydown', e => { const n = $$('a', results).length;
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) { e.preventDefault(); pick = (pick + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(); }
  if (e.key === 'Enter') { e.preventDefault(); $$('a', results)[pick]?.click(); } });
results.addEventListener('pointermove', e => { const i = $$('a', results).indexOf(e.target.closest('a')); if (i >= 0 && i !== pick) { pick = i; mark(); } });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('#results a')) dlg.close(); });
addEventListener('keydown', e => { if ((e.key === '/' && !e.target.closest('input')) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); } });

/* List filter */
const filter = $('[data-filter]');
filter?.addEventListener('input', () => { let n = 0; $$('[data-list] li').forEach(li => { li.hidden = !li.dataset.text.includes(filter.value.toLowerCase().trim()); n += !li.hidden; }); $('.none').hidden = n > 0; });

/* ---------- Hero: the mascot relit in real time ---------- */
const hero = $('[data-hero]');
if (hero) startHero().catch(() => {});

async function startHero() {
  const cv = $('canvas', hero), img = $('[data-mascot]', hero), gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const glow = new Image(); glow.src = '/img/glow.png';
  await Promise.all([img.decode(), glow.decode()]);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 R,P;uniform vec4 B;uniform float T,I,K,D;uniform sampler2D M,G;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lum(vec2 u){vec4 t=texture2D(M,u);return dot(t.rgb,vec3(.33));}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),uv=(px-B.xy)/B.zw,c=B.xy+B.zw*.5;
  // backdrop: a dot field that carries slow waves out from the mascot
  vec3 col=vec3(.0314,.0314,.0392);
  vec2 g=(uv-.5)/1.9+.5;float in1=step(0.,g.x)*step(g.x,1.)*step(0.,g.y)*step(g.y,1.);
  float gw=texture2D(G,clamp(g,0.,1.)).r*in1;
  col+=vec3(.78,.03,.10)*gw*(.62+.08*sin(T*.9))*I;
  float s=32.*D;vec2 q=mod(px,s)-s*.5;float dc=length(floor(px/s)*s+s*.5-c)/D;
  float dot1=smoothstep(1.5*D,.5*D,length(q));
  float wave=pow(.5+.5*sin(dc*.017-T*1.15),10.)*exp(-dc*.0021);
  float near=exp(-length(px-P)/(130.*D))*K;
  col+=dot1*(vec3(.10)*exp(-dc*.0012)+vec3(1.,.18,.27)*(wave*.95+near*.8));
  // short signal break every few seconds
  float cy=mod(T,6.5),gt=step(cy,.22)*step(6.5,T),row=floor(uv.y*26.);
  float off=(h(vec2(row,floor(T*26.)))-.5)*.07*gt*step(.66,h(vec2(row*2.3,floor(T*19.))));
  vec2 u=uv+vec2(off,0.);
  float on=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
  if(on>.5){
    vec4 m=texture2D(M,u);
    float scan=I*1.2-.1,rev=smoothstep(0.,.012,scan-uv.y);
    float l=dot(m.rgb,vec3(.33)),mx=max(m.r,max(m.g,m.b)),mn=min(m.r,min(m.g,m.b)),sat=(mx-mn)/(mx+.001);
    float metal=smoothstep(.2,.46,l)*(1.-smoothstep(.15,.4,sat));
    vec2 e=vec2(2.2/950.,2.2/868.);
    float gx=lum(u+vec2(e.x,0.))-lum(u-vec2(e.x,0.)),gy=lum(u+vec2(0.,e.y))-lum(u-vec2(0.,e.y));
    vec3 N=normalize(vec3(-gx*2.6,-gy*2.6,.62));
    vec2 idle=vec2(.5+.62*cos(T*.55),.36+.42*sin(T*.55)),lp=mix(idle,(P-B.xy)/B.zw,K);
    vec3 L=normalize(vec3(lp-uv,.42)),H=normalize(L+vec3(0.,0.,1.));
    float dl=length(lp-uv),sp=pow(max(dot(N,H),0.),26.)*exp(-dl*1.7),df=max(dot(N,L),0.)*exp(-dl*1.2);
    vec3 k=m.rgb*(.82+.5*df)+metal*vec3(.93,.96,1.)*(sp*1.15+df*.16);
    // red light spilling round the edges from behind
    float ed=1.-texture2D(M,u+normalize(uv-.5+.0001)*.012).a;
    k+=vec3(1.,.10,.18)*ed*m.a*.55;
    // eyes
    float ey=smoothstep(.22,.5,m.r-max(m.g,m.b))*smoothstep(.50,.53,uv.y)*smoothstep(.67,.64,uv.y)*smoothstep(.28,.31,uv.x)*smoothstep(.73,.70,uv.x);
    k+=vec3(1.,.10,.16)*ey*(.62+.22*sin(T*2.1)+gt*.6);
    // scan
    float sy=mod(T,6.5)/6.5*1.7-.3,sb=exp(-abs(uv.y-sy)*38.);
    k+=metal*vec3(1.,.16,.25)*sb*1.1+m.a*vec3(1.,.2,.3)*exp(-abs(uv.y-sy)*420.)*.35;
    k.r+=gt*(texture2D(M,u+vec2(.012,0.)).r-m.r)*.9;
    col=mix(col,k+col*(1.-m.a),rev);
    col+=vec3(1.,.25,.34)*exp(-abs(uv.y-scan)*190.)*step(I,.999)*(.25+m.a);
  }
  vec2 e1=(uv-vec2(.395,.6))*vec2(1.,1.5),e2=(uv-vec2(.618,.6))*vec2(1.,1.5);
  col+=vec3(1.,.05,.12)*(exp(-dot(e1,e1)*95.)+exp(-dot(e2,e2)*95.))*.2*I;
  col=mix(vec3(.0314,.0314,.0392),col,smoothstep(0.,.16,1.-px.y/R.y)*smoothstep(-.02,.07,px.y/R.y+.05));
  col+=(h(px+fract(T))-.5)/255.*1.5;
  gl_FragColor=vec4(col,1.);
}`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['R', 'P', 'B', 'T', 'I', 'K', 'D', 'M', 'G'].map(n => [n, gl.getUniformLocation(pr, n)]));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  [img, glow].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // power-of-two copy so the large mascot can use mipmaps and stay smooth when small
    let src = im; if (!i) { src = document.createElement('canvas'); src.width = src.height = 1024; const x = src.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 1024, 1024); }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (!i) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); });
  gl.uniform1i(U.M, 0); gl.uniform1i(U.G, 1);
  let D, box, px = 0, py = 0, tx = 0, ty = 0, k = 0, tk = 0, seen = true, raf = 0, t0 = performance.now(), last = t0, time = 0;
  const fit = () => { D = Math.min(devicePixelRatio || 1, 1.5); const r = cv.getBoundingClientRect(), m = img.getBoundingClientRect(); cv.width = r.width * D; cv.height = r.height * D; gl.viewport(0, 0, cv.width, cv.height); box = [m.left - r.left, m.top - r.top, m.width, m.height]; };
  const draw = now => {
    raf = 0; time += Math.min(0.05, (now - last) / 1000); last = now;
    px += (tx - px) * 0.09; py += (ty - py) * 0.09; k += (tk - k) * 0.05;
    const w = cv.width / D, h = cv.height / D, sx = k * (px / w - 0.5) * 18, sy = k * (py / h - 0.5) * 14;
    const intro = calm ? 1 : Math.min(1, (now - t0) / 1500);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.P, px * D, py * D); gl.uniform4f(U.B, (box[0] + sx) * D, (box[1] + sy) * D, box[2] * D, box[3] * D);
    gl.uniform1f(U.T, calm ? 3 : time); gl.uniform1f(U.I, 1 - Math.pow(1 - intro, 2)); gl.uniform1f(U.K, k); gl.uniform1f(U.D, D);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (seen && !calm) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  fit(); hero.classList.add('gl'); go();
  new ResizeObserver(() => { fit(); go(); }).observe(hero);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); }).observe(hero);
  if (!calm && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!tk) { px = tx; py = ty; } tk = 1; }, { passive: true });
    hero.addEventListener('pointerleave', () => { tk = 0; });
  }
  cv.addEventListener('webglcontextlost', () => { hero.classList.remove('gl'); cv.style.display = 'none'; seen = false; });
}
