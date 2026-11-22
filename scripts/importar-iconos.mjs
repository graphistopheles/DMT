/* Importa íconos SVG de Font Awesome (u otra librería) al sprite del sitio.
   Uso:
     node scripts/importar-iconos.mjs          → reemplaza en src/components/Sprite.astro
     node scripts/importar-iconos.mjs --dry    → solo muestra qué haría
   Los SVG van en src/assets/icons/fa/ con su nombre original (ej. shield-check.svg).
   Cada ícono conserva su identificador actual (i-shield, i-doc…), así que no hay que tocar
   páginas ni YAML. La primera vez se guarda una copia del sprite original en
   src/components/Sprite.original.astro, para poder volver atrás. */
import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, basename } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(ROOT, 'src/assets/icons/fa');
const SPRITE = join(ROOT, 'src/components/Sprite.astro');
const BACKUP = join(ROOT, 'src/components/Sprite.original.astro');
const DRY = process.argv.includes('--dry');

/* id del sitio → nombres de Font Awesome aceptados, en orden de preferencia */
const MAP = {
  'i-arrow': ['arrow-right'],
  'i-down': ['arrow-down-to-line'],
  'i-close': ['xmark'],
  'i-menu': ['grip-lines', 'bars'],
  'i-phone': ['phone'],
  'i-wa': ['whatsapp'],
  'i-check': ['check'],
  'i-shield': ['shield-check'],
  'i-flask': ['flask'],
  'i-badge': ['id-badge'],
  'i-umbrella': ['umbrella'],
  'i-doc': ['file-certificate', 'file-lines'],
  'i-paw': ['paw'],
  'i-clock': ['clock'],
  'i-leaf': ['leaf'],
  'i-eye': ['eye'],
  'i-building': ['building'],
  'i-moon': ['moon'],
  'i-food': ['utensils'],
  'i-warehouse': ['warehouse'],
  'i-wheat': ['wheat'],
  'i-store': ['store'],
  'i-medical': ['house-medical'],
  'i-house': ['house'],
  'i-apartment': ['apartment'],
  'i-parcel': ['house-tree', 'farm'],
  'i-star': ['star'],
  'i-pin': ['location-dot'],
  'i-qr': ['qrcode'],
  'i-bell': ['bell'],
  'i-chart': ['chart-simple'],
  /* extras opcionales (se agregan como íconos nuevos si están en la carpeta) */
  'i-spring': ['flower-tulip'],
  'i-summer': ['sun-bright'],
  'i-autumn': ['leaf-maple'],
  'i-winter': ['snowflake'],
  'i-spray': ['spray-can-sparkles'],
  'i-house-crack': ['house-crack'],
  'i-technician': ['user-helmet-safety'],
  'i-calendar': ['calendar-check'],
  'i-pdf': ['file-pdf'],
  'i-web': ['spider-web']
};

if (!existsSync(DIR)) { console.error(`No existe la carpeta ${DIR}`); process.exit(1); }
/* acepta "shield-check.svg", "shield-check-light.svg", "light-shield-check.svg", etc. */
const files = readdirSync(DIR).filter((f) => f.toLowerCase().endsWith('.svg'));
const norm = (f) => basename(f, '.svg').toLowerCase().replace(/^(classic-)?(light|regular|solid|thin|brands)[-_]/, '').replace(/[-_](light|regular|solid|thin|brands)$/, '');
const byName = new Map(files.map((f) => [norm(f), f]));

let license = '';
function toSymbol(id, file) {
  const raw = readFileSync(join(DIR, file), 'utf8');
  const lic = raw.match(/<!--!?([\s\S]*?)-->/);
  if (lic && !license) license = lic[1].trim();
  const vb = (raw.match(/viewBox="([^"]+)"/) || [])[1];
  const inner = (raw.match(/<svg[^>]*>([\s\S]*)<\/svg>/) || [])[1];
  if (!vb || !inner) throw new Error(`${file}: no parece un SVG válido`);
  const body = inner
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|foreignObject)[\s\S]*?<\/\1>/gi, '') // nunca código dentro del sprite
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\s(class|style)="[^"]*"/g, '')
    .replace(/<path(?![^>]*\sfill=)/g, '<path fill="currentColor"')
    .replace(/\s+/g, ' ')
    .trim();
  return `<symbol id="${id}" viewBox="${vb}">${body}</symbol>`;
}

let sprite = readFileSync(SPRITE, 'utf8');
const done = [], added = [], missing = [];
for (const [id, names] of Object.entries(MAP)) {
  const name = names.find((n) => byName.has(n));
  const core = !id.match(/^i-(spring|summer|autumn|winter|spray|house-crack|technician|calendar|pdf|web)$/);
  if (!name) { if (core) missing.push(`${id} (${names.join(' o ')})`); continue; }
  const sym = toSymbol(id, byName.get(name));
  const re = new RegExp(`<symbol id="${id}"[\\s\\S]*?<\\/symbol>`);
  if (re.test(sprite)) { sprite = sprite.replace(re, sym); done.push(`${id} ← ${name}`); }
  else { sprite = sprite.replace(/(\s*<\/defs>\s*<\/svg>\s*)$/, `\n    ${sym}$1`); added.push(`${id} ← ${name}`); }
}
const used = new Set(Object.values(MAP).flat());
const unknown = [...byName.keys()].filter((n) => !used.has(n));

if (license && !sprite.includes('Font Awesome')) {
  sprite = sprite.replace(/^---\n/, `---\n// Íconos: ${license.replace(/\n/g, ' ')}\n`);
}

console.log(`Reemplazados (${done.length}):\n  ${done.join('\n  ') || '—'}`);
if (added.length) console.log(`Nuevos (${added.length}):\n  ${added.join('\n  ')}`);
if (missing.length) console.log(`Faltan en la carpeta (se mantiene el ícono actual):\n  ${missing.join('\n  ')}`);
if (unknown.length) console.log(`Archivos no usados: ${unknown.join(', ')}`);
if (DRY) { console.log('\n(--dry: no se modificó nada)'); process.exit(0); }
if (!existsSync(BACKUP)) copyFileSync(SPRITE, BACKUP);
writeFileSync(SPRITE, sprite);
console.log('\nSprite actualizado. Copia del original en src/components/Sprite.original.astro');
