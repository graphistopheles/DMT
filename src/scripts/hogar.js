/* DEMETER · página Hogar: vitrina de plagas, lupa, método, rueda de estaciones, planes y cotizador. */
import {
  DATA, $, $$, reduced, fine, fmt, h, icon, go, openModal, closeModal, onReady, setErr, announce,
  toast, submitLead, celOk, MSG, fileErr, ctx, gsap, ScrollTrigger, isImageFile
} from './core.js';
import { initComunas } from './combo.js';

const Q = DATA.q || {};
const state = { plan: null };
const pad = (n) => String(n).padStart(2, '0');

/* ========================================================
   Vitrina de plagas: la ficha viene en un <template> del build
   ======================================================== */
const specimens = $('#specimens');
specimens.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pest]'); if (!b || b.hasAttribute('data-wa')) return;
  const tpl = document.getElementById('sheet-' + b.getAttribute('data-pest'));
  if (tpl) openModal(tpl.content.cloneNode(true));
});
document.addEventListener('click', (e) => {
  const q = e.target.closest('[data-quote-pest]'); if (!q) return;
  closeModal(true);
  const chip = q.getAttribute('data-quote-pest');
  $$('input[name="plaga"]', wiz).forEach((o) => { o.checked = o.value === chip; });
  pre(fmt(Q.plagaElegida, { plaga: chip }));
  setTimeout(() => { go('cotizar'); focusStep(); }, 250);
});
if (fine && !reduced) {
  specimens.addEventListener('pointermove', (e) => {
    const c = e.target.closest('.spec:not(.spec--cta)'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const a = c.querySelector('.spec__art');
    if (a) a.style.transform = 'scale(1.08) rotateY(' + (x * 22) + 'deg) rotateX(' + (-y * 22) + 'deg)';
  });
  specimens.addEventListener('pointerout', (e) => {
    const c = e.target.closest('.spec'); if (c && !c.contains(e.relatedTarget)) { const a = c.querySelector('.spec__art'); if (a) a.style.transform = ''; }
  });
}

/* ========================================================
   Lupa de inspección
   ======================================================== */
(function lens() {
  const stage = $('#lensStage'), reveal = $('#lensReveal'), glass = $('#lensGlass');
  if (!stage) return;
  const F = DATA.hallazgos || [], L = DATA.lupa || {};
  const spots = $('#lensSpots');
  const pos = { x: 50, y: 50 }, target = { x: 50, y: 50 };
  let R = 0, active = -1, touched = false, tour = 0, raf = 0, tourIdx = 0;
  const radius = () => Math.max(56, Math.min(110, stage.clientWidth * .17));
  function apply() {
    reveal.style.setProperty('--x', pos.x + '%'); reveal.style.setProperty('--y', pos.y + '%'); reveal.style.setProperty('--r', R + 'px');
    glass.style.setProperty('--r', R + 'px');
    glass.style.left = pos.x + '%'; glass.style.top = pos.y + '%';
    const w = stage.clientWidth, hh = stage.clientHeight;
    let near = -1, best = 1e9;
    F.forEach((f, i) => {
      const dx = (f.x - pos.x) / 100 * w, dy = (f.y - pos.y) / 100 * hh, d = Math.sqrt(dx * dx + dy * dy);
      if (d < R * .85 && d < best) { best = d; near = i; }
    });
    if (near !== active) show(near);
  }
  function show(i) {
    active = i;
    $$('.lens__spot', spots).forEach((b) => b.setAttribute('aria-pressed', String(+b.getAttribute('data-f') === i)));
    if (i < 0) {
      $('#lensNum').textContent = '00'; $('#lensTitle').textContent = L.inicialTitulo; $('#lensDesc').textContent = L.inicialTexto;
      return;
    }
    const f = F[i];
    $('#lensNum').textContent = pad(i + 1); $('#lensTitle').textContent = f.t; $('#lensDesc').textContent = f.d;
    if (!reduced) gsap.fromTo('#lensCard', { y: 8, opacity: .5 }, { y: 0, opacity: 1, duration: .45, ease: 'expo.out' });
  }
  function loop() {
    const k = reduced ? 1 : .16;
    pos.x += (target.x - pos.x) * k; pos.y += (target.y - pos.y) * k;
    apply();
    if (Math.abs(target.x - pos.x) > .05 || Math.abs(target.y - pos.y) > .05) raf = requestAnimationFrame(loop); else raf = 0;
  }
  function moveTo(x, y) { target.x = Math.max(4, Math.min(96, x)); target.y = Math.max(5, Math.min(95, y)); if (!raf) raf = requestAnimationFrame(loop); }
  function fromEvent(e) { const r = stage.getBoundingClientRect(); moveTo((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); }
  const card = $('#lensCard'), pauseBtn = $('#lensPause');
  let inView = false, paused = false;
  function stopTour() { touched = true; clearInterval(tour); card.setAttribute('aria-live', 'polite'); if (pauseBtn) pauseBtn.hidden = true; }
  function tick() { if (touched || paused || !inView || document.hidden) return; tourIdx = (tourIdx + 1) % F.length; moveTo(F[tourIdx].x, F[tourIdx].y); }
  new IntersectionObserver((en) => { inView = en[0].isIntersecting; }, { threshold: .4 }).observe(stage);
  if (pauseBtn) pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.textContent = paused ? L.reanudar : L.pausar;
  });
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') stopTour(); });
  stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) fromEvent(e); });
  stage.addEventListener('pointerdown', (e) => { stopTour(); stage.setPointerCapture(e.pointerId); fromEvent(e); });
  spots.addEventListener('click', (e) => {
    const b = e.target.closest('.lens__spot'); if (!b) return;
    stopTour(); const f = F[+b.getAttribute('data-f')]; moveTo(f.x, f.y);
  });
  function grow(to) {
    if (!reduced) { const o = { r: R }; gsap.to(o, { r: to, duration: 1.1, ease: 'expo.out', onUpdate: () => { R = o.r; apply(); } }); }
    else { R = to; apply(); }
  }
  addEventListener('resize', () => { if (R) { R = radius(); apply(); } });
  onReady(() => {
    const f0 = F[0]; pos.x = target.x = f0.x + 10; pos.y = target.y = f0.y - 20;
    setTimeout(() => {
      grow(radius());
      moveTo(F[0].x, F[0].y);
      if (!reduced) tour = setInterval(tick, DATA.lupaMs || 3600);
      else if (pauseBtn) pauseBtn.hidden = true;
    }, 900);
  });
})();

/* ========================================================
   Método: la línea se dibuja con el scroll y enciende cada paso al llegar a su nodo
   ======================================================== */
(function flow() {
  const list = $('#stepsList'); if (!list) return;
  const steps = $$('.flow__step', list);
  let th = [];
  function measure() {
    const horiz = matchMedia('(min-width:1024px)').matches;
    const c = steps.map((s) => {
      const n = s.querySelector('.flow__node');
      return horiz ? s.offsetLeft + n.offsetLeft + n.offsetWidth / 2 : s.offsetTop + n.offsetTop + n.offsetHeight / 2;
    });
    const len = Math.max(1, c[c.length - 1] - c[0]);
    list.style.setProperty('--len', len + 'px');
    th = c.map((x) => (x - c[0]) / len);
  }
  function set(p) {
    list.style.setProperty('--p', p.toFixed(3));
    steps.forEach((s, i) => s.classList.toggle('is-on', p >= th[i] - .005));
  }
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener('resize', () => { measure(); set(parseFloat(list.style.getPropertyValue('--p')) || 0); });
  if (!reduced) {
    set(0);
    ScrollTrigger.create({ trigger: list, start: 'top 75%', end: 'bottom 55%', scrub: .6, onUpdate: (st) => set(st.progress) });
    gsap.from(steps, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: list, start: 'top 85%' } });
    $$('.flow__check').forEach((chk) => {
      chk.classList.add('is-hidden');
      ScrollTrigger.create({ trigger: chk, start: 'top 80%', once: true, onEnter: () => { chk.classList.add('is-drawn'); requestAnimationFrame(() => chk.classList.remove('is-hidden')); } });
    });
  } else set(1);
})();

/* ========================================================
   Rueda de estaciones: el anillo viene del build; aquí se marca "hoy"
   ======================================================== */
(function wheel() {
  const dial = $('#wheelDial'); if (!dial) return;
  const S = DATA.estaciones || [];
  const month = new Date().getMonth() + 1;
  let now = S.findIndex((s) => s.m.indexOf(month) > -1); if (now < 0) now = 0;
  /* septiembre arriba: la primavera parte ahí */
  const ma = -Math.PI / 2 + (((month - 9 + 12) % 12) + .5) / 12 * Math.PI * 2;
  const hand = $('#wheelHand', dial), dot = $('#wheelDot', dial);
  hand.setAttribute('x1', 85 + 30 * Math.cos(ma)); hand.setAttribute('y1', 85 + 30 * Math.sin(ma));
  hand.setAttribute('x2', 85 + 92 * Math.cos(ma)); hand.setAttribute('y2', 85 + 92 * Math.sin(ma));
  dot.setAttribute('cx', 85 + 92 * Math.cos(ma)); dot.setAttribute('cy', 85 + 92 * Math.sin(ma));
  $('#wheelNow', dial).textContent = S[now].n.toUpperCase();
  const tag = $('#wp' + now + ' .now-tag'); if (tag) tag.hidden = false;
  const tabs = $('#wheelTabs');
  function sel(i, focus) {
    $$('.seg-arc, .seg-lbl', dial).forEach((el) => el.classList.toggle('is-on', +el.getAttribute('data-s') === i));
    $$('.wheel__tab', tabs).forEach((b) => { const on = +b.getAttribute('data-s') === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    $$('.wheel__panel').forEach((p, k) => { p.hidden = k !== i; });
    if (!reduced) gsap.fromTo('#wp' + i, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45, ease: 'expo.out' });
  }
  dial.addEventListener('click', (e) => { const a = e.target.closest('[data-s]'); if (a) sel(+a.getAttribute('data-s')); });
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) sel(+b.getAttribute('data-s')); });
  tabs.addEventListener('keydown', (e) => {
    const cur = +document.activeElement.getAttribute('data-s'), n = S.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); sel((cur + 1) % n, true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); sel((cur + n - 1) % n, true); }
    if (e.key === 'Home') { e.preventDefault(); sel(0, true); }
    if (e.key === 'End') { e.preventDefault(); sel(n - 1, true); }
  });
  sel(now);
  if (!reduced) gsap.from($$('.seg-arc', dial), { scale: .6, opacity: 0, transformOrigin: '85px 85px', duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: dial, start: 'top 85%' } });
})();

/* ========================================================
   Planes
   ======================================================== */
function pre(t) { const w = $('#wPlan'); w.hidden = false; w.textContent = t; }
/* Plan con lugar fijo (Plan Parcela): se marca ese lugar y las demás opciones del paso 1 se desactivan.
   Sin lugar (otro plan, o al restablecer el cotizador) todas vuelven a estar disponibles. */
function lockLugar(lugar) {
  const opts = $$('input[name="lugar"]', wiz);
  const fixed = lugar && opts.some((o) => o.value === lugar) ? lugar : '';
  opts.forEach((o) => {
    o.disabled = !!fixed && o.value !== fixed;
    if (fixed) o.checked = o.value === fixed;
  });
  const note = $('#lugarFijo');
  note.hidden = !fixed;
  note.textContent = fixed ? fmt(Q.lugarFijo, { plan: state.plan, lugar: fixed }) : '';
  if (fixed) { $('#officeNotice').hidden = true; $('#e1').hidden = true; }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-plan]'); if (!b) return;
  state.plan = b.getAttribute('data-plan');
  $$('.plan').forEach((p) => p.classList.toggle('is-picked', p.contains(b)));
  pre(fmt(Q.planElegido, { plan: state.plan }));
  lockLugar(b.getAttribute('data-lugar'));
  go('cotizar');
  setTimeout(focusStep, 900);
});

/* ========================================================
   Cotizador
   ======================================================== */
const wiz = $('#wiz');
const TOTAL = 4;
let step = 1, locked = false;
function focusStep() { const l = $('fieldset[data-step="' + step + '"] legend', wiz); if (l) l.focus({ preventScroll: true }); }
function showStep(n, focus) {
  n = Math.max(1, Math.min(TOTAL, n));
  const prev = step; step = n;
  $$('fieldset[data-step]', wiz).forEach((f) => { f.hidden = +f.getAttribute('data-step') !== n; });
  $('#wStep').textContent = fmt(Q.paso, { n, total: TOTAL });
  $('#wBar').style.width = (n * 100 / TOTAL) + '%';
  $('#wBack').hidden = n === 1; $('#wNext').hidden = n === TOTAL; $('#wSubmit').hidden = n !== TOTAL; $('#wLegal').hidden = n !== TOTAL;
  $('#wSubmit').type = n === TOTAL ? 'submit' : 'button';
  const fs = $('fieldset[data-step="' + n + '"]', wiz);
  if (focus !== false) {
    locked = true; setTimeout(() => { locked = false; }, 450);
    if (!reduced) gsap.fromTo(fs, { x: n > prev ? 40 : -40, opacity: 0 }, { x: 0, opacity: 1, duration: .55, ease: 'expo.out' });
    focusStep();
  }
  ScrollTrigger.refresh();
}
wiz.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'lugar') { $('#officeNotice').hidden = !t.hasAttribute('data-empresas'); $('#e1').hidden = true; }
  if (t.name === 'plaga') {
    $('#e3').hidden = true;
    const ns = DATA.noSeguro;
    if (t.checked) $$('input[name="plaga"]', wiz).forEach((o) => { if (o !== t && (t.value === ns || o.value === ns)) o.checked = false; });
  }
  if (t.id === 'wComuna') checkComuna();
});
/* buscador de comuna: al volver a escribir sobre una comuna elegida, se ocultan los avisos de la anterior */
initComunas(document);
wiz.addEventListener('input', (e) => {
  if (e.target.id === 'wComunaOtra') { setErr(e.target, $('#eOtra'), ''); ctx.comuna = e.target.value.trim(); return; }
  if (e.target.id !== 'wComuna') return;
  $('#comunaOk').hidden = true; $('#outWrap').hidden = true; $('#e2').hidden = true;
});
const isOtra = () => { const o = $('#wComuna').selectedOptions[0]; return !!o && o.hasAttribute('data-out'); };
/* strict: al pulsar Continuar se exige escribir la comuna; al elegir "Otra comuna" solo se abre el campo */
function checkComuna(strict) {
  const sel = $('#wComuna'), v = sel.value;
  $('#comunaOk').hidden = true;
  if (!v) { $('#outWrap').hidden = true; return setErr(sel, $('#e2'), Q.comunaError); }
  setErr(sel, $('#e2'), '');
  if (isOtra()) {
    const wrap = $('#outWrap'), otra = $('#wComunaOtra'), opening = wrap.hidden;
    wrap.hidden = false;
    if (opening && !strict) setTimeout(() => otra.focus(), 50);
    ctx.comuna = otra.value.trim();
    return strict ? setErr(otra, $('#eOtra'), otra.value.trim() ? '' : Q.comunaOtraError) : false;
  }
  $('#outWrap').hidden = true;
  ctx.comuna = v;
  $('#comunaOk').hidden = false;
  $('#comunaOk').textContent = fmt(Q.comunaOk, { comuna: v });
  return true;
}
document.addEventListener('dmt:comuna', (e) => {
  const sel = $('#wComuna');
  if ($$('option', sel).some((o) => o.value === e.detail)) sel.value = e.detail;
  const cbc = $('#cbComuna'); if (cbc && $$('option', cbc).some((o) => o.value === e.detail)) cbc.value = e.detail;
  checkComuna();
  setTimeout(focusStep, 900);
});
function valid(n) {
  if (n === 1) { const ok = !!$('input[name="lugar"]:checked', wiz); $('#e1').hidden = ok; return ok; }
  if (n === 2) return checkComuna(true);
  if (n === 3) { const ok3 = $$('input[name="plaga"]:checked', wiz).length > 0; $('#e3').hidden = ok3; return ok3; }
  return true;
}
function next() {
  if (locked || step >= TOTAL) return;
  if (valid(step)) showStep(step + 1);
  else { const err = $('fieldset[data-step="' + step + '"] .err:not([hidden])', wiz); if (err) announce(err.textContent); }
}
$('#wNext').addEventListener('click', next);
$('#wBack').addEventListener('click', () => { if (!locked) showStep(step - 1); });
const MAX = (DATA.fotoMaxMB || 10) * 1024 * 1024;
/* Tras un envío exitoso: el cotizador vuelve vacío al paso 1 para poder pedir otra cotización.
   El buscador de comuna se actualiza solo con el evento "reset" del formulario (combo.js). */
function resetWizard() {
  wiz.reset();
  state.plan = null;
  lockLugar('');
  $$('.plan.is-picked').forEach((p) => p.classList.toggle('is-picked', false));
  ['#wPlan', '#officeNotice', '#comunaOk', '#outWrap', '#wizFail', '#e1', '#e2', '#eOtra', '#e3', '#eNombre', '#eCel', '#eFoto'].forEach((s) => { const el = $(s); if (el) el.hidden = true; });
  $$('[aria-invalid]', wiz).forEach((el) => el.setAttribute('aria-invalid', 'false'));
  showStep(1, false);
}
wiz.addEventListener('submit', (e) => {
  e.preventDefault();
  if (step < TOTAL) { next(); return; }
  if (locked) return;
  const n = $('#wNombre'), c = $('#wCel'), f = $('#wFoto'), file = f.files[0];
  let ok = setErr(n, $('#eNombre'), n.value.trim() ? '' : Q.nombreError);
  ok = setErr(c, $('#eCel'), celOk(c.value) ? '' : MSG.celular) && ok;
  const fileMsg = !file ? '' : !isImageFile(file) ? Q.fotoTipoError : file.size > MAX ? fileErr(DATA.fotoMaxMB) : '';
  ok = setErr(f, $('#eFoto'), fileMsg) && ok;
  if (!ok) { $('[aria-invalid="true"]', wiz).focus(); announce(MSG.revisaCampos); return; }
  const nombre = n.value.trim();
  submitLead({
    kind: 'cotizacion-hogar', form: wiz, btn: $('#wSubmit'), fail: $('#wizFail'), file, image: true,
    subject: fmt(Q.asunto, { nombre }),
    title: fmt(Q.casiListo, { nombre }),
    promise: Q.promesa,
    intro: Q.intro,
    fields: {
      [Q.campos.lugar]: ($('input[name="lugar"]:checked', wiz) || {}).value,
      [Q.campos.comuna]: isOtra() ? fmt(Q.comunaOtraValor, { comuna: $('#wComunaOtra').value.trim() }) : $('#wComuna').value,
      [Q.campos.plaga]: $$('input[name="plaga"]:checked', wiz).map((o) => o.value).join(', '),
      [Q.campos.plan]: state.plan || '',
      [Q.campos.nombre]: nombre,
      [Q.campos.celular]: '+56 ' + c.value.trim(),
      [Q.campos.mensaje]: $('#wMsg').value.trim()
    },
    onSent: () => {
      const frag = document.createDocumentFragment();
      frag.append(
        h('span', { class: 'modal__ic' }, [icon('i-check')]),
        h('h2', { class: 'h3x', id: 'modalTitle', text: fmt(Q.listoTitulo, { nombre }) }),
        h('p', { class: 'lead', text: Q.listoTexto }),
        h('p', { text: Q.listoConsejo })
      );
      openModal(frag);
      resetWizard();
    }
  });
});
showStep(1, false);

/* llamada de vuelta (solo existe con endpoint configurado) */
const cb = $('form#cbForm');
if (cb) cb.addEventListener('submit', (e) => {
  e.preventDefault();
  const U = DATA.u || {};
  const c = $('#cbCel'), s = $('#cbComuna');
  let ok = setErr(c, $('#cbCelErr'), celOk(c.value) ? '' : MSG.celular);
  ok = setErr(s, $('#cbComunaErr'), s.value ? '' : U.comunaError) && ok;
  if (!ok) { $('[aria-invalid="true"]', cb).focus(); announce(MSG.revisaCampos); return; }
  submitLead({
    kind: 'llamada', form: cb, btn: $('button[type="submit"]', cb), fail: $('#cbFail'),
    subject: U.asunto, title: U.titulo, promise: U.promesa,
    intro: U.intro, fields: { [Q.campos.celular]: '+56 ' + c.value.trim(), [Q.campos.comuna]: s.value },
    onSent: () => { toast(U.listo); cb.reset(); }
  });
});

