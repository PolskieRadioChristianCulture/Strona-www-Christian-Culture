'use strict';
/* Fundacja Christian Culture — interakcje i scena 3D (czysty WebGL, bez bibliotek) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- menu ---------- */
  const menu = $('.menu'), nav = $('#navlinks');
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });

  /* ---------- udostępnianie ---------- */
  $('#share').addEventListener('click', async () => {
    const status = $('#share-status'), url = 'https://polskieradio.cc/fundacja';
    try {
      if (navigator.share) await navigator.share({ title: 'Fundacja Christian Culture', url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); status.textContent = 'Adres skopiowany.'; }
      else status.textContent = 'Adres do udostępnienia: ' + url;
    } catch (e) { if (e.name !== 'AbortError') status.textContent = 'Adres do udostępnienia: ' + url; }
  });

  /* ---------- motyw jasny / ciemny ---------- */
  const isDark = () => root.getAttribute('data-theme') === 'dark';
  const themeBtn = $('.theme-toggle'), themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const d = isDark();
    if (themeBtn) { themeBtn.setAttribute('aria-pressed', String(d)); themeBtn.setAttribute('aria-label', d ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'); }
    if (themeMeta) themeMeta.setAttribute('content', d ? '#070f1c' : '#ffffff');
    document.dispatchEvent(new Event('cc-theme'));
  };
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const t = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('cc-theme', t); } catch (e) {}
  });
  new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // bez ręcznego wyboru strona podąża za motywem systemu, także po jego zmianie
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const hasChoice = () => { try { return !!localStorage.getItem('cc-theme'); } catch (e) { return false; } };
  const onSys = () => { if (!hasChoice()) root.setAttribute('data-theme', sysDark.matches ? 'dark' : 'light'); };
  if (sysDark.addEventListener) sysDark.addEventListener('change', onSys); else if (sysDark.addListener) sysDark.addListener(onSys);
  syncTheme();

  /* ---------- statut: rozwiń / zwiń wszystko ---------- */
  const toggleAll = $('#toggle-all');
  if (toggleAll) {
    const chapters = $$('.chapter');
    const sync = () => { const all = chapters.every(d => d.open); toggleAll.textContent = all ? 'Zwiń wszystko' : 'Rozwiń wszystko'; toggleAll.setAttribute('aria-pressed', String(all)); };
    toggleAll.addEventListener('click', () => { const open = !chapters.every(d => d.open); chapters.forEach(d => { d.open = open; }); sync(); });
    chapters.forEach(d => d.addEventListener('toggle', sync));
  }

  /* ---------- marquee: druga kopia dla płynnej pętli ---------- */
  const track = $('.track');
  if (track) {
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    $$('a', clone).forEach(a => a.tabIndex = -1);
    track.after(clone);
  }

  /* ---------- licznik kwoty ---------- */
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + ' zł';
  function countUp(el) {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), dur = 1800;
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(end * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- reveal przy przewijaniu ---------- */
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      el.classList.add('in');
      io.unobserve(el);
      const amt = $('[data-count]', el); if (amt) countUp(amt);
      if (el.classList.contains('tilt')) setTimeout(() => el.classList.add('settled'), 1300);
    }
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- aktywna pozycja menu ---------- */
  const links = new Map($$('nav a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a]));
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const a = links.get(en.target.id); if (!a) return;
      if (en.isIntersecting) { links.forEach(l => l.classList.remove('active')); a.classList.add('active'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) navIO.observe(s); });

  /* ---------- przewijanie: pasek postępu, nagłówek, paralaksa ---------- */
  const header = $('.site-header'), bar = $('.progress span');
  const para = $$('.photo3d, .join-bg');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    header.classList.toggle('scrolled', y > 30);
    if (reduce) return;
    for (const el of para) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      const target = el.classList.contains('join-bg') ? el : el.querySelector('img');
      target.style.setProperty('--py', (k * -50).toFixed(1) + 'px');
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- efekty wskaźnika (tylko mysz) ---------- */
  if (fine && !reduce) {
    const spot = $('.spot');
    addEventListener('pointermove', e => {
      root.classList.add('has-pointer');
      spot.style.setProperty('--x', e.clientX + 'px');
      spot.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
    document.addEventListener('pointerleave', () => root.classList.remove('has-pointer'));

    $$('.tilt').forEach(el => {
      const max = el.classList.contains('card') ? 12 : 7;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.classList.add('tilting');
        el.style.setProperty('--ry', ((px - .5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((.5 - py) * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('tilting');
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });

    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
        b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  /* =========================================================
     Scena 3D: emblemat z tysięcy świecących cząsteczek
     ========================================================= */
  const canvas = $('#gl'), hero = $('.hero');
  const gl = canvas && canvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'high-performance' });
  if (!gl) { root.classList.add('no-gl'); return; }

  const VS = `
  attribute vec3 aStart; attribute vec3 aTarget; attribute vec3 aColor; attribute vec2 aMeta; // meta: seed, kind(0 emblem/1 star)
  uniform float uTime, uMorph, uScatter, uPulse, uPR, uAspect, uScale, uF, uDist, uDark;
  uniform vec2 uRot, uOffset;
  varying vec3 vColor; varying float vAlpha;
  vec3 rotY(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z); }
  vec3 rotX(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(p.x, c*p.y-s*p.z, s*p.y+c*p.z); }
  void main(){
    float seed = aMeta.x, star = aMeta.y;
    vec3 p;
    float alpha = 1.0;
    if (star < .5) {
      float t = clamp((uMorph - seed*.4)/.6, 0., 1.);
      float e = t*t*(3.-2.*t);
      vec3 s = rotY(aStart, (1.-e)*4.0);
      p = mix(s, aTarget, e);
      // oddech + mikro-drgania
      p += .012*vec3(sin(uTime*1.3+seed*61.), cos(uTime*1.1+seed*37.), sin(uTime*.9+seed*17.));
      // fala po kliknięciu
      float r = length(aTarget.xy);
      p += normalize(aTarget + vec3(0.,0.,.001)) * uPulse * .22 * sin(r*9. - uTime*9.) * exp(-r*.6);
      // rozproszenie przy przewijaniu
      p += normalize(aStart) * uScatter * (1.2 + seed*2.5);
      p *= uScale;
      alpha = mix(.2, .85, e) * (1. - uScatter*.8);
    } else {
      p = rotY(aStart, uTime*.015);
      alpha = .45 + .55*sin(uTime*(1.+seed*2.) + seed*80.);
      alpha *= mix(.35, .55, uDark);
    }
    p = rotX(rotY(p, uRot.y * (star < .5 ? 1. : .35)), uRot.x * (star < .5 ? 1. : .35));
    if (star < .5) p.xy += uOffset;
    p.z -= uDist;
    gl_Position = vec4(p.x*uF/uAspect, p.y*uF, 0., -p.z);
    float size = star < .5 ? (1.8 + seed*2.6) : (1.2 + seed*2.0);
    gl_PointSize = size * uPR * 4.2 / -p.z * (star < .5 ? (.65 + .35*uScale) : 1.);
    vec3 c = aColor;
    if (uDark > .5) {
      bool gold = c.r > c.b;
      c = gold ? min(c * 1.35, vec3(1.)) : mix(vec3(1., .95, .86), vec3(.55, .72, 1.), step(.4, c.b));
    }
    vColor = c;
    vAlpha = max(alpha, 0.);
  }`;
  const FS = `
  precision mediump float;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .12, d) * vAlpha;
    gl_FragColor = vec4(vColor * a, a);
  }`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw gl.getProgramInfoLog(prog);
  } catch (err) { root.classList.add('no-gl'); return; }
  gl.useProgram(prog);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { time: U('uTime'), morph: U('uMorph'), scatter: U('uScatter'), pulse: U('uPulse'), pr: U('uPR'), aspect: U('uAspect'), scale: U('uScale'), f: U('uF'), dist: U('uDist'), rot: U('uRot'), off: U('uOffset'), dark: U('uDark') };

  const small = innerWidth < 780;
  const N_EMBLEM = small ? 5200 : 8500, N_STARS = small ? 700 : 1500;

  function buildFromImage(img) {
    const S = 220, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, S, S);
    const d = x.getImageData(0, 0, S, S).data, px = [];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const k = (j * S + i) * 4; if (d[k + 3] > 120) px.push([i, j, d[k], d[k + 1], d[k + 2]]);
    }
    return px;
  }

  function buildBuffers(px) {
    const total = N_EMBLEM + N_STARS;
    const start = new Float32Array(total * 3), target = new Float32Array(total * 3), col = new Float32Array(total * 3), meta = new Float32Array(total * 2);
    const S = 220, rnd = Math.random;
    for (let n = 0; n < N_EMBLEM; n++) {
      const [i, j, r, g, b] = px[(rnd() * px.length) | 0];
      const x = ((i + rnd()) / S - .5) * 2.3, y = -((j + rnd()) / S - .5) * 2.3;
      const gold = r > b + 40;
      let z = (rnd() - .5) * .14;
      if (gold) z += .12;
      if (y < -.05) z -= .22 * x * x;        // krzywizna otwartej księgi
      if (Math.abs(x) < .12 && y > -.2) z += .1; // krzyż wysunięty do przodu
      target.set([x, y, z], n * 3);
      // start: losowa kula
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), R = 2.4 + rnd() * 2.6;
      start.set([R * Math.sin(ph) * Math.cos(th), R * Math.sin(ph) * Math.sin(th), R * Math.cos(ph)], n * 3);
      const v = .75 + rnd() * .35;
      if (gold) col.set([.74 * v, .55 * v, .2 * v], n * 3);
      else if (rnd() < .15) col.set([.2 * v, .38 * v, .62 * v], n * 3);
      else col.set([.06 * v, .15 * v, .26 * v], n * 3);
      meta.set([rnd(), 0], n * 2);
    }
    for (let n = N_EMBLEM; n < total; n++) {
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), R = 2.5 + rnd() * 7;
      const p = [R * Math.sin(ph) * Math.cos(th), R * Math.sin(ph) * Math.sin(th) * .7, R * Math.cos(ph) - 1];
      start.set(p, n * 3); target.set(p, n * 3);
      const v = .5 + rnd() * .5;
      col.set(rnd() < .5 ? [.78 * v, .6 * v, .28 * v] : [.3 * v, .45 * v, .68 * v], n * 3);
      meta.set([rnd(), 1], n * 2);
    }
    const attr = (name, data, size) => {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    attr('aStart', start, 3); attr('aTarget', target, 3); attr('aColor', col, 3); attr('aMeta', meta, 2);
    return total;
  }

  let count = 0, W = 0, H = 0, layout = { scale: 1, ox: 0, oy: 0 };
  const F = 2.0, DIST = 4.0;
  function resize() {
    const pr = Math.min(devicePixelRatio || 1, innerWidth < 780 ? 1.5 : 1.75);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * pr); canvas.height = Math.round(H * pr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const aspect = W / H;
    let cx, cy;
    if (W >= 780) {
      layout.scale = Math.min(1.05, .52 * DIST / (1.15 * F), .34 * aspect * DIST / (1.15 * F));
      cx = W >= 1100 ? .44 : .5; cy = 0;
      layout.ox = cx * DIST * aspect / F; layout.oy = 0;
    } else {
      layout.scale = Math.min(.62 * aspect * DIST / (1.15 * F), .25 * DIST / (1.15 * F));
      cx = 0; cy = .5;
      layout.ox = 0; layout.oy = cy * DIST / F;
    }
    hero.style.setProperty('--cx', ((cx + 1) / 2 * 100).toFixed(1) + '%');
    hero.style.setProperty('--cy', ((1 - cy) / 2 * 100).toFixed(1) + '%');
    gl.uniform1f(u.pr, pr); gl.uniform1f(u.aspect, aspect); gl.uniform1f(u.f, F); gl.uniform1f(u.dist, DIST);
    gl.uniform1f(u.scale, layout.scale); gl.uniform2f(u.off, layout.ox, layout.oy);
  }

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // stan interakcji
  let mx = 0, my = 0, rx = 0, ry = 0, pulse = 0, t0 = 0, visible = true, running = false;
  const morphDur = 3200;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { mx = my = 0; });
  hero.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) pulse = 1; });
  addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    mx = Math.max(-1, Math.min(1, e.gamma / 30)); my = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  }, { passive: true });

  function frame(now) {
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    const morph = reduce ? 1 : Math.min(1, (now - t0) / morphDur);
    const scatter = reduce ? 0 : Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * .9)));
    const tRy = mx * .55 + (reduce ? 0 : Math.sin(t * .35) * .32);
    const tRx = my * .3 + (reduce ? 0 : Math.sin(t * .23) * .08);
    ry += (tRy - ry) * .05; rx += (tRx - rx) * .05;
    pulse *= .975;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.time, t); gl.uniform1f(u.morph, morph); gl.uniform1f(u.scatter, scatter);
    gl.uniform1f(u.pulse, pulse); gl.uniform2f(u.rot, rx, ry);
    const dk = isDark(); gl.uniform1f(u.dark, dk ? 1 : 0);
    if (dk) gl.blendFunc(gl.ONE, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS, 0, count);
    if (!reduce && visible && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function start() { if (!running && count) { running = true; requestAnimationFrame(frame); } }

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  document.addEventListener('cc-theme', () => start());
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduce) start(); }, 120); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('no-gl'); });

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    try {
      const px = buildFromImage(img);
      if (!px.length) throw 0;
      count = buildBuffers(px);
      resize(); start();
    } catch (e) { root.classList.add('no-gl'); }
  };
  img.onerror = () => root.classList.add('no-gl');
  img.src = $('.hero-fallback').currentSrc || $('.hero-fallback').src;
})();
