/* DEMETER · página Hogar */
(function () {
  'use strict';
  var M = window.DMT, D = M.D, P = M.P, $ = M.$, $$ = M.$$, esc = M.esc;
  var hasGsap = M.hasGsap, reduced = M.reduced;
  var state = { plan: null };

  /* ========================================================
     Ilustraciones de especímenes (línea fina, 120×120)
     ======================================================== */
  var ART = {
    rat: '<ellipse class="fillsoft" cx="58" cy="68" rx="30" ry="15"/>' +
      '<path d="M22 78C22 58 40 46 60 46C76 46 88 54 94 64L104 70C106 71 106 73 104 74L96 78C92 82 86 84 80 84H30C25 84 22 82 22 78Z"/>' +
      '<ellipse cx="74" cy="50" rx="8" ry="10"/><ellipse cx="74" cy="51.5" rx="4.2" ry="5.8"/>' +
      '<circle cx="88" cy="62" r="1.8" fill="currentColor"/><circle cx="105" cy="72" r="1.4" fill="currentColor"/>' +
      '<path d="M101 71L115 65M101 73H116M101 75L114 80"/>' +
      '<path d="M22 80C12 82 7 91 13 98C20 105 33 99 41 104"/>' +
      '<path d="M40 84L37 91M44 84L46 91M70 84L68 91M76 84L79 90"/>',
    spider: '<ellipse class="fillsoft" cx="60" cy="78" rx="13" ry="17"/>' +
      '<ellipse cx="60" cy="50" rx="10" ry="12"/><ellipse cx="60" cy="78" rx="13" ry="17"/>' +
      '<path d="M60 41C57 43 56.5 47 60 52C63.5 47 63 43 60 41Z" fill="currentColor"/>' +
      '<path d="M51 44L36 30L29 13M50 49L32 42L17 37M50 54L32 61L18 71M52 58L39 74L31 95"/>' +
      '<path d="M69 44L84 30L91 13M70 49L88 42L103 37M70 54L88 61L102 71M68 58L81 74L89 95"/>' +
      '<path d="M56 39L53 32M64 39L67 32"/>',
    roach: '<path class="fillsoft" d="M46 44C44 70 50 92 60 98C70 92 76 70 74 44Z"/>' +
      '<ellipse cx="60" cy="38" rx="14" ry="10"/><path d="M56 33V43M64 33V43"/>' +
      '<path d="M46 44C44 70 50 92 60 98C70 92 76 70 74 44Z"/><path d="M60 47V96"/>' +
      '<path d="M55 30C48 18 38 10 25 6M65 30C72 18 82 10 95 6"/>' +
      '<path d="M47 51L34 46L25 52M46 63L30 65L21 73M48 75L35 85L29 97"/>' +
      '<path d="M73 51L86 46L95 52M74 63L90 65L99 73M72 75L85 85L91 97"/>' +
      '<path d="M57 97L54 105M63 97L66 105"/>',
    ant: '<ellipse class="fillsoft" cx="60" cy="76" rx="10" ry="13"/>' +
      '<circle cx="60" cy="28" r="8"/><ellipse cx="60" cy="47" rx="5" ry="9"/><circle cx="60" cy="59.5" r="2.6"/><ellipse cx="60" cy="76" rx="10" ry="13"/>' +
      '<path d="M56 22L47 13L42 19M64 22L73 13L78 19M57 35L55 38M63 35L65 38"/>' +
      '<path d="M56 42L43 35L35 39M55 47L39 50L31 59M56 52L44 63L38 76"/>' +
      '<path d="M64 42L77 35L85 39M65 47L81 50L89 59M64 52L76 63L82 76"/>',
    wasp: '<path class="fillsoft" d="M52 50C50 70 54 86 60 96C66 86 70 70 68 50Z"/>' +
      '<ellipse cx="60" cy="26" rx="8" ry="6.5"/><ellipse cx="60" cy="40" rx="8.5" ry="9"/>' +
      '<path d="M52 50C50 70 54 86 60 96C66 86 70 70 68 50Z"/>' +
      '<path d="M52.5 60C57 62 63 62 67.5 60M53 70C57 72 63 72 67 70M55 80C58 82 62 82 65 80"/>' +
      '<path d="M53 37C38 29 23 33 19 44C29 49 44 46 54 42Z"/><path d="M53 43C40 46 30 54 30 63C40 61 48 55 55 47Z"/>' +
      '<path d="M67 37C82 29 97 33 101 44C91 49 76 46 66 42Z"/><path d="M67 43C80 46 90 54 90 63C80 61 72 55 65 47Z"/>' +
      '<path d="M57 21C54 14 50 10 45 10M63 21C66 14 70 10 75 10M60 96V103"/>',
    bird: '<path class="fillsoft" d="M56 62C66 56 84 56 98 64C86 69 70 70 56 66Z"/>' +
      '<circle cx="40" cy="42" r="9"/><path d="M31.5 41L23 44L31.5 46"/><circle cx="37.5" cy="40" r="1.6" fill="currentColor"/>' +
      '<path d="M46 48C52 54 54 60 62 62H96L111 70L95 73C85 85 63 88 50 79C41 72 39 62 42 51"/>' +
      '<path d="M56 62C66 56 84 56 98 64C86 69 70 70 56 66"/><path d="M44 50C46 54 48 56 52 57"/>' +
      '<path d="M60 83L58 94M57 94H63M68 83L70 94M67 94H73"/>',
    unknown: '<circle class="fillsoft" cx="52" cy="52" r="26"/><circle cx="52" cy="52" r="26"/><circle cx="52" cy="52" r="19"/>' +
      '<path d="M71 71L97 97" stroke-width="5"/><path d="M45 46A7 7 0 1158 49C55 51 52 53 52 58"/><circle cx="52" cy="65" r="1.8" fill="currentColor"/>'
  };
  function art(id, cls) {
    return '<svg class="' + (cls || 'spec__art') + '" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ART[id] + '</svg>';
  }

  /* ========================================================
     Vitrina de especímenes
     ======================================================== */
  var specimens = $('#specimens');
  specimens.innerHTML = D.PESTS.map(function (p, i) {
    var ask = !p[5];
    return '<button type="button" class="spec' + (ask ? ' spec--ask' : '') + '" data-pest="' + i + '" data-cursor="' + (ask ? 'Enviar' : 'Ver ficha') + '">' +
      '<span class="spec__plate"><span class="spec__no">N.º ' + String(i + 1).padStart(2, '0') + '</span><span class="spec__pin" aria-hidden="true"></span>' +
      art(p[0]) + '</span>' +
      '<span class="spec__body"><span class="spec__name">' + esc(p[1]) + '</span><span class="spec__latin">' + esc(p[2]) + '</span>' +
      (ask ? '' : '<span class="spec__wh">' + M.icon('i-pin') + esc(p[3]) + '</span>') +
      '<span class="spec__go">' + (ask ? 'Mandar una foto' : 'Ver tratamiento') + M.icon('i-arrow') + '</span></span></button>';
  }).join('') +
    '<div class="spec spec--cta on-dark"><p class="label">Cotizador</p><div><p class="spec__name">¿Ya sabes qué es? Cotiza en 2 minutos.</p>' +
    '<a href="#cotizar" class="btn btn--tan btn--sm" style="margin-top:20px">Cotizar mi visita' + M.ARROW + '</a></div></div>';

  specimens.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pest]'); if (!b) return;
    var p = D.PESTS[+b.getAttribute('data-pest')];
    if (!p[5]) { M.openWa('foto'); return; }
    M.openModal(
      '<div class="sheet">' +
        '<div class="sheet__head"><span class="sheet__art">' + art(p[0], '') + '</span><div><p class="label">Ficha de la plaga</p><h2 class="h3x" id="modalTitle">' + esc(p[1]) + '</h2><p class="spec__latin">' + esc(p[2]) + '</p></div></div>' +
        '<span class="sheet__where">' + M.icon('i-pin') + 'Suele aparecer en: ' + esc(p[3]) + '</span>' +
        '<p class="lead">' + esc(p[4]) + '</p>' +
        (p[6] ? '<div class="sheet__sign"><p class="label label--dk">Cómo reconocerla</p><p>' + esc(p[6]) + '</p></div>' : '') +
        '<ol class="sheet__steps">' + D.STEPS.map(function (s, i) { return '<li><b>0' + (i + 1) + '</b><strong>' + esc(s[0]) + '</strong><p>' + esc(s[1]) + '</p></li>'; }).join('') + '</ol>' +
        '<div class="sheet__cta"><button type="button" class="btn" data-quote-pest="' + esc(p[5]) + '">Cotizar mi visita' + M.ARROW + '</button>' +
        '<button type="button" class="btn btn--line" data-wa="plaga" data-wa-arg="' + esc(p[1].toLowerCase()) + '">Escribir por WhatsApp</button></div>' +
      '</div>');
  });
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-quote-pest]'); if (!q) return;
    M.closeModal(true);
    var chip = q.getAttribute('data-quote-pest');
    $$('input[name="plaga"]', wiz).forEach(function (o) { o.checked = o.value === chip; });
    pre('Plaga: ' + chip);
    setTimeout(function () { M.go('cotizar'); focusStep(); }, 250);
  });

  /* inclinación 3D de las láminas */
  if (M.fine && !reduced) {
    specimens.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.spec:not(.spec--cta)'); if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      var a = c.querySelector('.spec__art');
      a.style.transform = 'scale(1.08) rotateY(' + (x * 22) + 'deg) rotateX(' + (-y * 22) + 'deg)';
    });
    specimens.addEventListener('pointerout', function (e) {
      var c = e.target.closest('.spec'); if (c && !c.contains(e.relatedTarget)) { var a = c.querySelector('.spec__art'); if (a) a.style.transform = ''; }
    });
  }

  /* ========================================================
     Lupa de inspección
     ======================================================== */
  (function lens() {
    var stage = $('#lensStage'), reveal = $('#lensReveal'), glass = $('#lensGlass');
    if (!stage) return;
    var spots = $('#lensSpots');
    spots.innerHTML = D.FINDS.map(function (f, i) {
      return '<button type="button" class="lens__spot" data-f="' + i + '" aria-pressed="false" aria-label="Hallazgo ' + (i + 1) + ': ' + esc(f[2]) + '">' + (i + 1) + '</button>';
    }).join('');
    var pos = { x: 50, y: 50 }, R = 0, target = { x: 50, y: 50 }, active = -1, touched = false, tour = 0, raf = 0;
    function radius() { return Math.max(56, Math.min(110, stage.clientWidth * .17)); }
    function apply() {
      reveal.style.setProperty('--x', pos.x + '%'); reveal.style.setProperty('--y', pos.y + '%'); reveal.style.setProperty('--r', R + 'px');
      glass.style.setProperty('--r', R + 'px');
      glass.style.left = pos.x + '%'; glass.style.top = pos.y + '%';
      var w = stage.clientWidth, h = stage.clientHeight, near = -1, best = 1e9;
      D.FINDS.forEach(function (f, i) {
        var dx = (f[0] - pos.x) / 100 * w, dy = (f[1] - pos.y) / 100 * h, d = Math.sqrt(dx * dx + dy * dy);
        if (d < R * .85 && d < best) { best = d; near = i; }
      });
      if (near !== active) show(near);
    }
    function show(i) {
      active = i;
      $$('.lens__spot', spots).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-f') === i)); });
      if (i < 0) {
        $('#lensNum').textContent = '00';
        $('#lensTitle').textContent = 'Mueve la lupa sobre el plano';
        $('#lensDesc').textContent = 'Así mira tu casa un técnico DEMETER: primero, la causa.';
        return;
      }
      var f = D.FINDS[i];
      $('#lensNum').textContent = String(i + 1).padStart(2, '0');
      $('#lensTitle').textContent = f[2];
      $('#lensDesc').textContent = f[3];
      if (hasGsap && !reduced) gsap.fromTo('#lensCard', { y: 8, opacity: .5 }, { y: 0, opacity: 1, duration: .45, ease: 'expo.out' });
    }
    function loop() {
      var k = reduced ? 1 : .16;
      pos.x += (target.x - pos.x) * k; pos.y += (target.y - pos.y) * k;
      apply();
      if (Math.abs(target.x - pos.x) > .05 || Math.abs(target.y - pos.y) > .05) raf = requestAnimationFrame(loop); else raf = 0;
    }
    function moveTo(x, y) { target.x = Math.max(4, Math.min(96, x)); target.y = Math.max(5, Math.min(95, y)); if (!raf) raf = requestAnimationFrame(loop); }
    function fromEvent(e) { var r = stage.getBoundingClientRect(); moveTo((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); }
    /* recorrido automático: silencioso para lectores de pantalla, se pausa fuera de vista y con el botón */
    var card = $('#lensCard'), pauseBtn = $('#lensPause'), inView = false, paused = false;
    function stopTour() {
      touched = true; clearInterval(tour);
      card.setAttribute('aria-live', 'polite');
      if (pauseBtn) pauseBtn.hidden = true;
    }
    function tick() {
      if (touched || paused || !inView) return;
      tourIdx = (tourIdx + 1) % D.FINDS.length; moveTo(D.FINDS[tourIdx][0], D.FINDS[tourIdx][1]);
    }
    var tourIdx = 0;
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: .4 }).observe(stage);
    if (pauseBtn) pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? 'Reanudar recorrido' : 'Pausar recorrido';
    });
    stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') stopTour(); });
    stage.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) fromEvent(e); });
    stage.addEventListener('pointerdown', function (e) { stopTour(); stage.setPointerCapture(e.pointerId); fromEvent(e); });
    spots.addEventListener('click', function (e) {
      var b = e.target.closest('.lens__spot'); if (!b) return;
      stopTour(); var f = D.FINDS[+b.getAttribute('data-f')]; moveTo(f[0], f[1]);
    });
    function grow(to) {
      if (hasGsap && !reduced) { var o = { r: R }; gsap.to(o, { r: to, duration: 1.1, ease: 'expo.out', onUpdate: function () { R = o.r; apply(); } }); }
      else { R = to; apply(); }
    }
    addEventListener('resize', function () { if (R) { R = radius(); apply(); } });
    M.onReady(function () {
      var f0 = D.FINDS[0]; pos.x = target.x = f0[0] + 10; pos.y = target.y = f0[1] - 20;
      setTimeout(function () {
        grow(radius());
        moveTo(D.FINDS[0][0], D.FINDS[0][1]);
        if (!reduced) tour = setInterval(tick, 3600);
        else if (pauseBtn) pauseBtn.hidden = true;
      }, 900);
    });
  })();

  /* ========================================================
     Método: la línea se dibuja con el scroll y enciende cada paso al llegar a su nodo
     ======================================================== */
  (function flow() {
    var list = $('#stepsList'); if (!list) return;
    var steps = $$('.flow__step', list);
    /* umbral de cada nodo = su posición real sobre la línea (horizontal en escritorio, vertical en móvil) */
    /* la línea va del centro del primer nodo al centro del último */
    var th = [];
    function measure() {
      var horiz = matchMedia('(min-width:1024px)').matches;
      var c = steps.map(function (s) {
        var n = s.querySelector('.flow__node');
        /* offsetLeft/Top ignoran los transform de las animaciones de entrada */
        return horiz ? s.offsetLeft + n.offsetLeft + n.offsetWidth / 2 : s.offsetTop + n.offsetTop + n.offsetHeight / 2;
      });
      var len = Math.max(1, c[c.length - 1] - c[0]);
      list.style.setProperty('--len', len + 'px');
      th = c.map(function (x) { return (x - c[0]) / len; });
    }
    function thresholds() { return th; }
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    addEventListener('resize', function () { measure(); set(parseFloat(list.style.getPropertyValue('--p')) || 0); });
    function set(p) {
      list.style.setProperty('--p', p.toFixed(3));
      var th = thresholds();
      steps.forEach(function (s, i) { s.classList.toggle('is-on', p >= th[i] - .005); });
    }
    if (hasGsap && !reduced) {
      set(0);
      ScrollTrigger.create({ trigger: list, start: 'top 75%', end: 'bottom 55%', scrub: .6, onUpdate: function (st) { set(st.progress); } });
      gsap.from(steps, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: list, start: 'top 85%' } });
    } else set(1);
    /* el check del encabezado se dibuja al entrar en pantalla */
    if (hasGsap && !reduced) $$('.flow__check').forEach(function (chk) {
      chk.classList.add('is-hidden');
      ScrollTrigger.create({ trigger: chk, start: 'top 80%', once: true, onEnter: function () {
        chk.classList.add('is-drawn'); requestAnimationFrame(function () { chk.classList.remove('is-hidden'); });
      } });
    });
  })();

  /* ========================================================
     Rueda de estaciones
     ======================================================== */
  (function wheel() {
    var dial = $('#wheelDial'); if (!dial) return;
    var S = D.SEASONS, cx = 85, cy = 85, ro = 82, ri = 46;
    function arc(a0, a1) {
      var p = function (r, a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
      var A = p(ro, a0), B = p(ro, a1), C = p(ri, a1), E = p(ri, a0);
      return 'M' + A + 'A' + ro + ' ' + ro + ' 0 0 1 ' + B + 'L' + C + 'A' + ri + ' ' + ri + ' 0 0 0 ' + E + 'Z';
    }
    var month = new Date().getMonth();
    var now = S.findIndex(function (s) { return s[3].indexOf(month) > -1; });
    /* el mes actual en el anillo: septiembre arriba (primavera parte ahí) */
    var monthAngle = function (m) { var idx = (m - 8 + 12) % 12; return -Math.PI / 2 + (idx + .5) / 12 * Math.PI * 2; };
    var svg = '<svg viewBox="0 0 170 170">';
    S.forEach(function (s, i) {
      var a0 = -Math.PI / 2 + i * Math.PI / 2 + .02, a1 = a0 + Math.PI / 2 - .04, am = (a0 + a1) / 2, rl = (ro + ri) / 2;
      svg += '<path class="seg-arc" data-s="' + i + '" d="' + arc(a0, a1) + '"/>';
      svg += '<text class="seg-lbl" data-s="' + i + '" x="' + (cx + rl * Math.cos(am)) + '" y="' + (cy + rl * Math.sin(am) + 3.5) + '" text-anchor="middle">' + s[1].slice(0, 3) + '</text>';
    });
    var ma = monthAngle(month);
    svg += '<circle class="core" cx="85" cy="85" r="40"/><text class="core-t" x="85" y="82">HOY</text><text class="core-t" x="85" y="95" id="wheelNow"></text>';
    svg += '<line class="hand" x1="' + (cx + 30 * Math.cos(ma)) + '" y1="' + (cy + 30 * Math.sin(ma)) + '" x2="' + (cx + 92 * Math.cos(ma)) + '" y2="' + (cy + 92 * Math.sin(ma)) + '"/>';
    svg += '<circle class="now" cx="' + (cx + 92 * Math.cos(ma)) + '" cy="' + (cy + 92 * Math.sin(ma)) + '" r="4"/></svg>';
    dial.innerHTML = svg;
    $('#wheelNow').textContent = S[now][1].toUpperCase();
    $('#wheelTabs').innerHTML = S.map(function (s, i) {
      return '<button type="button" role="tab" class="wheel__tab" id="wt' + i + '" aria-controls="wheelPanel" aria-selected="false" tabindex="-1" data-s="' + i + '">' + s[1] + '</button>';
    }).join('');
    function sel(i, focus) {
      $$('.seg-arc, .seg-lbl', dial).forEach(function (el) { el.classList.toggle('is-on', +el.getAttribute('data-s') === i); });
      $$('.wheel__tab').forEach(function (b) { var on = +b.getAttribute('data-s') === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      var s = S[i];
      $('#wheelPanel').setAttribute('aria-labelledby', 'wt' + i);
      $('#wheelPanel').innerHTML = '<p class="when">' + s[2] + (i === now ? ' · estás aquí' : '') + '</p><p>' + esc(s[4]) + '</p><p><strong>En la visita:</strong> ' + esc(s[5]) + '</p>';
      if (hasGsap && !reduced) gsap.fromTo('#wheelPanel', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45, ease: 'expo.out' });
    }
    dial.addEventListener('click', function (e) { var a = e.target.closest('[data-s]'); if (a) sel(+a.getAttribute('data-s')); });
    $('#wheelTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) sel(+b.getAttribute('data-s')); });
    $('#wheelTabs').addEventListener('keydown', function (e) {
      var cur = +document.activeElement.getAttribute('data-s');
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); sel((cur + 1) % 4, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); sel((cur + 3) % 4, true); }
    });
    sel(now);
    if (hasGsap && !reduced) gsap.from($$('.seg-arc', dial), { scale: .6, opacity: 0, transformOrigin: '85px 85px', duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: dial, start: 'top 85%' } });
  })();

  /* ========================================================
     Productos (el desplegable solo aparece con datos reales)
     ======================================================== */
  if (D.PRODUCTOS.length) {
    $('#prodBody').innerHTML = D.PRODUCTOS.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('');
  } else if ($('#prodAcc')) $('#prodAcc').hidden = true;

  /* ========================================================
     Planes
     ======================================================== */
  function pre(t) { var w = $('#wPlan'); w.hidden = false; w.textContent = t; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-plan]'); if (!b) return;
    state.plan = b.getAttribute('data-plan');
    $$('.plan').forEach(function (p) { p.classList.toggle('is-picked', p.contains(b)); });
    pre(state.plan);
    M.go('cotizar');
    setTimeout(focusStep, 900);
  });

  /* ========================================================
     Cotizador
     ======================================================== */
  var wiz = $('#wiz'), step = 1, locked = false;
  $('#pestChips').innerHTML = D.CHIPS.map(function (c) { return '<label class="opt"><input type="checkbox" name="plaga" value="' + esc(c) + '"><span>' + esc(c) + '</span></label>'; }).join('');
  function focusStep() { var l = $('fieldset[data-step="' + step + '"] legend', wiz); if (l) l.focus({ preventScroll: true }); }
  function showStep(n, focus) {
    n = Math.max(1, Math.min(4, n));
    var prev = step; step = n;
    $$('fieldset[data-step]', wiz).forEach(function (f) { f.hidden = +f.getAttribute('data-step') !== n; });
    $('#wStepN').textContent = n; $('#wBar').style.width = (n * 25) + '%';
    $('#wBack').hidden = n === 1; $('#wNext').hidden = n === 4; $('#wSubmit').hidden = n !== 4; $('#wLegal').hidden = n !== 4;
    /* el botón de envío solo existe como tal en el último paso */
    $('#wSubmit').type = n === 4 ? 'submit' : 'button';
    var fs = $('fieldset[data-step="' + n + '"]', wiz);
    if (focus !== false) {
      locked = true; setTimeout(function () { locked = false; }, 450);
      if (hasGsap && !reduced) gsap.fromTo(fs, { x: n > prev ? 40 : -40, opacity: 0 }, { x: 0, opacity: 1, duration: .55, ease: 'expo.out' });
      focusStep();
    }
    if (hasGsap) ScrollTrigger.refresh();
  }
  wiz.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'lugar') { $('#officeNotice').hidden = t.value !== 'Oficina o local'; $('#e1').hidden = true; }
    if (t.name === 'plaga') {
      $('#e3').hidden = true;
      if (t.checked) $$('input[name="plaga"]', wiz).forEach(function (o) { if (o !== t && (t.value === 'No estoy seguro' || o.value === 'No estoy seguro')) o.checked = false; });
    }
    if (t.id === 'wComuna') checkComuna();
  });
  function checkComuna() {
    var sel = $('#wComuna'), opt = sel.selectedOptions[0], v = sel.value;
    $('#comunaOk').hidden = true; $('#outWrap').hidden = true;
    if (!v) return M.setErr(sel, $('#e2'), 'Elige tu comuna para confirmar que llegamos.');
    if (opt.hasAttribute('data-out')) {
      M.setErr(sel, $('#e2'), 'Por ahora atendemos solo el Gran Santiago. Déjanos tu correo y te avisamos cuando lleguemos a tu comuna.');
      $('#outWrap').hidden = false; return false;
    }
    M.setErr(sel, $('#e2'), '');
    M.ctx.comuna = v;
    var today = D.COMUNAS.some(function (c) { return c[0] === v && c[3]; });
    $('#comunaOk').hidden = false;
    $('#comunaOk').textContent = today ? 'Llegamos a ' + v + '. Si nos escribes antes de las ' + P.horaCorteMismoDia + ', puede ser hoy.' : 'Llegamos a ' + v + '. Te damos el primer horario disponible.';
    return true;
  }
  document.addEventListener('dmt:comuna', function (e) {
    $('#wComuna').value = e.detail; var cbc = $('#cbComuna'); if (cbc) cbc.value = e.detail; checkComuna();
    setTimeout(focusStep, 900);
  });
  function outNotify() {
    var m = $('#outEmail');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim())) {
      m.setAttribute('aria-invalid', 'true'); m.focus();
      M.announce('Revisa tu correo: le falta la @ o el dominio.'); M.toast('Revisa tu correo: le falta la @ o el dominio.');
      return;
    }
    m.setAttribute('aria-invalid', 'false');
    M.submitLead({
      kind: 'aviso-cobertura', btn: $('#outBtn'), fail: $('#wizFail'), subject: 'Aviso de cobertura',
      title: 'Envíanos tu correo y te avisamos', promise: 'te escribiremos apenas lleguemos a tu comuna.',
      intro: 'Hola DEMETER, quiero que me avisen cuando atiendan mi comuna.', fields: { Correo: m.value.trim() },
      onSent: function () { M.toast('Listo. Te avisamos apenas lleguemos a tu comuna.'); }
    });
  }
  $('#outBtn').addEventListener('click', outNotify);
  $('#outEmail').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); outNotify(); } });
  function valid(n) {
    if (n === 1) { var ok = !!$('input[name="lugar"]:checked', wiz); $('#e1').hidden = ok; return ok; }
    if (n === 2) return checkComuna();
    if (n === 3) { var ok3 = $$('input[name="plaga"]:checked', wiz).length > 0; $('#e3').hidden = ok3; return ok3; }
    return true;
  }
  function next() {
    if (locked || step >= 4) return;
    if (valid(step)) showStep(step + 1);
    else { var err = $('fieldset[data-step="' + step + '"] .err:not([hidden])', wiz); if (err) M.announce(err.textContent); }
  }
  $('#wNext').addEventListener('click', next);
  $('#wBack').addEventListener('click', function () { if (!locked) showStep(step - 1); });
  wiz.addEventListener('submit', function (e) {
    e.preventDefault();
    /* Enter en un paso intermedio avanza en vez de enviar */
    if (step < 4) { next(); return; }
    if (locked) return;
    var n = $('#wNombre'), c = $('#wCel'), f = $('#wFoto'), file = f.files[0];
    var ok = M.setErr(n, $('#eNombre'), n.value.trim() ? '' : 'Escribe tu nombre para saber a quién llamar.');
    ok = M.setErr(c, $('#eCel'), M.celOk(c.value) ? '' : M.CEL_ERR) && ok;
    ok = M.setErr(f, $('#eFoto'), file && file.size > 10 * 1024 * 1024 ? M.FILE_ERR : '') && ok;
    if (!ok) { $('[aria-invalid="true"]', wiz).focus(); M.announce('Revisa los campos marcados.'); return; }
    var nombre = n.value.trim();
    M.submitLead({
      kind: 'cotizacion-hogar', btn: $('#wSubmit'), fail: $('#wizFail'), file: file,
      subject: 'Cotización Hogar · ' + nombre,
      title: '¡Casi listo, ' + nombre + '!',
      promise: 'un técnico te contactará en menos de ' + P.respuestaHogarMin + ' minutos en horario hábil.',
      intro: 'Hola DEMETER, quiero cotizar un control de plagas.',
      fields: {
        Lugar: ($('input[name="lugar"]:checked', wiz) || {}).value,
        Comuna: $('#wComuna').value,
        Plaga: $$('input[name="plaga"]:checked', wiz).map(function (o) { return o.value; }).join(', '),
        Plan: state.plan || '',
        Nombre: nombre,
        Celular: '+56 ' + c.value.trim()
      },
      onSent: function () {
        M.openModal('<span class="modal__ic">' + M.icon('i-check') + '</span><h2 class="h3x" id="modalTitle">¡Listo, ' + esc(nombre) + '!</h2>' +
          '<p class="lead">Recibimos tu solicitud. Un técnico te contactará en menos de <span data-p="respuestaHogarMin"></span> minutos en horario hábil.</p>' +
          '<p>Mientras tanto, guarda alimentos y utensilios y despeja el acceso a la zona afectada.</p>');
      }
    });
  });
  showStep(1, false);

  /* llamada de vuelta. Sin ENDPOINT, una urgencia se resuelve con una llamada directa, no por chat. */
  if (!D.ENDPOINT) {
    var cbOld = $('#cbForm'), cb = document.createElement('div');
    cb.className = cbOld.className; cb.id = 'cbForm';
    cbOld.parentNode.replaceChild(cb, cbOld);
    cb.innerHTML = '<h3 class="h3">¿Es urgente? Llámanos ahora.</h3>' +
      '<p class="micro">Atendemos ' + esc(P.horario) + '. Fuera de ese horario, escríbenos por WhatsApp y te llamamos apenas abramos.</p>' +
      '<a class="btn btn--tan btn--full" href="tel:' + P.telefono.replace(/[^\d+]/g, '') + '">Llamar al ' + esc(P.telefono) + '<span class="btn__chip">' + M.icon('i-phone') + '</span></a>';
  }
  if (D.ENDPOINT) $('#cbForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = $('#cbCel'), s = $('#cbComuna');
    var ok = M.setErr(c, $('#cbCelErr'), M.celOk(c.value) ? '' : M.CEL_ERR);
    ok = M.setErr(s, $('#cbComunaErr'), s.value ? '' : 'Elige tu comuna para confirmar que llegamos.') && ok;
    if (!ok) { $('#cbForm [aria-invalid="true"]').focus(); M.announce('Revisa los campos marcados.'); return; }
    M.submitLead({
      kind: 'llamada', btn: $('#cbForm button[type="submit"]'), fail: $('#cbFail'),
      subject: 'Llamada urgente', title: 'Pide tu llamada', promise: 'un técnico te llama en menos de ' + P.callbackMin + ' minutos (' + P.horario + ').',
      intro: 'Hola DEMETER, es urgente: por favor llámenme.', fields: { Celular: '+56 ' + c.value.trim(), Comuna: s.value },
      onSent: function () { M.toast('Listo. Un técnico te llama en menos de ' + P.callbackMin + ' minutos.'); e.target.reset(); }
    });
  });
})();
