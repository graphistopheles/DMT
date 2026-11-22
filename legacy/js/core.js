/* DEMETER · núcleo compartido por todas las páginas */
(function () {
  'use strict';

  var D = window.DEMETER;
  var P = D.P;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var page = document.body.getAttribute('data-page');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(t) { return esc(t).replace(/\{(\w+)\}/g, function (_, k) { return '<span data-p="' + k + '"></span>'; }); }
  function text(t) { return String(t).replace(/\{(\w+)\}/g, function (_, k) { return P[k] != null ? P[k] : ''; }); }
  function renderP(scope) { $$('[data-p]', scope).forEach(function (el) { var v = P[el.getAttribute('data-p')]; el.textContent = v != null ? v : ''; }); }
  function icon(id, cls) { return '<svg class="' + (cls || '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  var ARROW = '<span class="btn__chip">' + icon('i-arrow') + '</span>';

  /* ========================================================
     Contenido compartido
     ======================================================== */
  $$('[data-seals]').forEach(function (el) {
    el.innerHTML = D.SEALS.map(function (s) {
      return '<div class="seal"><span class="seal__ic">' + icon(s[0]) + '</span><strong>' + esc(s[1]) + '</strong><span>' + fill(s[2]) + '</span></div>';
    }).join('');
  });
  /* equipo: solo se muestra con datos reales */
  var hasTeam = D.TEAM && D.TEAM.length > 0;
  $$('[data-team]').forEach(function (el) {
    if (!hasTeam) { el.hidden = true; return; }
    el.innerHTML = D.TEAM.map(function (t) {
      var ph = t[2] ? '<img src="' + esc(t[2]) + '" alt="' + esc(t[0]) + '" loading="lazy" width="400" height="500">' : icon('iso');
      return '<figure class="person"><div class="person__ph">' + ph + '<span class="person__badge">Credencial SEREMI vigente</span></div>' +
        '<figcaption><strong>' + esc(t[0]) + '</strong><span class="role">' + esc(t[1]) + '</span></figcaption></figure>';
    }).join('');
  });
  $$('[data-team-only]').forEach(function (el) { el.hidden = !hasTeam; });
  $$('[data-noteam-only]').forEach(function (el) { el.hidden = hasTeam; });

  /* comunas: destacadas con visita el mismo día + todo el resto del Gran Santiago */
  var ALL_REST = D.COMUNAS.filter(function (c) { return !c[3]; }).map(function (c) { return c[0]; })
    .concat(D.COMUNAS_RESTO || []).sort(function (a, b) { return a.localeCompare(b, 'es'); });
  $$('[data-comunas]').forEach(function (sel) {
    var today = D.COMUNAS.filter(function (c) { return c[3]; });
    var opt = function (n) { return '<option>' + esc(n) + '</option>'; };
    sel.innerHTML = '<option value="">Elige tu comuna</option><optgroup label="Visita el mismo día">' + today.map(function (c) { return opt(c[0]); }).join('') + '</optgroup>' +
      '<optgroup label="Resto del Gran Santiago">' + ALL_REST.map(opt).join('') + '</optgroup>' +
      (sel.hasAttribute('data-with-out') ? '<optgroup label="Fuera del Gran Santiago"><option value="Fuera del Gran Santiago" data-out="1">Mi comuna está fuera del Gran Santiago</option></optgroup>' : '');
  });

  var faqData = page === 'hogar' ? D.FAQ_HOGAR : page === 'empresas' ? D.FAQ_EMPRESAS : null;
  if (faqData && $('#faqList')) {
    $('#faqList').innerHTML = faqData.map(function (q, i) {
      return '<div class="acc"><button type="button" class="acc__btn" id="faqb' + i + '" aria-expanded="false" aria-controls="faq' + i + '"><span>' + esc(q[0]) + '</span><span class="acc__pm" aria-hidden="true"></span></button>' +
        '<div class="acc__panel" id="faq' + i + '" role="region" aria-labelledby="faqb' + i + '" inert><div><p>' + fill(q[1]) + '</p></div></div></div>';
    }).join('');
  }
  renderP();

  /* enlaces configurables: si no hay URL, el enlace no se muestra */
  $$('[data-link]').forEach(function (a) {
    var key = a.getAttribute('data-link'), url = D.LINKS[key];
    if (url) {
      a.setAttribute('href', url);
      /* páginas propias: misma pestaña y con transición; el resto, en pestaña nueva */
      if (/^[\w-]+\.html(#.*)?$/.test(url) && !a.closest('form')) a.setAttribute('data-nav', '');
      else { a.target = '_blank'; a.rel = 'noopener'; }
      return;
    }
    var portal = document.getElementById('portal');
    if (key === 'reporte' && portal && !portal.contains(a)) { a.setAttribute('href', '#portal'); return; }
    var wrap = a.closest('[data-link-wrap]') || (a.parentNode.tagName === 'LI' ? a.parentNode : a);
    wrap.hidden = true;
  });
  var tel = 'tel:' + P.telefono.replace(/[^\d+]/g, '');
  $$('[data-call]').forEach(function (a) { a.setAttribute('href', tel); });
  $$('[data-mail]').forEach(function (a) { a.setAttribute('href', 'mailto:' + P.correo); });

  /* WhatsApp */
  var ctx = { comuna: '', tipo: '' };
  function waUrl(kind, arg) {
    var msg = D.WA[kind] || D.WA.hogar;
    msg = msg.replace('{comuna}', ctx.comuna ? ' en ' + ctx.comuna : '').replace('{plaga}', arg || 'una plaga').replace('{tipo}', arg || ctx.tipo || 'empresa');
    return 'https://wa.me/' + P.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
  }
  function openWa(kind, arg) { window.open(waUrl(kind, arg), '_blank', 'noopener'); }
  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wa]');
    if (w) { e.preventDefault(); openWa(w.getAttribute('data-wa'), w.getAttribute('data-wa-arg')); return; }
    var wm = e.target.closest('[data-wa-mode]');
    if (wm) { e.preventDefault(); openWa(page === 'empresas' ? 'empresas' : 'hogar'); }
  });

  /* ========================================================
     Toast y modal
     ======================================================== */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT);
    if (hasGsap && !reduced) gsap.fromTo(t, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' });
    toastT = setTimeout(function () { t.hidden = true; }, 4500);
  }
  var lastFocus = null;
  function openModal(html, opts) {
    lastFocus = document.activeElement;
    var box = $('#modalBox');
    box.innerHTML = '<button type="button" class="ibtn modal__x" data-close aria-label="Cerrar">' + icon('i-close') + '</button>' + html;
    renderP(box);
    $('#modal').hidden = false;
    if (lenis) lenis.stop();
    if (hasGsap && !reduced) {
      gsap.fromTo('#modal', { opacity: 0 }, { opacity: 1, duration: .35 });
      gsap.fromTo(box, { y: 48, scale: .97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .7, ease: 'expo.out' });
    }
    /* el foco va al título para no desplazar el contenido del modal */
    var t = box.querySelector('#modalTitle');
    if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    else box.querySelector('.modal__x').focus({ preventScroll: true });
    box.scrollTop = 0;
  }
  function closeModal(keepFocus) {
    var m = $('#modal'); if (m.hidden) return;
    var done = function () { m.hidden = true; if (lenis) lenis.start(); if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    if (hasGsap && !reduced) gsap.to(m, { opacity: 0, duration: .25, onComplete: done }); else done();
  }
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); if (menuOpen) toggleMenu(false); }
    if (e.key === 'Tab' && !$('#modal').hidden) trapFocus(e, $('#modalBox'));
    if (e.key === 'Tab' && menuOpen) trapFocus(e, $('#menu'), $('#menuBtn'));
  });
  function trapFocus(e, box, extra) {
    var f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', box).filter(function (x) { return x.offsetParent !== null && !x.closest('[hidden]'); });
    if (extra) f.unshift(extra);
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ========================================================
     Scroll suave
     ======================================================== */
  var lenis = null;
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    if (!reduced && typeof window.Lenis !== 'undefined') {
      lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }
  function go(id, offset) {
    var el = typeof id === 'string' ? document.getElementById(id) : id; if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: offset == null ? -96 : offset, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-wa') || a.hasAttribute('data-wa-mode') || a.hasAttribute('data-call')) return;
    var id = a.getAttribute('href').slice(1);
    e.preventDefault();
    if (!id) return;
    if (menuOpen) toggleMenu(false, true);
    if (id === 'main') { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    go(id);
  });

  /* ========================================================
     Menú
     ======================================================== */
  var menuOpen = false;
  function toggleMenu(open, keepFocus) {
    menuOpen = open;
    root.classList.toggle('menu-open', open);
    var m = $('#menu'), b = $('#menuBtn');
    b.setAttribute('aria-expanded', String(open));
    b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    b.innerHTML = icon(open ? 'i-close' : 'i-menu');
    if (lenis) open ? lenis.stop() : lenis.start();
    $('#hdr').classList.remove('is-away');
    if (open) {
      m.hidden = false;
      if (hasGsap && !reduced) {
        gsap.fromTo(m, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'expo.inOut' });
        gsap.fromTo($$('.menu__links a', m), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .05, ease: 'expo.out', delay: .25 });
      }
      setTimeout(function () { var f = $('.menu__links a', m); if (f) f.focus(); }, 300);
    } else {
      var done = function () { m.hidden = true; if (keepFocus !== true) b.focus({ preventScroll: true }); };
      if (hasGsap && !reduced) gsap.to(m, { clipPath: 'inset(0% 0% 100% 0%)', duration: .6, ease: 'expo.inOut', onComplete: done }); else done();
    }
  }
  if ($('#menuBtn')) $('#menuBtn').addEventListener('click', function () { toggleMenu(!menuOpen); });

  /* segmento Hogar / Empresas */
  function moveThumb() {
    var seg = $('.seg'); if (!seg || !seg.offsetParent) return;
    var on = $('[aria-current="page"]', seg), th = $('.seg__thumb', seg);
    if (!on) return;
    th.style.width = on.offsetWidth + 'px';
    th.style.transform = 'translateX(' + (on.offsetLeft - 3) + 'px)';
  }
  addEventListener('resize', moveThumb);

  /* ========================================================
     Transiciones entre páginas
     ======================================================== */
  var LABEL = { 'index.html': 'Control. Prevención. Protección.', 'hogar.html': 'Para tu casa', 'empresas.html': 'Para empresas y comunidades', 'privacidad.html': 'Política de privacidad' };
  function curtainIn(href) {
    if (menuOpen) { menuOpen = false; root.classList.remove('menu-open'); $('#menu').hidden = true; }
    var file = href.split('#')[0].split('/').pop() || 'index.html';
    store.set('dmt-arrive', LABEL[file] || '');
    if (!hasGsap || reduced) { location.href = href; return; }
    $('#curtainTxt').textContent = LABEL[file] || '';
    gsap.timeline({ onComplete: function () { location.href = href; } })
      .fromTo('#curtain', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .75, ease: 'expo.inOut' })
      .fromTo('.curtain__iso, #curtainTxt', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .06, ease: 'expo.out' }, '-=.25');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-nav]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    var href = a.getAttribute('href');
    var file = href.split('#')[0];
    var here = (location.pathname.split('/').pop() || 'index.html');
    if (file === here || (file === 'index.html' && here === '')) {
      e.preventDefault();
      if (menuOpen) toggleMenu(false, true);
      var h = href.split('#')[1];
      if (h) go(h); else if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    e.preventDefault();
    curtainIn(href);
  });
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (hasGsap) gsap.set('#curtain', { clipPath: 'inset(100% 0% 0% 0%)' });
    root.classList.remove('is-arriving', 'menu-open');
    var m = $('#menu'); if (m) m.hidden = true;
    menuOpen = false;
  });

  /* ========================================================
     Satén WebGL
     ======================================================== */
  var SATIN = {
    hero: { c0: [0.05, 0.07, 0.035], c1: [0.16, 0.21, 0.13], c2: [0.4, 0.45, 0.33], c3: [0.86, 0.74, 0.6], speed: 1, scale: 1.05 },
    deep: { c0: [0.05, 0.07, 0.04], c1: [0.11, 0.15, 0.09], c2: [0.25, 0.3, 0.2], c3: [0.75, 0.62, 0.47], speed: .7, scale: 1.25 }
  };
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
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

  function Satin(canvas, cfg) {
    var gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) { canvas.classList.add('is-fallback'); return; }
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.classList.add('is-fallback'); return; }
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['r', 't', 'm', 'c0', 'c1', 'c2', 'c3', 'sc'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.uniform3fv(U.c0, cfg.c0); gl.uniform3fv(U.c1, cfg.c1); gl.uniform3fv(U.c2, cfg.c2); gl.uniform3fv(U.c3, cfg.c3); gl.uniform1f(U.sc, cfg.scale);
    var vis = false, raf = 0, t0 = performance.now() - Math.random() * 20000, mx = 0, my = 0;
    var Q = Math.min(window.devicePixelRatio || 1, 2) * .55;
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      canvas.width = Math.round(w * Q); canvas.height = Math.round(h * Q);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.r, canvas.width, canvas.height);
      if (reduced) draw(0);
    }
    function draw(now) {
      mx += (pointer.x - mx) * .035; my += (pointer.y - my) * .035;
      gl.uniform1f(U.t, ((now - t0) / 1000) * cfg.speed);
      gl.uniform2f(U.m, mx, -my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function loop(now) { if (!vis) { raf = 0; return; } draw(now); raf = requestAnimationFrame(loop); }
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(function (en) {
      vis = en[0].isIntersecting;
      if (vis && !raf && !reduced) raf = requestAnimationFrame(loop);
      if (vis && reduced) draw(8000);
    }).observe(canvas);
  }
  var pointer = { x: 0, y: 0 };
  addEventListener('pointermove', function (e) { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; }, { passive: true });
  $$('canvas[data-satin]').forEach(function (c) { Satin(c, SATIN[c.getAttribute('data-satin')] || SATIN.hero); });
  $$('.scan').forEach(function (s) {
    new IntersectionObserver(function (en) { s.classList.toggle('is-paused', !en[0].isIntersecting); }).observe(s);
    setTimeout(function () { onReady(function () { s.classList.add('is-on'); }); }, 0);
  });

  /* ========================================================
     Texto dividido en palabras
     ======================================================== */
  function split(el) {
    if (el.__split) return el.__split;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'sw';
            var i = document.createElement('span'); i.className = 'si'; i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.hasAttribute('data-p')) { walk(n); }
        else if (n.nodeType === 1) {
          var w2 = document.createElement('span'); w2.className = 'sw';
          var i2 = document.createElement('span'); i2.className = 'si';
          n.parentNode.replaceChild(w2, n); i2.appendChild(n); w2.appendChild(i2);
        }
      });
    })(el);
    el.__split = $$('.si', el);
    return el.__split;
  }

  /* ========================================================
     Intro: preloader o cortina de llegada
     ======================================================== */
  var readyFns = [];
  var introDone = false;
  function onReady(fn) { if (introDone) fn(); else readyFns.push(fn); }
  function finishIntro() { if (introDone) return; introDone = true; readyFns.splice(0).forEach(function (f) { f(); }); }

  /* red de seguridad: si una animación no llega a completarse, el contenido igual queda visible */
  function failsafe() {
    finishIntro();
    var l = $('#loader'); if (l) l.remove();
    root.classList.remove('is-arriving');
    if (lenis) lenis.start();
    $$('[data-hero], [data-split="hero"] .si, .gcard').forEach(function (e) { e.style.opacity = '1'; e.style.transform = 'none'; });
    var c = $('#curtain'); if (c) c.style.clipPath = 'inset(100% 0% 0% 0%)';
  }
  function intro() {
    setTimeout(function () { if ($('#loader') || root.classList.contains('is-arriving')) failsafe(); }, 6000);
    moveThumb();
    var arriving = store.get('dmt-arrive');
    var seen = store.get('dmt-seen');
    store.del('dmt-arrive'); store.set('dmt-seen', '1');
    var loader = $('#loader');
    if (!hasGsap || reduced) { if (loader) loader.remove(); root.classList.remove('is-arriving'); finishIntro(); return; }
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
        .add(function () { gsap.set('#curtain', { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set('.curtain__iso, #curtainTxt', { y: 0, opacity: 1 }); });
      setTimeout(finishIntro, 450);
      return;
    }
    if (lenis) lenis.stop();
    var c = { v: 0 };
    gsap.timeline({ onComplete: function () { loader.remove(); if (lenis) lenis.start(); } })
      .to('.loader__iso', { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut' }, 0)
      .to(c, { v: 100, duration: 1.5, ease: 'expo.inOut', onUpdate: function () { $('#lcount').textContent = String(Math.round(c.v)).padStart(2, '0'); } }, 0)
      .from('.loader__tag', { y: 20, opacity: 0, duration: .8, ease: 'expo.out' }, .15)
      .to('.loader__iso', { scale: .82, opacity: 0, duration: .5, ease: 'expo.in' }, 1.6)
      .add(finishIntro, 1.85)
      .add(function () {}, 2.7);
    setTimeout(finishIntro, 2100);
    gsap.timeline()
      .fromTo(loader, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut', delay: 1.7 });
  }

  /* ========================================================
     Animaciones de scroll
     ======================================================== */
  function animate() {
    if (!hasGsap || reduced) return;

    /* hero */
    var heroWords = [];
    $$('[data-split="hero"]').forEach(function (el) { heroWords = heroWords.concat(split(el)); });
    gsap.set(heroWords, { yPercent: 115, rotate: 3 });
    gsap.set('[data-hero]', { y: 34, opacity: 0 });
    onReady(function () {
      gsap.to(heroWords, { yPercent: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: .05 });
      gsap.to('[data-hero]', { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .35 });
    });

    /* titulares */
    $$('[data-split]:not([data-split="hero"])').forEach(function (el) {
      gsap.from(split(el), { yPercent: 115, rotate: 3, duration: 1.2, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    /* palabras que se encienden con el scroll */
    $$('[data-scrub]').forEach(function (el) {
      var w = split(el);
      ScrollTrigger.create({ trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
        onUpdate: function (s) { var n = Math.round(s.progress * w.length); w.forEach(function (x, i) { x.classList.toggle('is-lit', i < n); }); } });
    });

    $$('[data-reveal]').forEach(function (el) {
      if (el.getAttribute('data-reveal') === 'clip') {
        gsap.fromTo(el, { clipPath: 'inset(14% 10% 14% 10% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' }, clearProps: 'clipPath' });
      } else {
        gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
      }
    });
    $$('[data-stagger]').forEach(function (el) {
      if (el.closest('[data-hero]')) return;
      gsap.from(el.children, { y: 56, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    $$('.door').forEach(function (d, i) {
      gsap.from(d, { y: 110, opacity: 0, duration: 1.4, ease: 'expo.out', delay: i * .1, scrollTrigger: { trigger: '.doors', start: 'top 85%' } });
    });

    /* parallax de satén en héroes */
    $$('.hero .satin').forEach(function (c) {
      gsap.to(c, { yPercent: 16, ease: 'none', scrollTrigger: { trigger: c.parentNode, start: 'top top', end: 'bottom top', scrub: true } });
    });

    /* marquesina */
    $$('[data-marquee] .marquee__track').forEach(function (t) {
      gsap.fromTo(t, { xPercent: 0 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: t.parentNode, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    });

    /* enlaces activos de la cabecera */
    $$('.hdr__links a').forEach(function (a) {
      var sec = document.getElementById(a.getAttribute('href').slice(1)); if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: function (s) { a.classList.toggle('is-active', s.isActive); } });
    });
  }

  /* ========================================================
     Cabecera y barra móvil
     ======================================================== */
  var hdr = $('#hdr'), lastY = 0;
  function onScroll(y) {
    hdr.classList.toggle('is-scrolled', y > 30);
    hdr.classList.toggle('is-away', y > 700 && y > lastY + 2 && !menuOpen);
    if (y < lastY - 2) hdr.classList.remove('is-away');
    lastY = y;
    var mbar = $('#mbar');
    if (mbar) {
      var hero = $('#inicio'), past = hero ? hero.getBoundingClientRect().bottom < 0 : true;
      var form = $('#cotizar') || $('#evaluacion'), formVis = false;
      if (form) { var r = form.getBoundingClientRect(); formVis = r.top < innerHeight * .85 && r.bottom > innerHeight * .15; }
      var foot = $('#footer').getBoundingClientRect().top < innerHeight * .7;
      mbar.classList.toggle('is-on', past && !formVis && !foot);
    }
  }
  if (lenis) lenis.on('scroll', function (l) { onScroll(l.scroll); });
  else addEventListener('scroll', function () { onScroll(scrollY); }, { passive: true });

  /* ========================================================
     Cursor y magnetismo
     ======================================================== */
  if (fine && hasGsap && !reduced) {
    var cur = $('#cursor'), txt = $('#cursorTxt');
    var xTo = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), yTo = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
    addEventListener('pointermove', function (e) { xTo(e.clientX); yTo(e.clientY); cur.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var lbl = e.target.closest('[data-cursor]');
      var hov = e.target.closest('a:not([data-cursor]), button, label.opt, select, input, [role="tab"]');
      var hide = e.target.closest('[data-nocursor]');
      cur.classList.toggle('is-label', !!lbl && !hov);
      cur.classList.toggle('is-hover', !!hov && !lbl);
      cur.classList.toggle('is-hidden', !!hide);
      if (lbl) txt.textContent = lbl.getAttribute('data-cursor');
    });
    document.documentElement.addEventListener('pointerleave', function () { cur.classList.remove('is-on'); });
    $$('[data-magnetic]').forEach(function (el) {
      var xm = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' }), ym = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); xm((e.clientX - r.left - r.width / 2) * .22); ym((e.clientY - r.top - r.height / 2) * .32); });
      el.addEventListener('pointerleave', function () { xm(0); ym(0); });
    });
  }

  /* ========================================================
     Acordeones
     ======================================================== */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.acc__btn'); if (!b) return;
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    var pnl = document.getElementById(b.getAttribute('aria-controls'));
    if (pnl) { if (open) pnl.removeAttribute('inert'); else pnl.setAttribute('inert', ''); }
    if (hasGsap) setTimeout(function () { ScrollTrigger.refresh(); }, 600);
  });

  /* ========================================================
     Mapa de cobertura
     ======================================================== */
  var cov = $('#covMap');
  if (cov) {
    var W = 600, H = 520, LON0 = -70.82, LON1 = -70.42, LAT0 = -33.14, LAT1 = -33.66;
    var X = function (lon) { return (lon - LON0) / (LON1 - LON0) * W; };
    var Y = function (lat) { return (LAT0 - lat) / (LAT0 - LAT1) * H; };
    var andes = '';
    for (var k = 0; k < 7; k++) {
      var x0 = 470 + k * 22, d = 'M' + x0 + ' 0';
      for (var yy = 0; yy <= H; yy += 26) d += ' Q' + (x0 + 14 * Math.sin(yy * .05 + k)) + ' ' + (yy + 13) + ' ' + (x0 + 9 * Math.sin(yy * .031 + k * 1.7)) + ' ' + (yy + 26);
      andes += '<path d="' + d + '" opacity="' + (.35 + k * .09) + '"/>';
    }
    var river = [[-70.50, -33.345], [-70.55, -33.375], [-70.585, -33.395], [-70.615, -33.418], [-70.645, -33.43], [-70.69, -33.432], [-70.74, -33.44], [-70.80, -33.455]];
    var rp = 'M' + river.map(function (p) { return X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' L');
    var today = D.COMUNAS.filter(function (c) { return c[3]; });
    var cx = today.reduce(function (s, c) { return s + X(c[2]); }, 0) / today.length;
    var cy = today.reduce(function (s, c) { return s + Y(c[1]); }, 0) / today.length;
    var grid = '';
    for (var gx = 0; gx <= W; gx += 40) grid += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '"/>';
    for (var gy = 0; gy <= H; gy += 40) grid += '<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '"/>';
    var pts = D.COMUNAS.map(function (c, i) {
      var x = X(c[2]), y = Y(c[1]), right = x < 470;
      return '<g class="cpt' + (c[3] ? ' today' : '') + '" data-i="' + i + '">' +
        '<circle class="halo" cx="' + x + '" cy="' + y + '" r="22"/><circle class="pt" cx="' + x + '" cy="' + y + '" r="7"/>' +
        '<text x="' + (right ? x + 13 : x - 13) + '" y="' + (y + 4.5) + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(c[0]) + '</text></g>';
    }).join('');
    cov.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' +
      '<g class="grid">' + grid + '</g><g class="andes">' + andes + '</g>' +
      '<ellipse class="zone" cx="' + (cx + 10) + '" cy="' + (cy + 4) + '" rx="118" ry="150" transform="rotate(-18 ' + cx + ' ' + cy + ')"/>' +
      '<path class="river" d="' + rp + '"/>' +
      '<text class="geo" x="' + (X(-70.70) - 10) + '" y="' + (Y(-33.425) - 10) + '">Río Mapocho</text>' +
      '<text class="geo" x="520" y="' + (H - 20) + '" text-anchor="middle">Cordillera</text>' +
      '<g class="ref"><circle cx="' + X(-70.651) + '" cy="' + Y(-33.437) + '" r="4"/><text x="' + (X(-70.651) + 8) + '" y="' + (Y(-33.437) + 22) + '" text-anchor="start">Santiago centro</text></g>' +
      pts + '</svg>';

    $('#comunaList').innerHTML = D.COMUNAS.map(function (c, i) {
      return '<li><button type="button" class="comuna" data-i="' + i + '" aria-pressed="false"><i class="dot' + (c[3] ? ' dot--today' : '') + '" aria-hidden="true"></i>' + esc(c[0]) + '<span class="sr">' + (c[3] ? ', visita el mismo día' : ', visita programada') + '</span></button></li>';
    }).join('');

    var pick = function (i, scroll) {
      var c = D.COMUNAS[i];
      $$('.cpt', cov).forEach(function (g) { g.classList.toggle('is-on', +g.getAttribute('data-i') === i); });
      $$('#comunaList .comuna').forEach(function (b) { var on = +b.getAttribute('data-i') === i; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      $('#covName').textContent = c[0];
      $('.cov__card-k').textContent = c[3] ? 'Visita el mismo día' : 'Visita programada';
      $('#covDesc').textContent = c[3]
        ? 'Si nos escribes antes de las ' + P.horaCorteMismoDia + ', podemos visitarte hoy.'
        : 'Coordinamos la visita en el primer horario disponible.';
      var cta = $('#covCta');
      cta.hidden = false;
      cta.innerHTML = (page === 'empresas' ? 'Solicitar evaluación' : 'Cotizar en ' + esc(c[0])) + ARROW;
      cta.onclick = function () {
        if (page === 'empresas') go('evaluacion');
        else { document.dispatchEvent(new CustomEvent('dmt:comuna', { detail: c[0] })); go('cotizar'); }
      };
      ctx.comuna = c[0];
      if (hasGsap && !reduced) gsap.fromTo('#covCard', { y: 10, opacity: .4 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' });
    };
    cov.addEventListener('click', function (e) { var g = e.target.closest('.cpt'); if (g) pick(+g.getAttribute('data-i')); });
    $('#comunaList').addEventListener('click', function (e) {
      var b = e.target.closest('.comuna'); if (!b) return;
      pick(+b.getAttribute('data-i'));
      if (innerWidth < 1080) go('covCard', -130);
    });
    $('#comunaList').addEventListener('pointerover', function (e) {
      var b = e.target.closest('.comuna'); if (!b) return;
      $$('.cpt', cov).forEach(function (g) { g.classList.toggle('is-hint', g.getAttribute('data-i') === b.getAttribute('data-i')); });
    });
    if (hasGsap && !reduced) {
      gsap.from($$('.cpt', cov), { scale: 0, transformOrigin: 'center', opacity: 0, duration: .8, ease: 'back.out(2)', stagger: .05, scrollTrigger: { trigger: cov, start: 'top 75%' } });
      gsap.from($$('.andes path', cov), { opacity: 0, x: 30, duration: 1.4, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: cov, start: 'top 75%' } });
      var rv = $('.river', cov), len = rv.getTotalLength();
      gsap.fromTo(rv, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: cov, start: 'top 75%' } });
    }
  }

  /* ========================================================
     Validación compartida
     ======================================================== */
  function setErr(input, errEl, msg) {
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    errEl.hidden = !msg; errEl.textContent = msg || '';
    return !msg;
  }
  function busy(btn, on) { btn.setAttribute('aria-busy', on ? 'true' : 'false'); btn.disabled = !!on; }
  function announce(msg) { var l = $('#live'); l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 60); }

  /* Envío de solicitudes.
     Con ENDPOINT configurado se envía por POST. Sin ENDPOINT, el cliente termina la solicitud
     por WhatsApp o correo con el mensaje ya redactado: nunca se finge un envío. */
  function submitLead(o) {
    var lines = Object.keys(o.fields).filter(function (k) { return o.fields[k]; }).map(function (k) { return k + ': ' + o.fields[k]; });
    var body = o.intro + '\n\n' + lines.join('\n');
    if (D.ENDPOINT) {
      var fd = new FormData();
      fd.append('tipo', o.kind);
      Object.keys(o.fields).forEach(function (k) { fd.append(k, o.fields[k] || ''); });
      if (o.file) fd.append('adjunto', o.file);
      busy(o.btn, true); o.fail.hidden = true;
      return fetch(D.ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then(function (res) { if (!res.ok) throw new Error(res.status); busy(o.btn, false); o.onSent(); })
        .catch(function () { busy(o.btn, false); o.fail.hidden = false; o.fail.focus({ preventScroll: false }); });
    }
    var wa = 'https://wa.me/' + P.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(body);
    var mail = 'mailto:' + P.correo + '?subject=' + encodeURIComponent(o.subject) + '&body=' + encodeURIComponent(body);
    openModal('<span class="modal__ic">' + icon('i-check') + '</span>' +
      '<h2 class="h3x" id="modalTitle">' + esc(o.title) + '</h2>' +
      '<p class="lead">Tu solicitud ya está redactada. Envíala por el canal que prefieras y ' + esc(o.promise) + '</p>' +
      (o.file ? '<p class="micro">Recuerda adjuntar tu archivo (' + esc(o.file.name) + ') en el mensaje.</p>' : '') +
      '<div class="sheet__cta"><a class="btn" href="' + wa + '" target="_blank" rel="noopener">Enviar por WhatsApp' + ARROW + '</a>' +
      '<a class="btn btn--line" href="' + mail + '">Enviar por correo</a></div>');
  }

  /* ========================================================
     Arranque
     ======================================================== */
  window.DMT = {
    D: D, P: P, $: $, $$: $$, esc: esc, fill: fill, text: text, icon: icon, ARROW: ARROW, renderP: renderP,
    go: go, toast: toast, openModal: openModal, closeModal: closeModal, onReady: onReady, split: split,
    setErr: setErr, busy: busy, openWa: openWa, ctx: ctx, page: page, announce: announce, submitLead: submitLead,
    reduced: reduced, fine: fine, hasGsap: hasGsap,
    get lenis() { return lenis; },
    celOk: function (v) { return /^9\d{8}$/.test(v.replace(/\D/g, '')); },
    CEL_ERR: 'Ingresa un celular de 9 dígitos, por ejemplo 9 1234 5678.',
    FILE_ERR: 'El archivo pesa más de 10 MB. Envíalo comprimido o por correo después.'
  };

  function start() {
    animate();
    if (document.readyState === 'complete') intro(); else addEventListener('load', intro);
  }
  /* se espera a que los scripts de cada página terminen de construir su contenido */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveThumb(); if (hasGsap) ScrollTrigger.refresh(); });
})();
