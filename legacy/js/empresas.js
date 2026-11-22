/* DEMETER · página Empresas y comunidades */
(function () {
  'use strict';
  var M = window.DMT, D = M.D, P = M.P, $ = M.$, $$ = M.$$, esc = M.esc, text = M.text;
  var hasGsap = M.hasGsap, reduced = M.reduced;

  /* ========================================================
     Industrias
     ======================================================== */
  $('#indList').innerHTML = D.INDUSTRIES.map(function (r, i) {
    return '<li class="ind__row"><button type="button" class="ind__btn" data-prog="' + esc(r[3]) + '">' +
      '<span class="ind__n">0' + (i + 1) + '</span>' +
      '<span class="ind__main"><span class="ind__t">' + esc(r[1]) + '</span><span class="ind__d">' + esc(r[2]) + '</span></span>' +
      '<span class="ind__tag">Programa <em>DEMETER ' + esc(r[3]) + '</em><span class="ind__ic">' + M.icon(r[0]) + '</span></span>' +
      '</button></li>';
  }).join('');
  if (hasGsap && !reduced) gsap.from('.ind__row', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '#indList', start: 'top 85%' } });

  /* ========================================================
     Programas
     ======================================================== */
  $('#progGrid').innerHTML = D.PROGRAMS.map(function (p) {
    return '<article class="prog" data-program="' + esc(p[0]) + '">' +
      '<p class="prog__for">Para ' + esc(p[1].charAt(0).toLowerCase() + p[1].slice(1)) + '</p>' +
      '<h3 class="prog__t"><small>DEMETER</small>' + esc(p[0]) + '</h3>' +
      '<p>' + esc(p[2]) + '</p>' +
      '<button type="button" class="btn btn--sm btn--light" data-quote-prog="' + esc(p[3]) + '">Cotizar este programa' + M.ARROW + '</button></article>';
  }).join('');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-prog]');
    if (b) {
      var card = $('[data-program="' + b.getAttribute('data-prog') + '"]');
      $$('.prog').forEach(function (x) { x.classList.toggle('is-picked', x === card); });
      M.go('programas');
      return;
    }
    var q = e.target.closest('[data-quote-prog]');
    if (q) {
      $('#bTipo').value = q.getAttribute('data-quote-prog');
      M.ctx.tipo = q.getAttribute('data-quote-prog').toLowerCase();
      M.go('evaluacion');
      setTimeout(function () { $('#bEmpresa').focus({ preventScroll: true }); }, reduced ? 0 : 1500);
    }
  });
  $('#bTipo').addEventListener('change', function () { M.ctx.tipo = this.value.toLowerCase(); });

  /* ========================================================
     Método horizontal
     ======================================================== */
  if (hasGsap && !reduced) {
    var mm = gsap.matchMedia();
    mm.add('(min-width:1024px)', function () {
      var sec = $('[data-hsteps]'), track = $('[data-htrack]', sec), vp = track.parentNode, prog = $('[data-hprog]', sec);
      var dist = function () { return Math.max(0, track.scrollWidth - vp.clientWidth); };
      var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
      tl.to(track, { x: function () { return -dist(); }, ease: 'none' }, 0).to(prog, { scaleX: 1, ease: 'none' }, 0);
      $$('.hstep__n', sec).forEach(function (n) { tl.from(n, { yPercent: 35, ease: 'none' }, 0); });
    });
  }

  /* ========================================================
     Carpeta de acreditaciones
     ======================================================== */
  (function folder() {
    var tabs = $('#folderTabs'), sheet = $('#folderSheet'); if (!tabs) return;
    tabs.innerHTML = D.FOLDER.map(function (d, i) {
      return '<button type="button" role="tab" class="folder__tab" id="ft' + i + '" aria-controls="folderSheet" aria-selected="false" tabindex="-1" data-d="' + i + '"><b>' + (i + 1) + '</b>' + esc(d[0]) + '</button>';
    }).join('');
    var cur = -1;
    function sel(i, focus) {
      if (i === cur) return;
      var dir = i > cur ? 1 : -1; cur = i;
      $$('.folder__tab', tabs).forEach(function (b) { var on = +b.getAttribute('data-d') === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      var d = D.FOLDER[i];
      var html = '<p class="doc-k"><span>Documento ' + (i + 1) + ' de ' + D.FOLDER.length + '</span><span class="doc-ok">' + M.icon('i-check') + 'Incluido</span></p>' +
        '<p class="doc-t">' + esc(d[0]) + '</p><span class="doc-s">' + esc(text(d[1])) + '</span><p class="doc-d">' + esc(text(d[2])) + '</p>' +
        '<div class="doc-lines" aria-hidden="true"><i style="width:92%"></i><i style="width:78%"></i><i style="width:85%"></i><i style="width:60%"></i></div>';
      sheet.setAttribute('aria-labelledby', 'ft' + i);
      /* el contenido se escribe de inmediato; la animación es solo una capa encima */
      sheet.innerHTML = html;
      if (hasGsap && !reduced) gsap.fromTo(sheet, { yPercent: 30, rotate: dir * 1.5, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: .7, ease: 'expo.out', overwrite: true });
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) sel(+b.getAttribute('data-d')); });
    tabs.addEventListener('keydown', function (e) {
      var n = D.FOLDER.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); sel((cur + 1) % n, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); sel((cur + n - 1) % n, true); }
    });
    sel(0);
    $('#folderCount').textContent = D.FOLDER.length;
  })();

  /* ========================================================
     Portal: reporte de ejemplo interactivo
     ======================================================== */
  (function mock() {
    var el = $('#mock'); if (!el) return;
    var rooms = [[4, 8, 42, 40, 'Cocina'], [50, 8, 46, 40, 'Bodega seca'], [4, 54, 62, 40, 'Sala de ventas'], [70, 54, 26, 40, 'Basura']];
    var st = [
      [12, 30, 0, 'E-01', 'Sin actividad'], [32, 22, 0, 'E-02', 'Sin actividad'], [58, 30, 1, 'E-03', 'Consumo de cebo. Acción correctiva: sellar junta del portón.'],
      [80, 22, 0, 'E-04', 'Sin actividad'], [88, 38, 0, 'E-05', 'Sin actividad'], [16, 74, 0, 'E-06', 'Sin actividad'], [40, 82, 0, 'E-07', 'Sin actividad'],
      [56, 66, 0, 'E-08', 'Sin actividad'], [82, 76, 1, 'E-09', 'Rastros de roedor. Refuerzo programado sin costo.'], [30, 60, 0, 'E-10', 'Sin actividad']
    ];
    var bars = [38, 52, 30, 64, 46, 82, 40, 58, 34, 70, 44, 28];
    var months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    el.innerHTML =
      '<div class="mock__head"><div class="mock__id"><span class="mock__logo">' + M.icon('iso') + '</span><div><p class="mock__k">Reporte de ejemplo</p><p class="mock__t">Visita mensual · Local comercial</p></div></div>' +
      '<span class="mock__ok"><i></i>Listo para auditoría</span></div>' +
      '<div class="mock__plan" role="group" aria-label="Plano de estaciones de ejemplo. Toca una estación para ver su estado.">' +
      rooms.map(function (r) { return '<span class="mock__room" style="left:' + r[0] + '%;top:' + r[1] + '%;width:' + r[2] + '%;height:' + r[3] + '%"><span>' + r[4] + '</span></span>'; }).join('') +
      st.map(function (s) { return '<button type="button" class="st' + (s[2] ? ' alert' : '') + '" style="left:' + s[0] + '%;top:' + s[1] + '%" aria-label="Estación ' + s[3] + ': ' + s[4] + '"><span class="st__tip"><b>' + s[3] + '</b>' + s[4] + '</span></button>'; }).join('') +
      '</div>' +
      '<p class="mock__legend"><span><i></i>Sin actividad</span><span><i class="a"></i>Hallazgo con acción correctiva</span></p>' +
      '<div class="mock__row"><div class="mock__chart"><p class="mock__k">Actividad por mes</p><div class="mock__bars" role="img" aria-label="Gráfico de ejemplo de actividad mensual">' +
      bars.map(function (h, i) { return '<i class="' + (i === 5 || i === 9 ? 'hi' : '') + '" style="height:' + h + '%" title="' + months[i] + '"></i>'; }).join('') +
      '</div></div><div class="mock__docs"><span class="mock__doc">' + M.icon('i-doc') + 'Certificado</span><span class="mock__doc">' + M.icon('i-doc') + 'Ficha técnica</span><span class="mock__doc">' + M.icon('i-doc') + 'Hoja de seguridad</span></div></div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.st'); if (!b) return;
      $$('.st', el).forEach(function (x) { x.classList.toggle('is-on', x === b && !b.classList.contains('is-on')); });
    });
    if (hasGsap && !reduced) {
      gsap.from($$('.mock__bars i', el), { scaleY: 0, duration: 1.2, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 80%' } });
      gsap.from($$('.st', el), { scale: 0, duration: .6, ease: 'back.out(3)', stagger: .06, scrollTrigger: { trigger: el, start: 'top 80%' } });
      ScrollTrigger.create({ trigger: el, start: 'top 55%', once: true, onEnter: function () { var x = $('.st.alert', el); if (x) { x.classList.add('is-on'); setTimeout(function () { x.classList.remove('is-on'); }, 3800); } } });
    }
  })();

  /* ========================================================
     SLA
     ======================================================== */
  (function sla() {
    var call = parseFloat(P.slaLlamadaHoras) || 2, field = parseFloat(P.slaTerrenoHoras) || 24;
    /* escala no lineal: la llamada (pocas horas) se ve separada del inicio */
    var mark = $$('.sla__marks > span')[1]; if (mark) mark.style.left = Math.max(24, Math.min(60, Math.sqrt(call / field) * 100)) + '%';
    if (hasGsap && !reduced) gsap.to('#slaFill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.sla', start: 'top 70%', end: 'bottom 60%', scrub: .6 } });
    else $('#slaFill').style.transform = 'none';
  })();

  /* tarjetas flotantes del héroe */
  if (M.fine && hasGsap && !reduced) {
    var cards = $$('.gcard');
    addEventListener('pointermove', function (e) {
      var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      cards.forEach(function (c) { var d = parseFloat(c.getAttribute('data-depth')); gsap.to(c, { x: x * 26 * d, y: y * 20 * d, duration: 1.2, ease: 'power3.out' }); });
    }, { passive: true });
  }
  if (hasGsap && !reduced) {
    gsap.set('.gcard', { y: 60, opacity: 0 });
    M.onReady(function () { gsap.to('.gcard', { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: .14, delay: .55 }); });
  }

  /* ========================================================
     Formulario de evaluación
     ======================================================== */
  function rutOk(raw) {
    var v = raw.replace(/[.\s-]/g, '').toUpperCase();
    if (!/^\d{7,8}[\dK]$/.test(v)) return false;
    var body = v.slice(0, -1), dv = v.slice(-1), sum = 0, mul = 2;
    for (var i = body.length - 1; i >= 0; i--) { sum += +body[i] * mul; mul = mul === 7 ? 2 : mul + 1; }
    var r = 11 - (sum % 11);
    return dv === (r === 11 ? '0' : r === 10 ? 'K' : String(r));
  }
  var RUT_ERR = 'Revisa el RUT: el dígito verificador no coincide.';
  var MAIL_ERR = 'Al correo le falta la @ o el dominio. Ejemplo: nombre@empresa.cl.';
  $('#bRut').addEventListener('blur', function () {
    var v = this.value.trim();
    M.setErr(this, $('#err-bRut'), !v || rutOk(v) ? '' : RUT_ERR);
  });
  $('#bEmail').addEventListener('blur', function () {
    var v = this.value.trim(); if (!v) return;
    M.setErr(this, $('#err-bEmail'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : MAIL_ERR);
  });
  var biz = $('#biz');
  biz.addEventListener('submit', function (e) {
    e.preventDefault();
    var chk = function (id, msg) { return M.setErr($('#' + id), $('#err-' + id), msg); };
    var val = function (id) { return $('#' + id).value.trim(); };
    var ok = true;
    ok = chk('bEmpresa', val('bEmpresa') ? '' : 'Escribe el nombre de la empresa o comunidad.') && ok;
    ok = chk('bRut', !val('bRut') || rutOk(val('bRut')) ? '' : RUT_ERR) && ok;
    ok = chk('bNombre', val('bNombre') ? '' : 'Escribe tu nombre.') && ok;
    ok = chk('bEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('bEmail')) ? '' : MAIL_ERR) && ok;
    ok = chk('bTel', /^\d{9}$/.test(val('bTel').replace(/\D/g, '')) ? '' : 'Ingresa un teléfono de 9 dígitos.') && ok;
    ok = chk('bTipo', val('bTipo') ? '' : 'Elige el tipo de instalación.') && ok;
    ok = chk('bSup', !val('bSup') || +val('bSup').replace(/\./g, '') > 0 ? '' : 'Ingresa un número mayor que 0, o deja el campo vacío.') && ok;
    var sedes = $('input[name="sedes"]:checked', biz);
    ok = M.setErr(null, $('#err-sedes'), sedes ? '' : 'Elige cuántas sedes tienes.') && ok;
    var file = $('#bAdj').files[0];
    var extOk = !file || /\.(pdf|docx?|xlsx?)$/i.test(file.name);
    ok = chk('bAdj', !extOk ? 'Sube un archivo PDF, Word o Excel.' : file && file.size > 10 * 1024 * 1024 ? M.FILE_ERR : '') && ok;
    if (!ok) {
      var errs = $$('.err:not([hidden])', biz).length;
      M.announce('Hay ' + errs + (errs === 1 ? ' campo por revisar.' : ' campos por revisar.'));
      var first = $('[aria-invalid="true"]', biz) || $('input[name="sedes"]', biz); if (first) first.focus();
      return;
    }
    var nombre = val('bNombre');
    M.submitLead({
      kind: 'evaluacion-empresas', btn: $('button[type="submit"]', biz), fail: $('#bizFail'), file: file,
      subject: 'Solicitud de evaluación técnica · ' + val('bEmpresa'),
      title: 'Casi listo, ' + nombre + '.',
      promise: 'te responderemos en menos de ' + P.respuestaEmpresasHoras + ' horas hábiles para coordinar la visita.',
      intro: 'Hola DEMETER, quiero solicitar una evaluación técnica.',
      fields: {
        Empresa: val('bEmpresa'), RUT: val('bRut'), Contacto: nombre, Cargo: val('bCargo'),
        Correo: val('bEmail'), 'Teléfono': '+56 ' + val('bTel'), 'Tipo de instalación': val('bTipo'),
        'Superficie (m²)': val('bSup'), Sedes: sedes.value
      },
      onSent: function () {
        M.openModal('<span class="modal__ic">' + M.icon('i-doc') + '</span><h2 class="h3x" id="modalTitle">Gracias, ' + esc(nombre) + '.</h2>' +
          '<p class="lead">Tu solicitud ya está con nuestro equipo técnico. Te escribiremos a ' + esc(val('bEmail')) + ' en menos de <span data-p="respuestaEmpresasHoras"></span> horas hábiles para coordinar la visita.</p>');
      }
    });
  });
})();
