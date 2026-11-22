/* DEMETER · selector de comuna con buscador (combobox accesible, patrón ARIA 1.2 "list autocomplete").
   Mejora progresiva: el <select data-comunas> sigue siendo la fuente del valor (formulario, validación, eventos
   "change"); este componente lo oculta y escribe en él. Sin innerHTML (la CSP exige Trusted Types). */
import { $$, h, icon } from './core.js';

/* "Ñuñoa" → "nunoa": sin tildes ni mayúsculas, para buscar escribiendo como sea */
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
let uid = 0;

function enhance(sel) {
  if (sel.dataset.combo) return;
  sel.dataset.combo = '1';
  const id = sel.id || 'comuna' + (++uid);
  const T = {
    placeholder: sel.dataset.placeholder || (sel.options[0] && sel.options[0].text) || '',
    empty: sel.dataset.vacio || '',
    count: sel.dataset.cuenta || '{n}',
    show: sel.dataset.mostrar || '',
    clear: sel.dataset.borrar || ''
  };

  /* modelo: grupos y opciones del <select> */
  const items = [];
  const groups = [...sel.querySelectorAll('optgroup')].map((g, gi) => ({ label: g.label, id: `${id}-g${gi}` }));
  [...sel.querySelectorAll('optgroup')].forEach((g, gi) => {
    [...g.querySelectorAll('option')].forEach((o) => {
      items.push({ value: o.value, text: o.text, key: norm(o.text), group: gi, out: o.hasAttribute('data-out'), today: o.hasAttribute('data-today') });
    });
  });

  /* marcado */
  const input = h('input', {
    class: 'inp combo__inp', id: id + '-q', type: 'text', role: 'combobox', autocomplete: 'off', autocapitalize: 'off',
    spellcheck: 'false', enterkeyhint: 'done', placeholder: T.placeholder,
    'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': id + '-lb',
    'aria-describedby': sel.getAttribute('aria-describedby') || null
  });
  const clearBtn = h('button', { type: 'button', class: 'combo__clear', 'aria-label': T.clear, tabindex: '-1', hidden: true }, [icon('i-close')]);
  const toggle = h('button', { type: 'button', class: 'combo__tog', 'aria-label': T.show, tabindex: '-1' }, [h('span', { class: 'combo__chev', 'aria-hidden': 'true' })]);
  /* data-lenis-prevent: el scroll suave de la página no debe tragarse la rueda dentro de la lista */
  const list = h('div', { class: 'combo__list', id: id + '-lb', role: 'listbox', 'aria-label': T.placeholder, hidden: true, 'data-lenis-prevent': true });
  const status = h('p', { class: 'sr', role: 'status', 'aria-live': 'polite' });
  const box = h('div', { class: 'combo' }, [input, clearBtn, toggle, status]);
  sel.parentNode.insertBefore(box, sel);
  box.appendChild(sel);
  /* la lista vive en <body> (posición fija bajo el campo): así ningún contenedor animado con transform la tapa
     ni la recorta */
  document.body.appendChild(list);
  const inside = (n) => box.contains(n) || list.contains(n);
  sel.classList.add('combo__native');
  sel.tabIndex = -1;
  sel.setAttribute('aria-hidden', 'true');
  /* la etiqueta y los focos que apuntaban al <select> ahora van al buscador */
  const label = document.querySelector(`label[for="${sel.id}"]`);
  if (label) label.htmlFor = input.id;
  sel.addEventListener('focus', () => input.focus());

  /* filas de la lista: se crean una vez y se muestran u ocultan */
  const heads = groups.map((g) => h('div', { class: 'combo__grp', id: g.id, role: 'presentation', text: g.label }));
  const rows = items.map((it, i) => {
    const r = h('div', { class: 'combo__opt' + (it.out ? ' combo__opt--out' : ''), id: `${id}-o${i}`, role: 'option', 'aria-selected': 'false', 'data-i': i });
    if (it.today) r.appendChild(h('span', { class: 'combo__tag', text: groups[it.group].label }));
    return r;
  });
  const emptyRow = h('div', { class: 'combo__empty', role: 'presentation', text: T.empty, hidden: true });
  groups.forEach((g, gi) => {
    const wrap = h('div', { role: 'group', 'aria-labelledby': g.id, class: 'combo__g' }, [heads[gi]]);
    items.forEach((it, i) => { if (it.group === gi) wrap.appendChild(rows[i]); });
    list.appendChild(wrap);
  });
  list.appendChild(emptyRow);

  let visible = []; // índices visibles, en orden
  let active = -1;  // posición dentro de visible
  let open = false;

  /* nombre con la coincidencia resaltada, sin innerHTML */
  function paint(row, it, q) {
    const tag = row.querySelector('.combo__tag');
    while (row.firstChild && row.firstChild !== tag) row.removeChild(row.firstChild);
    const name = h('span', { class: 'combo__name' });
    const at = q ? it.key.indexOf(q) : -1;
    if (at < 0) name.textContent = it.text;
    else {
      name.appendChild(document.createTextNode(it.text.slice(0, at)));
      name.appendChild(h('mark', { text: it.text.slice(at, at + q.length) }));
      name.appendChild(document.createTextNode(it.text.slice(at + q.length)));
    }
    row.insertBefore(name, tag);
  }

  /* orden: empieza por lo escrito, luego una palabra que empieza así, luego lo contiene en cualquier parte */
  function filter(raw) {
    const q = norm(raw);
    const scored = [];
    items.forEach((it, i) => {
      if (it.out) return;
      if (!q) { scored.push([0, i]); return; }
      const at = it.key.indexOf(q);
      if (at < 0) return;
      const rank = at === 0 ? 0 : /[\s(-]/.test(it.key[at - 1]) ? 1 : 2;
      scored.push([rank, i]);
    });
    if (q) scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    visible = scored.map((s) => s[1]);
    const outIdx = items.findIndex((it) => it.out);
    if (outIdx >= 0) visible.push(outIdx); // "mi comuna está fuera" siempre al final
    rows.forEach((r) => { r.hidden = true; });
    if (q) {
      /* con búsqueda, los resultados van en orden de relevancia y sin cabeceras de grupo */
      list.classList.add('is-search');
      visible.forEach((i) => { if (!items[i].out) { rows[i].hidden = false; paint(rows[i], items[i], q); list.appendChild(rows[i]); } });
      list.appendChild(emptyRow);
      visible.forEach((i) => { if (items[i].out) { rows[i].hidden = false; paint(rows[i], items[i], ''); list.appendChild(rows[i]); } });
    } else {
      list.classList.remove('is-search');
      const wraps = [...list.querySelectorAll('.combo__g')];
      items.forEach((it, i) => { wraps[it.group].appendChild(rows[i]); rows[i].hidden = false; paint(rows[i], it, ''); });
    }
    [...list.querySelectorAll('.combo__g')].forEach((w) => { w.hidden = !!q; });
    const hits = visible.filter((i) => !items[i].out).length;
    emptyRow.hidden = hits > 0 || !q;
    status.textContent = q ? (hits ? T.count.replace('{n}', hits) : T.empty) : '';
    setActive(q && hits ? 0 : visible.indexOf(items.findIndex((it) => it.value === sel.value && it.value !== '')));
  }

  function setActive(pos) {
    if (active >= 0 && visible[active] != null) rows[visible[active]].classList.remove('is-active');
    active = pos;
    if (pos >= 0 && visible[pos] != null) {
      const r = rows[visible[pos]];
      r.classList.add('is-active');
      input.setAttribute('aria-activedescendant', r.id);
      const lt = list.scrollTop, lh = list.clientHeight, rt = r.offsetTop, rh = r.offsetHeight;
      if (rt < lt + 34) list.scrollTop = Math.max(0, rt - 34); else if (rt + rh > lt + lh) list.scrollTop = rt + rh - lh;
    } else input.removeAttribute('aria-activedescendant');
  }

  /* posición y alto de la lista: pegada bajo el campo, con el alto que cabe en la pantalla visible
     (en móvil, sobre el teclado). Se recalcula en cada cuadro mientras está abierta (scroll, teclado, animaciones). */
  let raf = 0;
  function fit() {
    const r = input.getBoundingClientRect();
    const vv = window.visualViewport;
    const vh = vv ? vv.height + vv.offsetTop : window.innerHeight;
    const below = vh - r.bottom - 12;
    list.style.left = r.left + 'px';
    list.style.top = r.bottom + 'px';
    list.style.width = r.width + 'px';
    list.style.maxHeight = Math.max(150, Math.min(340, below)) + 'px';
    /* si el campo sale de la pantalla (scroll largo), la lista se cierra */
    if (r.bottom < 0 || r.top > vh) hide();
  }
  function loop() { if (!open) return; fit(); raf = requestAnimationFrame(loop); }

  function show() {
    if (open) return;
    open = true; list.hidden = false; box.classList.add('is-open');
    input.setAttribute('aria-expanded', 'true');
    cancelAnimationFrame(raf); loop();
    /* en pantallas táctiles, sube el campo para que la lista quepa sobre el teclado */
    if (matchMedia('(pointer: coarse)').matches) setTimeout(() => { if (open) input.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 250);
  }
  function hide() {
    if (!open) return;
    open = false; list.hidden = true; box.classList.remove('is-open'); cancelAnimationFrame(raf);
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  }

  function choose(i) {
    const it = items[i];
    input.value = it.text;
    sel.value = it.value;
    rows.forEach((r, k) => r.setAttribute('aria-selected', String(k === i)));
    clearBtn.hidden = false;
    hide();
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* lo que está en el <select> se refleja en el campo (al cargar, al restablecer el formulario o si otro
     script lo cambia, como el selector de cobertura) */
  function sync() {
    const i = items.findIndex((it) => it.value !== '' && it.value === sel.value);
    input.value = i >= 0 ? items[i].text : '';
    rows.forEach((r, k) => r.setAttribute('aria-selected', String(k === i)));
    clearBtn.hidden = i < 0;
    input.setAttribute('aria-invalid', sel.getAttribute('aria-invalid') || 'false');
  }
  /* los mensajes de error se marcan en el <select>: se copian al campo visible */
  new MutationObserver(sync).observe(sel, { attributes: true, attributeFilter: ['aria-invalid'] });
  sel.addEventListener('change', () => { if (document.activeElement !== input) sync(); });
  document.addEventListener('dmt:comuna', () => setTimeout(sync, 0));
  if (sel.form) sel.form.addEventListener('reset', () => setTimeout(sync, 0));

  /* eventos */
  input.addEventListener('input', () => {
    if (sel.value) {
      /* escribir encima de una comuna ya elegida la descarta */
      sel.value = '';
      rows.forEach((r) => r.setAttribute('aria-selected', 'false'));
      sel.dispatchEvent(new Event('input', { bubbles: true }));
    }
    clearBtn.hidden = !input.value;
    show(); filter(input.value);
  });
  input.addEventListener('focus', () => { if (!sel.value) input.select(); });
  input.addEventListener('click', () => { if (!open) { show(); filter(sel.value ? '' : input.value); } });
  input.addEventListener('keydown', (e) => {
    const n = visible.length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) { show(); filter(sel.value ? '' : input.value); if (e.altKey) return; }
        setActive(n ? (active + 1) % n : -1); break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) { show(); filter(sel.value ? '' : input.value); }
        setActive(n ? (active - 1 + n) % n : -1); break;
      case 'Enter':
        if (open && active >= 0) { e.preventDefault(); choose(visible[active]); }
        else if (open) e.preventDefault();
        break;
      case 'Escape':
        if (open) { e.preventDefault(); hide(); }
        else if (input.value && !sel.value) { e.preventDefault(); input.value = ''; clearBtn.hidden = true; }
        break;
      case 'Tab':
        if (open && active >= 0 && input.value && !sel.value) choose(visible[active]);
        hide(); break;
      case 'PageDown': if (open && n) { e.preventDefault(); setActive(Math.min(n - 1, active + 8)); } break;
      case 'PageUp': if (open && n) { e.preventDefault(); setActive(Math.max(0, active - 8)); } break;
    }
  });
  input.addEventListener('blur', () => {
    setTimeout(() => {
      if (inside(document.activeElement)) return;
      hide();
      /* si escribió el nombre exacto, se da por elegido */
      if (!sel.value && input.value) {
        const i = items.findIndex((it) => it.key === norm(input.value));
        if (i >= 0) choose(i);
      }
    }, 120);
  });
  /* mousedown sin quitar el foco del campo; el clic (o toque) elige */
  list.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const r = e.target.closest('.combo__opt');
    if (r) { choose(+r.dataset.i); input.focus(); }
  });
  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.target.closest('.combo__opt'); if (!r) return;
    const pos = visible.indexOf(+r.dataset.i); if (pos !== active) setActive(pos);
  });
  toggle.addEventListener('mousedown', (e) => e.preventDefault());
  toggle.addEventListener('click', () => {
    if (open) hide(); else { input.focus(); show(); filter(sel.value ? '' : input.value); }
  });
  clearBtn.addEventListener('mousedown', (e) => e.preventDefault());
  clearBtn.addEventListener('click', () => {
    input.value = ''; clearBtn.hidden = true;
    if (sel.value) { sel.value = ''; rows.forEach((r) => r.setAttribute('aria-selected', 'false')); sel.dispatchEvent(new Event('input', { bubbles: true })); }
    input.focus(); show(); filter('');
  });
  document.addEventListener('pointerdown', (e) => { if (open && !inside(e.target)) hide(); });

  filter('');
  sync();
}

export function initComunas(root = document) {
  $$('select[data-comunas]', root).forEach(enhance);
}
