/* Formato de texto seguro para los contenidos editables.
   Todo se escapa primero; luego se aplican solo estas marcas:
     {dato}          → dato de negocio (negocio.yaml) o variable local
     **texto**       → <strong>
     [texto](url)    → enlace (solo URLs seguras; #whatsapp y #llamar son atajos) */
import { D, SAFE_URL, negocio } from './content';

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

type Vars = Record<string, string | number>;

/* Variables que se completan en el navegador (no son datos de negocio). */
const RUNTIME = new Set(['comuna', 'plaga', 'tipo', 'n', 'total', 'i', 'nombre', 'empresa', 'correo', 'plan', 'mb', 'archivo', 'promesa']);
const warned = new Set<string>();

/** Tramo opcional ((… {dato} …)): se muestra solo si todos los datos de negocio que contiene tienen valor.
    Ej.: "RUT {rut}(( · {direccion}))" → si direccion está vacía, queda "RUT 12.345.678-9". */
function optional(s: string): string {
  return s.replace(/\(\(([\s\S]*?)\)\)/g, (_m, seg: string) =>
    [...seg.matchAll(/\{(\w+)\}/g)].every(([, k]) => !(k in D) || String(D[k]).trim()) ? seg : '');
}

/** Reemplaza {dato} por su valor, conservando las marcas de formato. */
function fillRaw(t: unknown, vars: Vars = {}): string {
  return optional(String(t ?? '')).replace(/\{(\w+)\}/g, (m, k: string) => {
    if (k in vars) return String(vars[k]);
    if (k in D) return D[k];
    if (!RUNTIME.has(k) && !warned.has(k)) { warned.add(k); console.warn(`[contenido] {${k}} no existe en negocio.yaml: revisa si está bien escrito.`); }
    return m;
  });
}

/** Texto plano: reemplaza {dato} y quita las marcas **negrita** y [enlace](url), dejando solo el texto.
    Astro lo escapa al imprimirlo. Se usa en titulares, etiquetas, botones y atributos. */
export function fill(t: unknown, vars: Vars = {}): string {
  return fillRaw(t, vars).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1');
}

export const telHref = (): string => 'tel:' + D.telefono.replace(/[^\d+]/g, '');
export const mailHref = (): string => 'mailto:' + D.correo;
export function waHref(kind: 'hogar' | 'plaga' | 'foto' | 'empresas' = 'hogar', arg = ''): string {
  const msg = negocio.whatsapp[kind]
    .replace('{comuna}', '')
    .replace('{plaga}', arg || negocio.whatsapp.plagaPorDefecto)
    .replace('{tipo}', arg || negocio.whatsapp.tipoPorDefecto);
  return 'https://wa.me/' + D.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
}

/** Texto con formato → HTML seguro, para usar con set:html. */
export function rich(t: unknown, vars: Vars = {}): string {
  let h = esc(fillRaw(t, vars));
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, rawUrl: string) => {
    const u = rawUrl.replace(/&amp;/g, '&');
    if (u === '#whatsapp') return `<a href="${esc(waHref('hogar'))}" data-wa="hogar" target="_blank" rel="noopener noreferrer">${label}</a>`;
    if (u === '#llamar') return `<a href="${esc(telHref())}" data-call>${label}</a>`;
    if (!SAFE_URL.test(u)) return label;
    if (u.startsWith('/') && isExternal(u)) return `<a href="${esc(u)}" target="_blank" rel="noopener">${label}</a>`;
    if (u.startsWith('/')) return `<a href="${esc(u)}" data-nav>${label}</a>`;
    if (u.startsWith('https://')) return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    return `<a href="${esc(u)}">${label}</a>`;
  });
  return h;
}

/** Enlace configurable de negocio.yaml. Devuelve '' si no hay URL (el enlace se oculta). */
export function link(key: keyof typeof negocio.enlaces, page?: string): string {
  const u = negocio.enlaces[key];
  if (u) return u;
  if (key === 'reporte') return page === 'empresas' ? '#portal' : '/empresas/#portal';
  return '';
}
export const isExternal = (u: string): boolean => /^https:\/\//.test(u) || /\.pdf($|#)/i.test(u);
