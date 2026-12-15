/* DEMETER · núcleo compartido por todas las páginas.
   El HTML llega completo desde el build (Astro). Este módulo solo agrega comportamiento:
   satén WebGL, transiciones, cursor, mapa, modales, menú, envío de formularios.
   Nunca usa innerHTML: todo nodo dinámico se crea con la API del DOM. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/* ========================================================
   Datos (incrustados en el HTML por el build)
   ======================================================== */
const dataEl = document.getElementById('dmt-data');
export const DATA = dataEl ? JSON.parse(dataEl.textContent || '{}') : {};
const P = DATA.D || {};

export const $ = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const root = document.documentElement;
export const page = document.body.getAttribute('data-page');
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const hasGsap = true;
const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } },
  del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } }
};

/** Reemplaza {clave} con vars o con los datos de negocio. Devuelve texto plano. */
export function fmt(t, vars) {
  return String(t == null ? '' : t).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? String(vars[k]) : k in P ? String(P[k]) : m));
}

/** Crea un elemento. attrs admite class, text y cualquier atributo; children: nodos o textos. */
export function h(tag, attrs, children) {
  const el = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach((k) => {
    const v = attrs[k];
    if (v == null || v === false) return;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  });
  (children || []).forEach((c) => { if (c != null) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return el;
}
const SVGNS = 'http://www.w3.org/2000/svg';
export function icon(id, cls) {
  const s = document.createElementNS(SVGNS, 'svg');
  if (cls) s.setAttribute('class', cls);
  s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  const u = document.createElementNS(SVGNS, 'use'); u.setAttribute('href', '#' + id);
  s.appendChild(u); return s;
}
export function arrow(id) { return h('span', { class: 'btn__chip' }, [icon(id || 'i-arrow')]); }

/* ========================================================
   GSAP y scroll suave
   ======================================================== */
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);
}
export function getLenis() { return lenis; }

export function go(id, offset) {
  const el = typeof id === 'string' ? document.getElementById(id) : id; if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: offset == null ? -96 : offset, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}
function toTop() { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }

/* ========================================================
   WhatsApp: el enlace ya funciona sin JS; aquí se suma el contexto (comuna, tipo)
   ======================================================== */
export const ctx = { comuna: '', tipo: '' };
export function waUrl(kind, arg) {
  const W = DATA.wa || {};
  let msg = W[kind] || W.hogar || '';
  msg = msg.replace('{comuna}', ctx.comuna ? String(W.conectorComuna || '').replace('{comuna}', ctx.comuna) : '').replace('{plaga}', arg || W.plagaPorDefecto).replace('{tipo}', arg || ctx.tipo || W.tipoPorDefecto);
  return 'https://wa.me/' + String(P.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
}
export function openWa(kind, arg) { window.open(waUrl(kind, arg), '_blank', 'noopener,noreferrer'); }
document.addEventListener('click', (e) => {
  const w = e.target.closest('[data-wa]');
  if (w) { e.preventDefault(); openWa(w.getAttribute('data-wa'), w.getAttribute('data-wa-arg')); return; }
  const wm = e.target.closest('[data-wa-mode]');
  if (wm) { e.preventDefault(); openWa(page === 'empresas' ? 'empresas' : 'hogar'); }
});

/* ========================================================
   Toast y modal
   ======================================================== */
let toastT;
export function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT);
  if (!reduced) gsap.fromTo(t, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' });
  toastT = setTimeout(() => { t.hidden = true; }, 4500);
}
let lastFocus = null;
/** Abre el modal con un nodo (o fragmento) ya construido. */
export function openModal(node) {
  lastFocus = document.activeElement;
  const box = $('#modalBox');
  box.replaceChildren(h('button', { type: 'button', class: 'ibtn modal__x', 'data-close': true, 'aria-label': (DATA.msg && DATA.msg.cerrar) || 'Cerrar' }, [icon('i-close')]), node);
  $('#modal').hidden = false;
  if (lenis) lenis.stop();
  if (!reduced) {
    gsap.fromTo('#modal', { opacity: 0 }, { opacity: 1, duration: .35 });
    gsap.fromTo(box, { y: 48, scale: .97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .7, ease: 'expo.out' });
  }
  const t = box.querySelector('#modalTitle');
  if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  else box.querySelector('.modal__x').focus({ preventScroll: true });
  box.scrollTop = 0;
}
export function closeModal(keepFocus) {
  const m = $('#modal'); if (m.hidden) return;
  const done = () => { m.hidden = true; if (lenis) lenis.start(); if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
  if (!reduced) gsap.to(m, { opacity: 0, duration: .25, onComplete: done }); else done();
}
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal(); if (menuOpen) toggleMenu(false); }
  if (e.key === 'Tab' && !$('#modal').hidden) trapFocus(e, $('#modalBox'));
  if (e.key === 'Tab' && menuOpen) trapFocus(e, $('#menu'), $('#menuBtn'));
});
function trapFocus(e, box, extra) {
  const f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', box).filter((x) => x.offsetParent !== null && !x.closest('[hidden]'));
  if (extra) f.unshift(extra);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* anclas internas con scroll suave */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.hasAttribute('data-wa') || a.hasAttribute('data-wa-mode') || a.hasAttribute('data-call')) return;
  const id = a.getAttribute('href').slice(1);
  e.preventDefault();
  if (!id) return;
  if (menuOpen) toggleMenu(false, true);
  if (id === 'main') { toTop(); return; }
  go(id);
});

/* ========================================================
   Menú
   ======================================================== */
let menuOpen = false;
function toggleMenu(open, keepFocus) {
  menuOpen = open;
  root.classList.toggle('menu-open', open);
  const m = $('#menu'), b = $('#menuBtn');
  b.setAttribute('aria-expanded', String(open));
  b.setAttribute('aria-label', open ? DATA.menu.cerrar : DATA.menu.abrir);
  if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  $('#hdr').classList.remove('is-away');
  if (open) {
    m.hidden = false;
    if (!reduced) {
      gsap.fromTo(m, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'expo.inOut' });
      gsap.fromTo($$('.menu__links a', m), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .05, ease: 'expo.out', delay: .25 });
    }
    setTimeout(() => { const f = $('.menu__links a', m); if (f) f.focus(); }, 300);
  } else {
    const done = () => { m.hidden = true; if (keepFocus !== true) b.focus({ preventScroll: true }); };
    if (!reduced) gsap.to(m, { clipPath: 'inset(0% 0% 100% 0%)', duration: .6, ease: 'expo.inOut', onComplete: done }); else done();
  }
}
if ($('#menuBtn')) $('#menuBtn').addEventListener('click', () => toggleMenu(!menuOpen));

/* segmento Hogar / Empresas */
function moveThumb() {
  const seg = $('.seg'); if (!seg || !seg.offsetParent) return;
  const on = $('[aria-current="page"]', seg), th = $('.seg__thumb', seg);
  if (!on) return;
  th.style.width = on.offsetWidth + 'px';
  th.style.transform = 'translateX(' + (on.offsetLeft - 3) + 'px)';
}
addEventListener('resize', moveThumb);

/* ========================================================
   Transiciones entre páginas
   ======================================================== */
const norm = (p) => { p = (p || '/').split('#')[0].split('?')[0]; if (!p.endsWith('/')) p += '/'; return p; };
const LABEL = DATA.cortina || {};
function curtainIn(href) {
  if (menuOpen) { menuOpen = false; root.classList.remove('menu-open'); $('#menu').hidden = true; }
  const path = norm(new URL(href, location.href).pathname);
  store.set('dmt-arrive', LABEL[path] || '');
  if (reduced) { location.href = href; return; }
  $('#curtainTxt').textContent = LABEL[path] || '';
  gsap.timeline({ onComplete: () => { location.href = href; } })
    .fromTo('#curtain', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .75, ease: 'expo.inOut' })
    .fromTo('.curtain__iso, #curtainTxt', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .06, ease: 'expo.out' }, '-=.25');
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-nav]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
  const url = new URL(a.getAttribute('href'), location.href);
  if (url.origin !== location.origin) return;
  e.preventDefault();
  if (norm(url.pathname) === norm(location.pathname)) {
    if (menuOpen) toggleMenu(false, true);
    if (url.hash) go(decodeURIComponent(url.hash.slice(1))); else toTop();
    return;
  }
  curtainIn(url.pathname + url.search + url.hash);
});
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  gsap.set('#curtain', { clipPath: 'inset(100% 0% 0% 0%)' });
  root.classList.remove('is-arriving', 'menu-open');
  const m = $('#menu'); if (m) m.hidden = true;
  menuOpen = false;
});
/* precarga la página de destino al pasar el cursor o tocar un enlace interno */
const prefetched = new Set();
function prefetch(a) {
  const url = new URL(a.getAttribute('href'), location.href);
  if (url.origin !== location.origin || norm(url.pathname) === norm(location.pathname)) return;
  const k = norm(url.pathname); if (prefetched.has(k)) return; prefetched.add(k);
  document.head.appendChild(h('link', { rel: 'prefetch', href: k }));
}
['pointerenter', 'focusin', 'touchstart'].forEach((ev) => document.addEventListener(ev, (e) => {
  const a = e.target && e.target.closest && e.target.closest('a[data-nav]'); if (a) prefetch(a);
}, { passive: true, capture: true }));

/* ========================================================
   Satén WebGL
   ======================================================== */
const SATIN = {
  hero: { c0: [0.05, 0.07, 0.035], c1: [0.16, 0.21, 0.13], c2: [0.4, 0.45, 0.33], c3: [0.86, 0.74, 0.6], speed: 1, scale: 1.05 },
  deep: { c0: [0.05, 0.07, 0.04], c1: [0.11, 0.15, 0.09], c2: [0.25, 0.3, 0.2], c3: [0.75, 0.62, 0.47], speed: .7, scale: 1.25 }
};
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = [
  'precision highp float;',
  'uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c0,c1,c2,c3;uniform float sc;',
  'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float n2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);',
  'return mix(mix(h1(i),h1(i+vec2(1.,0.)),u.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),u.x),u.y);}',
  'float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*n2(p);p=R*p*2.03;a*=.5;}return v;}',
  'float hf(vec2 p){',
  '  vec2 q=vec2(fbm(p*.45+vec2(t*.03,-t*.02)),fbm(p*.45+vec2(4.1,1.7)-t*.025));',
  '  float w=fbm(p*.5+1.6*q+m*.3);',
  '  return sin((p.x*.9+p.y*.45)*3.6+w*4.2+t*.1)*.5+.5;}',
  'void main(){',
  '  vec2 uv=gl_FragCoord.xy/r;',
  '  vec2 p=(gl_FragCoord.xy-.5*r)/r.y*sc;',
  '  float e=.0035;float a=hf(p);',
  '  float bx=hf(p+vec2(e,0.));float by=hf(p+vec2(0.,e));',
  '  vec3 n=normalize(vec3((a-bx)/e*.22,(a-by)/e*.22,1.));',
  '  vec3 L=normalize(vec3(-.35+m.x*.4,.45+m.y*.3,.8));',
  '  float d=clamp(dot(n,L),0.,1.);',
  '  vec3 H=normalize(L+vec3(0.,0.,1.));',
  '  float s=pow(clamp(dot(n,H),0.,1.),38.);',
  '  float sheen=pow(clamp(dot(n,H),0.,1.),7.)*.5;',
  '  vec3 col=mix(c0,c1,smoothstep(.0,.9,a));',
  '  col=mix(col,c2,d*d*.7);',
  '  float mk=smoothstep(.25,1.05,uv.x*.75+uv.y*.55);',
  '  col+=c3*(s*1.0+sheen*.38)*(.25+.75*mk);',
  '  col*=mix(.55,1.05,smoothstep(1.25,.15,length(uv-vec2(.62,.58))));',
  '  float g=h1(gl_FragCoord.xy+t)*.025;',
  '  gl_FragColor=vec4(col+g,1.);}'
].join('\n');
const pointer = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; }, { passive: true });
function Satin(canvas, cfg) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.classList.add('is-fallback'); return; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.classList.add('is-fallback'); return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['r', 't', 'm', 'c0', 'c1', 'c2', 'c3', 'sc'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
  gl.uniform3fv(U.c0, cfg.c0); gl.uniform3fv(U.c1, cfg.c1); gl.uniform3fv(U.c2, cfg.c2); gl.uniform3fv(U.c3, cfg.c3); gl.uniform1f(U.sc, cfg.scale);
  let vis = false, raf = 0, mx = 0, my = 0;
  const t0 = performance.now() - Math.random() * 20000;
  const Q = Math.min(window.devicePixelRatio || 1, 2) * .55;
  function size() {
    const w = canvas.clientWidth, hh = canvas.clientHeight; if (!w || !hh) return;
    canvas.width = Math.round(w * Q); canvas.height = Math.round(hh * Q);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.r, canvas.width, canvas.height);
    if (reduced || !vis) draw(t0 + 8000);
  }
  function draw(now) {
    mx += (pointer.x - mx) * .035; my += (pointer.y - my) * .035;
    gl.uniform1f(U.t, ((now - t0) / 1000) * cfg.speed);
    gl.uniform2f(U.m, mx, -my);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function loop(now) { if (!vis || document.hidden) { raf = 0; return; } draw(now); raf = requestAnimationFrame(loop); }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver((en) => {
    vis = en[0].isIntersecting;
    if (vis && !raf && !reduced) raf = requestAnimationFrame(loop);
    if (vis && reduced) draw(t0 + 8000);
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis && !raf && !reduced) raf = requestAnimationFrame(loop); });
}
/* el satén se inicializa cuando el navegador está libre, para no competir con el primer pintado */
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
$$('canvas[data-satin]').forEach((c) => {
  const init = () => Satin(c, SATIN[c.getAttribute('data-satin')] || SATIN.hero);
  if (c.closest('.hero')) init();
  else {
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); idle(init); } }, { rootMargin: '400px 0px' });
    io.observe(c);
  }
});
$$('.scan').forEach((s) => {
  new IntersectionObserver((en) => { s.classList.toggle('is-paused', !en[0].isIntersecting); }).observe(s);
  setTimeout(() => { onReady(() => { s.classList.add('is-on'); }); }, 0);
});

/* ========================================================
   Texto dividido en palabras
   ======================================================== */
export function split(el) {
  if (el.__split) return el.__split;
  (function walk(node) {
    Array.prototype.slice.call(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw';
          const i = document.createElement('span'); i.className = 'si'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) { walk(n); }
    });
  })(el);
  el.__split = $$('.si', el);
  return el.__split;
}

/* ========================================================
   Intro: preloader o cortina de llegada
   ======================================================== */
const readyFns = [];
let introDone = false;
export function onReady(fn) { if (introDone) fn(); else readyFns.push(fn); }
function finishIntro() { if (introDone) return; introDone = true; readyFns.splice(0).forEach((f) => f()); }

/* red de seguridad: si una animación no llega a completarse, el contenido igual queda visible */
function failsafe() {
  finishIntro();
  const l = $('#loader'); if (l) l.remove();
  root.classList.remove('is-arriving');
  if (lenis) lenis.start();
  $$('[data-hero], [data-split="hero"] .si, .gcard').forEach((e) => { e.style.opacity = '1'; e.style.transform = 'none'; });
  const c = $('#curtain'); if (c) c.style.clipPath = 'inset(100% 0% 0% 0%)';
}
function intro() {
  setTimeout(() => { if ($('#loader') || root.classList.contains('is-arriving')) failsafe(); }, 6000);
  moveThumb();
  const arriving = store.get('dmt-arrive');
  const seen = store.get('dmt-seen');
  store.del('dmt-arrive'); store.set('dmt-seen', '1');
  const loader = $('#loader');
  if (reduced) { if (loader) loader.remove(); root.classList.remove('is-arriving'); finishIntro(); return; }
  /* recarga o regreso: sin cortina ni preloader, el contenido entra de inmediato */
  if (arriving === null && seen) {
    if (loader) loader.remove();
    root.classList.remove('is-arriving');
    finishIntro();
    return;
  }
  if (arriving !== null) {
    if (loader) loader.remove();
    $('#curtainTxt').textContent = arriving || '';
    gsap.set('#curtain', { clipPath: 'inset(0% 0% 0% 0%)' });
    root.classList.remove('is-arriving');
    gsap.timeline({ onComplete: finishIntro })
      .to('.curtain__iso, #curtainTxt', { y: -18, opacity: 0, duration: .35, ease: 'power2.in' }, .1)
      .to('#curtain', { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }, .25)
      .add(() => { gsap.set('#curtain', { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set('.curtain__iso, #curtainTxt', { y: 0, opacity: 1 }); });
    setTimeout(finishIntro, 450);
    return;
  }
  if (lenis) lenis.stop();
  const c = { v: 0 };
  const count = $('#lcount');
  gsap.timeline({ onComplete: () => { loader.remove(); if (lenis) lenis.start(); } })
    .to('.loader__iso', { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut' }, 0)
    .to(c, { v: 100, duration: 1.5, ease: 'expo.inOut', onUpdate: () => { count.textContent = String(Math.round(c.v)).padStart(2, '0'); } }, 0)
    .from('.loader__tag', { y: 20, opacity: 0, duration: .8, ease: 'expo.out' }, .15)
    .to('.loader__iso', { scale: .82, opacity: 0, duration: .5, ease: 'expo.in' }, 1.6)
    .add(finishIntro, 1.85)
    .add(() => {}, 2.7);
  setTimeout(finishIntro, 2100);
  gsap.timeline()
    .fromTo(loader, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut', delay: 1.7 });
}

/* ========================================================
   Animaciones de scroll
   ======================================================== */
function animate() {
  if (reduced) return;
  let heroWords = [];
  $$('[data-split="hero"]').forEach((el) => { heroWords = heroWords.concat(split(el)); });
  gsap.set(heroWords, { yPercent: 115, rotate: 3 });
  gsap.set('[data-hero]', { y: 34, opacity: 0 });
  onReady(() => {
    gsap.to(heroWords, { yPercent: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: .05 });
    gsap.to('[data-hero]', { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .35 });
  });
  $$('[data-split]:not([data-split="hero"])').forEach((el) => {
    gsap.from(split(el), { yPercent: 115, rotate: 3, duration: 1.2, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('[data-scrub]').forEach((el) => {
    const w = split(el);
    ScrollTrigger.create({
      trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: (s) => { const n = Math.round(s.progress * w.length); w.forEach((x, i) => x.classList.toggle('is-lit', i < n)); }
    });
  });
  $$('[data-reveal]').forEach((el) => {
    if (el.getAttribute('data-reveal') === 'clip') {
      gsap.fromTo(el, { clipPath: 'inset(14% 10% 14% 10% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' }, clearProps: 'clipPath' });
    } else {
      gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    }
  });
  $$('[data-stagger]').forEach((el) => {
    if (el.closest('[data-hero]') || el.hidden) return;
    gsap.from(el.children, { y: 56, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('.door').forEach((d, i) => {
    gsap.from(d, { y: 110, opacity: 0, duration: 1.4, ease: 'expo.out', delay: i * .1, scrollTrigger: { trigger: '.doors', start: 'top 85%' } });
  });
  $$('.hero .satin').forEach((c) => {
    gsap.to(c, { yPercent: 16, ease: 'none', scrollTrigger: { trigger: c.parentNode, start: 'top top', end: 'bottom top', scrub: true } });
  });
  $$('[data-marquee] .marquee__track').forEach((t) => {
    gsap.fromTo(t, { xPercent: 0 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: t.parentNode, start: 'top bottom', end: 'bottom top', scrub: .6 } });
  });
  $$('.hdr__links a').forEach((a) => {
    const sec = document.getElementById(a.getAttribute('href').slice(1)); if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: (s) => { a.classList.toggle('is-active', s.isActive); } });
  });
}

/* ========================================================
   Cabecera y barra móvil
   ======================================================== */
const hdr = $('#hdr');
let lastY = 0, scrollRaf = 0;
function onScroll(y) {
  hdr.classList.toggle('is-scrolled', y > 30);
  hdr.classList.toggle('is-away', y > 700 && y > lastY + 2 && !menuOpen);
  if (y < lastY - 2) hdr.classList.remove('is-away');
  lastY = y;
  const mbar = $('#mbar');
  if (mbar) {
    const hero = $('#inicio'), past = hero ? hero.getBoundingClientRect().bottom < 0 : true;
    const form = $('#cotizar') || $('#evaluacion');
    let formVis = false;
    if (form) { const r = form.getBoundingClientRect(); formVis = r.top < innerHeight * .85 && r.bottom > innerHeight * .15; }
    const foot = $('#footer').getBoundingClientRect().top < innerHeight * .7;
    mbar.classList.toggle('is-on', past && !formVis && !foot);
  }
}
if (lenis) lenis.on('scroll', (l) => onScroll(l.scroll));
else addEventListener('scroll', () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; onScroll(scrollY); }); }, { passive: true });

/* ========================================================
   Cursor y magnetismo
   ======================================================== */
if (fine && !reduced) {
  const cur = $('#cursor'), txt = $('#cursorTxt');
  const xTo = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), yTo = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); cur.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const lbl = e.target.closest('[data-cursor]');
    const hov = e.target.closest('a:not([data-cursor]), button, label.opt, select, input, [role="tab"]');
    const hide = e.target.closest('[data-nocursor]');
    cur.classList.toggle('is-label', !!lbl && !hov);
    cur.classList.toggle('is-hover', !!hov && !lbl);
    cur.classList.toggle('is-hidden', !!hide);
    if (lbl) txt.textContent = lbl.getAttribute('data-cursor');
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
  $$('[data-magnetic]').forEach((el) => {
    const xm = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' }), ym = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xm((e.clientX - r.left - r.width / 2) * .22); ym((e.clientY - r.top - r.height / 2) * .32); });
    el.addEventListener('pointerleave', () => { xm(0); ym(0); });
  });
}

/* ========================================================
   Acordeones
   ======================================================== */
document.addEventListener('click', (e) => {
  const b = e.target.closest('.acc__btn'); if (!b) return;
  const open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', String(open));
  const pnl = document.getElementById(b.getAttribute('aria-controls'));
  if (pnl) { if (open) pnl.removeAttribute('inert'); else pnl.setAttribute('inert', ''); }
  setTimeout(() => ScrollTrigger.refresh(), 600);
});

/* ========================================================
   Mapa de cobertura (el SVG viene del build)
   ======================================================== */
const cov = $('#covMap');
if (cov) {
  const C = DATA.cov;
  const items = $$('#comunaList .comuna').map((b) => ({ name: b.getAttribute('data-name') }));
  const cta = $('#covCta');
  const pick = (i) => {
    const c = items[i]; if (!c) return;
    $$('.cpt', cov).forEach((g) => g.classList.toggle('is-on', +g.getAttribute('data-i') === i));
    $$('#comunaList .comuna').forEach((b) => { const on = +b.getAttribute('data-i') === i; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    $('#covName').textContent = c.name;
    $('.cov__card-k').textContent = C.programada;
    $('#covDesc').textContent = fmt(C.descProgramada);
    cta.hidden = false;
    $('.cov__cta-t', cta).textContent = page === 'empresas' ? C.ctaEmpresas : fmt(C.ctaHogar, { comuna: c.name });
    cta.onclick = () => {
      if (page === 'empresas') go('evaluacion');
      else { document.dispatchEvent(new CustomEvent('dmt:comuna', { detail: c.name })); go('cotizar'); }
    };
    ctx.comuna = c.name;
    if (!reduced) gsap.fromTo('#covCard', { y: 10, opacity: .4 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' });
  };
  cov.addEventListener('click', (e) => { const g = e.target.closest('.cpt'); if (g) pick(+g.getAttribute('data-i')); });
  $('#comunaList').addEventListener('click', (e) => {
    const b = e.target.closest('.comuna'); if (!b) return;
    pick(+b.getAttribute('data-i'));
    if (innerWidth < 1080) go('covCard', -130);
  });
  $('#comunaList').addEventListener('pointerover', (e) => {
    const b = e.target.closest('.comuna'); if (!b) return;
    $$('.cpt', cov).forEach((g) => g.classList.toggle('is-hint', g.getAttribute('data-i') === b.getAttribute('data-i')));
  });
  if (!reduced) {
    gsap.from($$('.cpt', cov), { scale: 0, transformOrigin: 'center', opacity: 0, duration: .8, ease: 'back.out(2)', stagger: .05, scrollTrigger: { trigger: cov, start: 'top 75%' } });
    gsap.from($$('.andes path', cov), { opacity: 0, x: 30, duration: 1.4, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: cov, start: 'top 75%' } });
    const rv = $('.river', cov), len = rv.getTotalLength();
    gsap.fromTo(rv, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: cov, start: 'top 75%' } });
  }
}

/* ========================================================
   Validación y envío compartidos
   ======================================================== */
/* Contador de caracteres de los textarea con data-count="id-del-texto-de-ayuda" */
function paintCount(t) {
  const out = document.getElementById(t.getAttribute('data-count'));
  if (out) out.textContent = fmt(MSG.contador || '{n} / {max}', { n: t.value.length, max: t.maxLength });
}
document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('textarea[data-count]')) paintCount(e.target); });
document.addEventListener('reset', (e) => { setTimeout(() => $$('textarea[data-count]', e.target).forEach(paintCount), 0); }, true);

export function setErr(input, errEl, msg) {
  if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  errEl.hidden = !msg; errEl.textContent = msg || '';
  return !msg;
}
export function busy(btn, on) { btn.setAttribute('aria-busy', on ? 'true' : 'false'); btn.disabled = !!on; }
export function announce(msg) { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 60); }
export const celOk = (v) => /^9\d{8}$/.test(String(v).replace(/\D/g, ''));
export const mailOk = (v) => /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]{1,253}\.[a-z]{2,24}$/i.test(String(v).trim());
export const MSG = DATA.msg || {};
export const fileErr = (mb) => fmt(MSG.archivoPesado, { mb });
const LOADED_AT = Date.now();

/* Quita los metadatos (GPS, cámara) de una foto re-dibujándola en un canvas y la reduce a 2000 px.
   Si el navegador no puede decodificarla (p. ej. HEIC en Chrome), devuelve null: la foto NO se envía
   con sus metadatos; se le pide a la persona mandarla por WhatsApp. */
export const isImageFile = (f) => !!f && (/^image\//i.test(f.type) || /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(f.name));
async function cleanImage(file) {
  if (!file || typeof createImageBitmap !== 'function') return null;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    if (bmp.close) bmp.close();
    const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', .85));
    if (!blob) return null;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch (e) { return null; }
}

/* Envío de solicitudes.
   Con endpoint configurado se envía por POST. Sin endpoint, el cliente termina la solicitud
   por WhatsApp o correo con el mensaje ya redactado: nunca se finge un envío. */
export async function submitLead(o) {
  const lines = Object.keys(o.fields).filter((k) => o.fields[k]).map((k) => k + ': ' + o.fields[k]);
  const body = o.intro + '\n\n' + lines.join('\n');
  if (DATA.endpoint) {
    /* antispam: campo trampa y tiempo mínimo en la página */
    const trap = o.form && o.form.querySelector('.hp input');
    if (trap && trap.value) { o.onSent(); return; }
    if (Date.now() - LOADED_AT < 3000) { toast(MSG.envioDemasiadoRapido); return; }
    busy(o.btn, true); o.fail.hidden = true;
    try {
      const fd = new FormData();
      /* Netlify Forms identifica el formulario por form-name y usa "subject" como asunto del correo */
      if (DATA.netlify) { fd.append('form-name', o.kind); fd.append('subject', o.subject); }
      fd.append('tipo', o.kind);
      fd.append('pagina', location.pathname);
      let photoSkipped = false;
      let attach = o.file || null;
      if (attach && o.image) { attach = await cleanImage(attach); photoSkipped = !attach; }
      if (photoSkipped) o.fields[MSG.campoFoto || 'Foto'] = MSG.fotoNoEnviadaCampo;
      Object.keys(o.fields).forEach((k) => fd.append(k, o.fields[k] || ''));
      if (attach) fd.append('adjunto', attach);
      if (photoSkipped) setTimeout(() => toast(MSG.fotoNoEnviada), 1200);
      const ac = new AbortController();
      const to = setTimeout(() => ac.abort(), 20000);
      const res = await fetch(DATA.endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, credentials: 'omit', referrerPolicy: 'strict-origin', signal: ac.signal });
      clearTimeout(to);
      if (!res.ok) throw new Error(String(res.status));
      busy(o.btn, false); o.onSent();
    } catch (e) {
      busy(o.btn, false); o.fail.hidden = false; o.fail.focus({ preventScroll: false });
    }
    return;
  }
  const wa = 'https://wa.me/' + String(P.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(body);
  const mail = 'mailto:' + P.correo + '?subject=' + encodeURIComponent(o.subject) + '&body=' + encodeURIComponent(body);
  const frag = document.createDocumentFragment();
  frag.append(
    h('span', { class: 'modal__ic' }, [icon('i-check')]),
    h('h2', { class: 'h3x', id: 'modalTitle', text: o.title }),
    h('p', { class: 'lead', text: fmt(MSG.redactadoTexto, { promesa: o.promise }) })
  );
  if (o.file) frag.append(h('p', { class: 'micro', text: fmt(MSG.recuerdaAdjuntar, { archivo: o.file.name }) }));
  frag.append(h('div', { class: 'sheet__cta' }, [
    h('a', { class: 'btn', href: wa, target: '_blank', rel: 'noopener noreferrer' }, [MSG.enviarWhatsapp, arrow()]),
    h('a', { class: 'btn btn--line', href: mail, text: MSG.enviarCorreo })
  ]));
  openModal(frag);
}

/* ========================================================
   Arranque: se ejecuta cuando todos los módulos de la página ya registraron su comportamiento
   ======================================================== */
let started = false;
/* Video del héroe: desde el ancho de data-min (1100 px por defecto), sin movimiento reducido y sin ahorro de datos.
   La imagen del héroe queda debajo, así que si el video no carga no se nota. */
function heroVideo() {
  const v = $('[data-hero-video]');
  if (!v || reduced || !matchMedia(`(min-width: ${v.dataset.min || 1100}px)`).matches || navigator.connection?.saveData) return;
  v.addEventListener('playing', () => v.classList.add('is-on'), { once: true });
  v.play().catch(() => {});
}

function boot() {
  if (started) return; started = true;
  animate();
  heroVideo();
  if (document.readyState === 'complete') intro(); else addEventListener('load', intro);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { moveThumb(); ScrollTrigger.refresh(); });
}
export function start() {
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
}
export { gsap, ScrollTrigger };
