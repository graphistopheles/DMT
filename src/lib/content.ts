/* Carga y valida los contenidos editables de src/content/*.yaml.
   Si un archivo tiene un error (campo faltante, tipo equivocado, enlace inseguro),
   el build se detiene con un mensaje que indica el archivo y el campo. */
import { z } from 'astro/zod';
import negocioRaw from '../content/negocio.yaml';
import appsRaw from '../content/apps.yaml';
import sitioRaw from '../content/sitio.yaml';
import inicioRaw from '../content/inicio.yaml';
import hogarRaw from '../content/hogar.yaml';
import empresasRaw from '../content/empresas.yaml';
import privacidadRaw from '../content/privacidad.yaml';

const str = z.coerce.string();
const txt = z.string();
const icon = z.string().regex(/^(i-[a-z-]+|iso)$/, 'Ícono inválido: usa un nombre como i-shield');

/* Solo enlaces seguros: rutas del sitio, anclas, https, mailto y tel. Nunca javascript: ni data: */
export const SAFE_URL = /^(\/(?![/\\])[^\s\\]*|#[\w-]*|https:\/\/[^\s\\]+|mailto:[^\s\\<>"]+|tel:[+\d\s-]+)$/;
const url = z.string().refine((v) => v === '' || SAFE_URL.test(v), 'Enlace no permitido: usa /ruta/, https://, mailto: o tel:');
/* Imagen opcional de src/assets/img (ver src/lib/img.ts). */
const imagen = z.string().regex(/^[a-z0-9/_-]+\.(jpg|png|webp)$/, 'Ruta de imagen inválida: usa carpeta/archivo.jpg').optional();

const negocioSchema = z.object({
  datos: z.record(z.string(), str),
  enlaces: z.object({
    portal: url, google: url, privacidad: url, terminos: url, trabaja: url, reporte: url, carpeta: url, instagram: url
  }),
  formularios: z.object({ endpoint: z.string().refine((v) => v === '' || v.trim() === 'netlify' || /^https:\/\//.test(v), 'El endpoint debe ser "netlify" o una URL https://') }),
  whatsapp: z.object({ hogar: txt, plaga: txt, foto: txt, empresas: txt, conectorComuna: txt, plagaPorDefecto: txt, tipoPorDefecto: txt })
});

const comuna = z.object({ nombre: txt, lat: z.number(), lon: z.number() });
const appsSchema = z.object({
  sellos: z.array(z.object({ icono: icon, titulo: txt, texto: txt })),
  comunas: z.array(comuna).min(1),
  comunasResto: z.array(txt),
  equipo: z.array(z.object({ nombre: txt, especialidad: txt, foto: url.optional() })),
  vehiculos: z.array(z.object({ foto: url, descripcion: txt })),
  productos: z.array(z.object({ producto: str, principioActivo: str, categoria: str, registroIsp: str, reingreso: str })),
  pasos: z.array(z.object({ titulo: txt, texto: txt })),
  plagas: z.array(z.object({
    dibujo: z.enum(['rat', 'spider', 'roach', 'ant', 'wasp', 'bird', 'unknown']),
    nombre: txt, cientifico: txt, donde: txt, tratamiento: txt, chip: z.string().default(''), senales: z.string().default(''), imagen
  })),
  mensajeMaxCaracteres: z.number().int().min(50).max(2000),
  cotizador: z.object({
    lugares: z.array(z.object({ valor: txt, icono: icon, avisoEmpresas: z.boolean().optional() })).min(1),
    plagas: z.array(txt).min(1),
    opcionNoSeguro: txt,
    fotoMaxMB: z.number().positive().max(25)
  }),
  estaciones: z.array(z.object({
    nombre: txt, rotulo: txt, meses: z.array(z.number().int().min(1).max(12)), aparece: txt, hacemos: txt, imagen
  })).length(4, 'La rueda necesita exactamente 4 estaciones'),
  hallazgos: z.array(z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100), titulo: txt, texto: txt })).min(1),
  lupaSegundosPorHallazgo: z.number().positive(),
  industrias: z.array(z.object({ icono: icon, titulo: txt, texto: txt, programa: txt, imagen })),
  programas: z.array(z.object({ nombre: txt, para: txt, texto: txt, tipoFormulario: txt })),
  carpeta: z.array(z.object({ documento: txt, sello: txt, texto: txt })).min(1),
  evaluacion: z.object({ tiposInstalacion: z.array(txt).min(1), tipoOtra: txt, sedes: z.array(txt).min(1), adjuntoMaxMB: z.number().positive().max(25) }),
  reporte: z.object({
    titulo: txt, etiqueta: txt, estado: txt,
    zonas: z.array(z.object({ nombre: txt, x: z.number(), y: z.number(), ancho: z.number(), alto: z.number() })),
    estaciones: z.array(z.object({ codigo: txt, x: z.number(), y: z.number(), alerta: z.boolean(), nota: txt })),
    actividadMensual: z.array(z.number().min(0).max(100)).length(12),
    mesesDestacados: z.array(z.number().int().min(1).max(12)),
    documentos: z.array(txt),
    meses: z.array(txt).length(12)
  }),
  plano: z.object({ living: txt, cocina: txt, bano: txt, dormitorio: txt, dormitorio2: txt, pasillo: txt, terraza: txt })
});

/* Las páginas y los textos comunes: estructura libre, pero
   1) ningún texto puede quedar vacío, y
   2) los bloques que usan los formularios y mini apps exigen todas sus claves
      (si falta un mensaje de error, el formulario podría dejar pasar datos inválidos). */
const ne = z.string({ error: 'Falta este texto (la clave no existe o no es texto)' }).min(1, 'No puede quedar vacío');
const req = (keys: string[]) => z.looseObject(Object.fromEntries(keys.map((k) => [k, ne])));
const noEmptyStrings = (v: unknown, path: string[] = [], out: string[] = []): string[] => {
  if (typeof v === 'string') { if (!v.trim()) out.push(path.join('.')); }
  else if (Array.isArray(v)) v.forEach((x, i) => noEmptyStrings(x, [...path, String(i)], out));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => noEmptyStrings(x, [...path, k], out));
  return out;
};
const loose = z.record(z.string(), z.any()).superRefine((v, ctx) => {
  for (const p of noEmptyStrings(v)) ctx.addIssue({ code: 'custom', path: p.split('.'), message: 'Texto vacío: escribe un valor o elimina la entrada' });
});
const sitioSchema = loose.and(z.object({
  mensajes: req(['celular', 'archivoPesado', 'revisaCampos', 'envioFallido', 'envioDemasiadoRapido', 'redactadoTexto', 'recuerdaAdjuntar', 'enviarWhatsapp', 'enviarCorreo', 'cerrar', 'campoFoto', 'fotoNoEnviada', 'fotoNoEnviadaCampo', 'opcional', 'contador']),
  cobertura: req(['etiqueta', 'titulo', 'programada', 'descProgramada', 'ctaHogar', 'ctaEmpresas', 'selectorVacio', 'selectorResto', 'selectorFuera', 'selectorFueraOpcion']),
  cortina: z.record(z.string(), ne)
}));
const hogarSchema = loose.and(z.object({
  lupa: req(['inicialTitulo', 'inicialTexto', 'pausar', 'reanudar', 'hallazgoAria', 'puntosAria']),
  cotizador: req(['paso', 'paso1Error', 'comunaError', 'comunaOk', 'comunaOtra', 'comunaOtraError', 'comunaOtraValor', 'mensaje', 'lugarFijo', 'paso3Error', 'nombreError', 'fotoTipoError', 'planElegido', 'plagaElegida', 'asunto', 'intro', 'casiListo', 'promesa', 'listoTitulo', 'listoTexto', 'listoConsejo'])
    .and(z.object({ campos: req(['lugar', 'comuna', 'plaga', 'plan', 'nombre', 'celular', 'mensaje']) })),
  urgencia: req(['asunto', 'titulo', 'promesa', 'intro', 'listo', 'llamarBoton'])
}));
const empresasSchema = loose.and(z.object({
  evaluacion: req(['empresaError', 'rutError', 'nombreError', 'correoError', 'telefonoError', 'tipoError', 'tipoOtra', 'tipoOtraError', 'mensaje', 'superficieError', 'sedesError', 'adjuntoTipoError', 'errores', 'error1', 'asunto', 'intro', 'casiListo', 'promesa', 'listoTitulo', 'listoTexto'])
    .and(z.object({ campos: req(['empresa', 'rut', 'contacto', 'cargo', 'correo', 'telefono', 'tipo', 'superficie', 'sedes', 'mensaje']) }))
}));

function parse<T extends z.ZodType>(name: string, schema: T, raw: unknown): z.infer<T> {
  const r = schema.safeParse(raw);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `  · ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`\n[contenido] Error en src/content/${name}.yaml\n${issues}\n`);
  }
  return r.data;
}

export const negocio = parse('negocio', negocioSchema, negocioRaw);
export const apps = parse('apps', appsSchema, appsRaw);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const sitio = parse('sitio', sitioSchema, sitioRaw) as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const paginas = {
  inicio: parse('inicio', loose, inicioRaw) as any,
  hogar: parse('hogar', hogarSchema, hogarRaw) as any,
  empresas: parse('empresas', empresasSchema, empresasRaw) as any,
  privacidad: parse('privacidad', loose, privacidadRaw) as any
};

export const D = negocio.datos;
const RAW_ENDPOINT = ((import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined) || negocio.formularios.endpoint || '').trim();
/* "netlify": Netlify Forms recibe las solicitudes en el propio sitio (POST a "/") y las reenvía por correo. */
export const NETLIFY_FORMS = RAW_ENDPOINT === 'netlify';
export const ENDPOINT = NETLIFY_FORMS ? '/' : RAW_ENDPOINT;

/* ---------- Validaciones cruzadas (detienen el build con un mensaje claro) ---------- */
const fail = (file: string, msg: string): never => { throw new Error(`\n[contenido] ${file}.yaml: ${msg}\n`); };

for (const ind of apps.industrias) {
  if (!apps.programas.some((p) => p.nombre === ind.programa)) fail('apps', `la industria "${ind.titulo}" apunta al programa "${ind.programa}", que no existe en "programas".`);
}
for (const p of apps.programas) {
  if (!apps.evaluacion.tiposInstalacion.includes(p.tipoFormulario)) fail('apps', `el programa "${p.nombre}" preselecciona "${p.tipoFormulario}", que no está en evaluacion.tiposInstalacion.`);
}
for (const p of apps.plagas) {
  if (p.chip && !apps.cotizador.plagas.includes(p.chip)) fail('apps', `la plaga "${p.nombre}" usa el chip "${p.chip}", que no está en cotizador.plagas.`);
}
if (!apps.evaluacion.tiposInstalacion.includes(apps.evaluacion.tipoOtra)) fail('apps', `evaluacion.tipoOtra ("${apps.evaluacion.tipoOtra}") debe ser una de las opciones de evaluacion.tiposInstalacion.`);
for (const pl of (paginas.hogar.planes?.lista ?? []) as { nombre: string; lugar?: string }[]) {
  if (pl.lugar && !apps.cotizador.lugares.some((l) => l.valor === pl.lugar)) fail('hogar', `el plan "${pl.nombre}" fija el lugar "${pl.lugar}", que no está en cotizador.lugares de apps.yaml.`);
}
if (!apps.cotizador.plagas.includes(apps.cotizador.opcionNoSeguro)) fail('apps', `cotizador.opcionNoSeguro ("${apps.cotizador.opcionNoSeguro}") debe ser una de las opciones de cotizador.plagas.`);

/* Rueda: las 4 estaciones van en orden (primavera arriba) y cubren cada mes una sola vez. */
const QUARTERS = [[9, 10, 11], [12, 1, 2], [3, 4, 5], [6, 7, 8]];
apps.estaciones.forEach((s, i) => {
  const got = [...s.meses].sort((a, b) => a - b).join(','), want = [...QUARTERS[i]].sort((a, b) => a - b).join(',');
  if (got !== want) fail('apps', `estaciones[${i}] ("${s.nombre}") debe tener los meses ${QUARTERS[i].join(', ')} (orden fijo: primavera, verano, otoño, invierno), tiene ${s.meses.join(', ')}.`);
});

/* Comunas sin repetir. */
const nombres = [...apps.comunas.map((c) => c.nombre), ...apps.comunasResto];
const rep = nombres.filter((n, i) => nombres.indexOf(n) !== i);
if (rep.length) fail('apps', `comunas repetidas: ${[...new Set(rep)].join(', ')}.`);

/* Fotos del equipo: solo archivos propios (la CSP bloquea imágenes de otros dominios). */
for (const t of apps.equipo) {
  if (t.foto && !t.foto.startsWith('/')) fail('apps', `la foto de "${t.nombre}" debe ser un archivo del sitio (ej. /team/foto.webp), no una URL externa.`);
}

for (const v of apps.vehiculos) {
  if (!v.foto.startsWith('/')) fail('apps', `la foto del vehículo "${v.descripcion}" debe ser un archivo del sitio (ej. /vehiculos/foto.webp), no una URL externa.`);
}

/* Datos de negocio obligatorios. */
const REQUIRED = ['resolucionSeremi', 'telefono', 'whatsapp', 'correo', 'horario', 'reingresoHoras', 'garantiaDias', 'slaLlamadaHoras', 'slaTerrenoHoras', 'propuestaEmpresasHoras', 'respuestaEmpresasHoras', 'precioDesde', 'aniosEquipo', 'razonSocial', 'rut', 'fechaResolucion', 'fechaPrivacidad'];
const missing = REQUIRED.filter((k) => !D[k] || !String(D[k]).trim());
if (missing.length) fail('negocio', `faltan datos obligatorios en "datos": ${missing.join(', ')}.`);

/* Datos provisorios: aviso en desarrollo; con DEMETER_PUBLICAR=1 (npm run build:produccion) detienen el build. */
const PLACEHOLDER: Record<string, RegExp> = { razonSocial: /^Raz[oó]n social$/i, direccion: /^Direcci[oó]n$/i };
const provisorios = Object.entries(D).filter(([k, v]) => /X{2,}|^X$/.test(v) || (PLACEHOLDER[k]?.test(v) ?? false)).map(([k]) => k);
if (!/^\d{11}$/.test(D.whatsapp.replace(/\D/g, ''))) provisorios.push('whatsapp (debe tener 11 dígitos, ej. 56912345678)');
if (provisorios.length) {
  const msg = `Datos provisorios en negocio.yaml (reemplazar antes de publicar): ${[...new Set(provisorios)].join(', ')}`;
  if ((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.DEMETER_PUBLICAR === '1') fail('negocio', msg);
  if (!(globalThis as { __dmtWarned?: boolean }).__dmtWarned) {
    (globalThis as { __dmtWarned?: boolean }).__dmtWarned = true;
    console.warn(`\n[contenido] ${msg}\n`);
  }
}
