/* DEMETER · página Empresas y comunidades: industrias, programas, método horizontal,
   carpeta de acreditaciones, reporte de ejemplo, SLA y formulario de evaluación. */
import { DATA, $, $$, reduced, fine, fmt, h, icon, go, openModal, onReady, setErr, announce, submitLead, mailOk, fileErr, ctx, gsap, ScrollTrigger } from './core.js';

const E = DATA.ev || {};

/* ========================================================
   Industrias y programas
   ======================================================== */
if (!reduced) gsap.from('.ind__row', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '#indList', start: 'top 85%' } });
/* Vista previa de cada industria que sigue al cursor (solo puntero fino y sin movimiento reducido). */
/* Se decide por estado (qué fila hay bajo el cursor) y no por pointerenter/leave: si la página se desplaza
   sin mover el mouse (rueda, o el clic que salta a Programas), esos eventos no llegan y la foto quedaba pegada
   en pantalla. Por eso también se oculta con el scroll y el clic, y su posición se limita a la ventana. */
const peek = $('.ind__peek');
if (peek && fine && !reduced) {
  const list = $('#indList');
  const GAP = 28, EDGE = 16;
  const px = gsap.quickTo(peek, 'x', { duration: .6, ease: 'power3.out' });
  const py = gsap.quickTo(peek, 'y', { duration: .6, ease: 'power3.out' });
  let cur = null, shown = false;
  function place(cx, cy, instant) {
    const w = peek.offsetWidth, hgt = peek.offsetHeight;
    let x = cx + GAP;
    if (x + w > innerWidth - EDGE) x = cx - GAP - w;            // sin espacio a la derecha: va a la izquierda del cursor
    const y = Math.max(EDGE, Math.min(innerHeight - hgt - EDGE, cy - hgt / 2));
    if (instant) { px(x, x); py(y, y); } else { px(x); py(y); }  // al aparecer, salta al cursor (no viaja desde la última posición)
  }
  function show(b, e) {
    if (cur !== b) { cur = b; peek.src = b.dataset.peek; }
    if (!shown) { shown = true; place(e.clientX, e.clientY, true); gsap.to(peek, { autoAlpha: 1, scale: 1, duration: .4, ease: 'expo.out', overwrite: 'auto' }); }
    else place(e.clientX, e.clientY, false);
  }
  function hide() {
    if (!shown) return;
    shown = false; cur = null;
    gsap.to(peek, { autoAlpha: 0, scale: .92, duration: .25, overwrite: 'auto' });
  }
  list.addEventListener('pointermove', (e) => {
    const b = e.target.closest('.ind__btn[data-peek]');
    if (b && e.pointerType === 'mouse') show(b, e); else hide();
  }, { passive: true });
  list.addEventListener('pointerleave', hide);
  list.addEventListener('click', hide);
  addEventListener('scroll', hide, { passive: true });
  addEventListener('blur', hide);
  document.addEventListener('visibilitychange', hide);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-prog]');
  if (b) {
    const name = b.getAttribute('data-prog');
    $$('.prog').forEach((x) => x.classList.toggle('is-picked', x.getAttribute('data-program') === name));
    go('programas');
    return;
  }
  const q = e.target.closest('[data-quote-prog]');
  if (q) {
    const v = q.getAttribute('data-quote-prog');
    const sel = $('#bTipo');
    if ($$('option', sel).some((o) => o.value === v)) sel.value = v;
    ctx.tipo = v.toLowerCase();
    toggleTipoOtra();
    go('evaluacion');
    setTimeout(() => $('#bEmpresa').focus({ preventScroll: true }), reduced ? 0 : 1500);
  }
});
/* "Otra" en tipo de instalación: se abre un campo obligatorio para especificarla */
const tipoOtra = () => $('#bTipo').value === DATA.tipoOtra;
function toggleTipoOtra(focus) {
  const wrap = $('#bTipoOtraWrap'), on = tipoOtra();
  wrap.hidden = !on;
  if (!on) setErr($('#bTipoOtra'), $('#err-bTipoOtra'), '');
  else if (focus) $('#bTipoOtra').focus();
}
$('#bTipo').addEventListener('change', function () { ctx.tipo = this.value.toLowerCase(); toggleTipoOtra(true); });
$('#bTipoOtra').addEventListener('input', function () { if (this.value.trim()) { setErr(this, $('#err-bTipoOtra'), ''); ctx.tipo = this.value.trim().toLowerCase(); } });

/* ========================================================
   Método horizontal (escritorio)
   ======================================================== */
if (!reduced) {
  const mm = gsap.matchMedia();
  mm.add('(min-width:1024px)', () => {
    const sec = $('[data-hsteps]'), track = $('[data-htrack]', sec), vp = track.parentNode, prog = $('[data-hprog]', sec);
    const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth);
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
    tl.to(track, { x: () => -dist(), ease: 'none' }, 0).to(prog, { scaleX: 1, ease: 'none' }, 0);
    $$('.hstep__n', sec).forEach((n) => tl.from(n, { yPercent: 35, ease: 'none' }, 0));
  });
}

/* ========================================================
   Carpeta de acreditaciones (las hojas vienen del build)
   ======================================================== */
(function folder() {
  const tabs = $('#folderTabs'); if (!tabs) return;
  const sheets = $$('.folder__sheet');
  let cur = 0;
  function sel(i, focus) {
    if (i === cur) { if (focus) $('#ft' + i).focus(); return; }
    const dir = i > cur ? 1 : -1; cur = i;
    $$('.folder__tab', tabs).forEach((b) => { const on = +b.getAttribute('data-d') === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    sheets.forEach((s, k) => { s.hidden = k !== i; });
    if (!reduced) gsap.fromTo(sheets[i], { yPercent: 30, rotate: dir * 1.5, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: .7, ease: 'expo.out', overwrite: true });
  }
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) sel(+b.getAttribute('data-d')); });
  tabs.addEventListener('keydown', (e) => {
    const n = sheets.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); sel((cur + 1) % n, true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); sel((cur + n - 1) % n, true); }
    if (e.key === 'Home') { e.preventDefault(); sel(0, true); }
    if (e.key === 'End') { e.preventDefault(); sel(n - 1, true); }
  });
})();

/* ========================================================
   Portal: reporte de ejemplo interactivo
   ======================================================== */
(function mock() {
  const el = $('#mock'); if (!el) return;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.st'); if (!b) return;
    const on = !b.classList.contains('is-on');
    $$('.st', el).forEach((x) => { const v = x === b && on; x.classList.toggle('is-on', v); x.setAttribute('aria-pressed', String(v)); });
  });
  if (!reduced) {
    gsap.from($$('.mock__bars i', el), { scaleY: 0, duration: 1.2, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 80%' } });
    gsap.from($$('.st', el), { scale: 0, duration: .6, ease: 'back.out(3)', stagger: .06, scrollTrigger: { trigger: el, start: 'top 80%' } });
    ScrollTrigger.create({ trigger: el, start: 'top 55%', once: true, onEnter: () => { const x = $('.st.alert', el); if (x) { x.classList.add('is-on'); setTimeout(() => x.classList.remove('is-on'), 3800); } } });
  }
})();

/* ========================================================
   SLA
   ======================================================== */
if (!reduced) gsap.to('#slaFill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.sla', start: 'top 70%', end: 'bottom 60%', scrub: .6 } });
else $('#slaFill').style.transform = 'none';

/* tarjetas flotantes del héroe */
if (fine && !reduced) {
  const tos = $$('.gcard').map((c) => ({ d: parseFloat(c.getAttribute('data-depth')), x: gsap.quickTo(c, 'x', { duration: 1.2, ease: 'power3.out' }), y: gsap.quickTo(c, 'y', { duration: 1.2, ease: 'power3.out' }) }));
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    tos.forEach((t) => { t.x(x * 26 * t.d); t.y(y * 20 * t.d); });
  }, { passive: true });
}
if (!reduced) {
  gsap.set('.gcard', { y: 60, opacity: 0 });
  onReady(() => gsap.to('.gcard', { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: .14, delay: .55 }));
}

/* ========================================================
   Formulario de evaluación
   ======================================================== */
function rutOk(raw) {
  const v = raw.replace(/[.\s-]/g, '').toUpperCase();
  if (!/^\d{7,8}[\dK]$/.test(v)) return false;
  const body = v.slice(0, -1), dv = v.slice(-1);
  let sum = 0, mul = 2;
  for (let i = body.length - 1; i >= 0; i--) { sum += +body[i] * mul; mul = mul === 7 ? 2 : mul + 1; }
  const r = 11 - (sum % 11);
  return dv === (r === 11 ? '0' : r === 10 ? 'K' : String(r));
}
$('#bRut').addEventListener('blur', function () {
  const v = this.value.trim();
  setErr(this, $('#err-bRut'), !v || rutOk(v) ? '' : E.rutError);
});
$('#bEmail').addEventListener('blur', function () {
  const v = this.value.trim(); if (!v) return;
  setErr(this, $('#err-bEmail'), mailOk(v) ? '' : E.correoError);
});
const biz = $('#biz');
const MAXB = (DATA.adjuntoMaxMB || 10) * 1024 * 1024;
biz.addEventListener('submit', (e) => {
  e.preventDefault();
  const chk = (id, msg) => setErr($('#' + id), $('#err-' + id), msg);
  const val = (id) => $('#' + id).value.trim();
  let ok = true;
  ok = chk('bEmpresa', val('bEmpresa') ? '' : E.empresaError) && ok;
  ok = chk('bRut', !val('bRut') || rutOk(val('bRut')) ? '' : E.rutError) && ok;
  ok = chk('bNombre', val('bNombre') ? '' : E.nombreError) && ok;
  ok = chk('bEmail', mailOk(val('bEmail')) ? '' : E.correoError) && ok;
  ok = chk('bTel', /^\d{9}$/.test(val('bTel').replace(/\D/g, '')) ? '' : E.telefonoError) && ok;
  ok = chk('bTipo', val('bTipo') ? '' : E.tipoError) && ok;
  if (tipoOtra()) ok = chk('bTipoOtra', val('bTipoOtra') ? '' : E.tipoOtraError) && ok;
  ok = chk('bSup', !val('bSup') || (/^(\d{1,3}(\.\d{3})+|\d+)$/.test(val('bSup')) && +val('bSup').replace(/\./g, '') > 0) ? '' : E.superficieError) && ok;
  const sedes = $('input[name="sedes"]:checked', biz);
  ok = setErr(null, $('#err-sedes'), sedes ? '' : E.sedesError) && ok;
  const file = $('#bAdj').files[0];
  const extOk = !file || /\.(pdf|docx?|xlsx?)$/i.test(file.name);
  ok = chk('bAdj', !extOk ? E.adjuntoTipoError : file && file.size > MAXB ? fileErr(DATA.adjuntoMaxMB) : '') && ok;
  if (!ok) {
    const errs = $$('.err:not([hidden])', biz).length;
    announce(errs === 1 ? E.error1 : fmt(E.errores, { n: errs }));
    const first = $('[aria-invalid="true"]', biz) || $('input[name="sedes"]', biz); if (first) first.focus();
    return;
  }
  const nombre = val('bNombre');
  submitLead({
    kind: 'evaluacion-empresas', form: biz, btn: $('button[type="submit"]', biz), fail: $('#bizFail'), file,
    subject: fmt(E.asunto, { empresa: val('bEmpresa') }),
    title: fmt(E.casiListo, { nombre }),
    promise: E.promesa,
    intro: E.intro,
    fields: {
      [E.campos.empresa]: val('bEmpresa'), [E.campos.rut]: val('bRut'), [E.campos.contacto]: nombre, [E.campos.cargo]: val('bCargo'),
      [E.campos.correo]: val('bEmail'), [E.campos.telefono]: '+56 ' + val('bTel'), [E.campos.tipo]: tipoOtra() ? val('bTipo') + ': ' + val('bTipoOtra') : val('bTipo'),
      [E.campos.superficie]: val('bSup'), [E.campos.sedes]: sedes.value, [E.campos.mensaje]: val('bMsg')
    },
    onSent: () => {
      const frag = document.createDocumentFragment();
      frag.append(
        h('span', { class: 'modal__ic' }, [icon('i-doc')]),
        h('h2', { class: 'h3x', id: 'modalTitle', text: fmt(E.listoTitulo, { nombre }) }),
        h('p', { class: 'lead', text: fmt(E.listoTexto, { correo: val('bEmail') }) })
      );
      openModal(frag);
      /* el formulario queda vacío para otra solicitud */
      biz.reset();
      toggleTipoOtra();
      $('#bizFail').hidden = true;
      $$('[aria-invalid]', biz).forEach((el) => el.setAttribute('aria-invalid', 'false'));
    }
  });
});
