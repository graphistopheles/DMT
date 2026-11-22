# Revisión de árbitro: migración legacy a Astro (DEMETER)

Fecha: 2026-11-08. Revisé el estado del repositorio entre las 10:44 y las 10:57. Durante la revisión otro proceso modificó `astro.config.mjs`, `integrations/security-headers.mjs`, `content.ts`, `hogar.astro`, `demeter.css` y `negocio.yaml`. Todos los hallazgos se volvieron a comprobar contra la versión de las 10:57.

Cómo lo comprobé:
- Compilé y ejecuté `astro check`.
- Comparé el texto, los ids, las clases, los `data-*` y las primitivas SVG entre `legacy/*.html` y `dist/`.
- Probé las páginas en un navegador real con el `astro preview` en 4321. Además hice un build aparte con `PUBLIC_FORM_ENDPOINT` en el scratchpad, servido localmente, con `fetch` y `window.open` interceptados.

Limitación: en el panel del navegador no corre `requestAnimationFrame`. Por eso no pude verificar visualmente lo que depende de GSAP (cortina, preloader, recorrido de la lupa); solo verifiqué su lógica.

---

## A. Build y check

- `npx astro build`: OK, 5 páginas, sin errores. Hay un único aviso, que no bloquea: `[contenido] Datos provisorios en negocio.yaml: resolucionSeremi, telefono, whatsapp, precioDesde, aniosEquipo, rut`.
- `npx astro check` (última corrida): 0 errores, 0 advertencias, 0 hints. La corrida inicial tenía 2 hints que ya se corrigieron: `ZodTypeAny` deprecado y `D` sin usar en `hogar.astro`.
- `npm audit`: 0 vulnerabilidades.
- En el navegador no hubo errores de consola ni violaciones CSP/Trusted Types al cargar ni al usar Hogar, Empresas e Inicio. Ojo: la primera pestaña sí mostró un error CSP por el hash de `ARRIVE_SCRIPT`, pero venía de un `dist` anterior y no se reprodujo en una pestaña limpia.

---

## Hallazgos priorizados

### ALTA
No encontré fallas de severidad ALTA verificadas.

### MEDIA

**M1. La lupa de Hogar perdió parte del dibujo**
- Dónde: `src/pages/hogar.astro:64-71`.
- Qué pasa: al SVG oculto de la lupa (`.lens__hidden > g.finds`) le faltan tres elementos que sí estaban en `legacy/hogar.html:196-200`:
  - `<path class="trail">`: el rastro animado del roedor, con `animation: march` en `demeter.css:276`.
  - `<path class="crack">`: la grieta, en CSS:281.
  - Las patas de la araña: `<path d="M-4-2l-9-7-4 3...">`. En `dist` la araña son solo dos círculos.
- Cómo se ve: `grep -c 'class="trail"\|class="crack"' dist/hogar/index.html` devuelve 0. Al pasar la lupa sobre "Rendija bajo la puerta" ya no aparece el rastro animado ni la grieta junto a "Grieta en la terraza".
- Arreglo: copiar los tres `path` del legacy dentro de `g.finds`.

**M2. Íconos dibujados de los encabezados incompletos**
- Dónde: `src/pages/hogar.astro:121-123` y `:187`.
- Qué pasa:
  - El ícono "casa + lupa" de la sección Plagas (`svg.flow__check.draw-ic`) tenía 5 `path` + 1 `circle`. En Astro queda solo el círculo: se perdieron la casa y el mango de la lupa (legacy 247-254).
  - El check del Método (`svg.flow__check`) perdió el `path d="M30 51.5L44 65.5L71 36.5"`: queda un círculo vacío (legacy 299-302).
- Cómo lo verifiqué: un script que compara las primitivas SVG por clase (legacy 5/1 `path` → Astro 0/0).
- Arreglo: restaurar los `path` del legacy.

**M3. Foto HEIC rechazada aunque el selector la ofrece**
- Dónde: `src/scripts/hogar.js:290`.
- Qué pasa: se exige `/^image\//.test(file.type)`. En Chrome/Edge de Windows y en varios Android, un `.heic` llega con `file.type === ""`. El campo anuncia `accept="...image/heic,image/heif"` (`hogar.astro:342`) y el propio error dice "Sube una imagen JPG, PNG, WEBP o HEIC".
- Cómo lo verifiqué: en el navegador, `File([...], 'IMG_0001.HEIC', {type:''})` da "Sube una imagen JPG, PNG, WEBP o HEIC." El legacy no validaba tipo, así que es una regresión.
- Arreglo: aceptar también por extensión, con `/\.(jpe?g|png|webp|hei[cf])$/i.test(file.name)` cuando `type` venga vacío.

**M4. La limpieza EXIF falla en silencio y envía la foto original**
- Dónde: `src/scripts/core.js:578-591`.
- Qué pasa: si `createImageBitmap` no puede decodificar la imagen (HEIC en Chrome/Firefox, archivo dañado), el `catch` devuelve el archivo original con GPS incluido. Con tipo vacío ni siquiera se intenta limpiar (`return file`). Esto contradice lo que se promete en la página de privacidad: "se procesan en tu navegador… para quitarles los metadatos de ubicación (GPS)".
- Cómo lo verifiqué: build con endpoint e interceptando `fetch`, adjunté un HEIC no decodificable con `type:'image/heic'`. El POST llevó `adjunto = IMG_0001.HEIC image/heic` sin procesar.
- Arreglo, una de dos:
  1. Si la limpieza falla, no adjuntar la foto y avisar que la mande por WhatsApp.
  2. Quitar HEIC/HEIF de `accept` para que iOS convierta a JPEG.

  En los dos casos, corregir el texto de privacidad si se mantiene el fallback. Mejora adicional: usar `createImageBitmap(file, {resizeWidth})` para no decodificar 48 MP a tamaño completo en móviles.

**M5. Copy de páginas sin validar: un texto borrado anula la validación**
- Dónde: `src/lib/content.ts:67-69` y `core.js:564-567`.
- Qué pasa:
  - El comentario dice "con chequeo de que existan las claves que usan los componentes". Ese chequeo no existe: `loose = z.record(z.string(), z.any())`.
  - `setErr` devuelve `!msg`. Si el editor borra o renombra un mensaje de error, la validación pasa.
- Escenarios:
  - Borrar `hogar.yaml > cotizador.comunaError` hace que `checkComuna()` devuelva `true` con la comuna vacía, y el cotizador avanza sin comuna.
  - Borrar `empresas.yaml > evaluacion.empresaError` permite enviar la evaluación sin empresa.
  - Los textos estáticos que falten se renderizan vacíos sin ningún aviso.
- Arreglo: esquemas zod reales (al menos `txt` obligatorio) para las claves que usan los componentes y `DATA`. Y que la validación no dependa de que exista el mensaje (`setErr(el, err, cond ? '' : (msg || 'Campo inválido'))`, devolviendo `cond`).

**M6. La rueda de estaciones no valida meses ni orden**
- Dónde: `src/scripts/hogar.js:157-159` y `content.ts:48-50`.
- Qué pasa: el esquema solo exige 4 estaciones con meses del 1 al 12.
  - Si un mes no está en ninguna estación, `now` cae a 0 en silencio. La rueda muestra "PRIMAVERA · estás aquí" en un mes que no es primavera.
  - La aguja se calcula fija (septiembre arriba, segmento i = trimestre i). Si el editor reordena las estaciones o mueve meses (por ejemplo, verano `[1,2,3]`), en marzo la aguja apunta al segmento de Otoño mientras "estás aquí" marca Verano.
  - `rotulo` ("sep · oct · nov") está separado de `meses`, así que pueden quedar desalineados.
- Arreglo: un `superRefine` que exija que los 12 meses queden cubiertos una sola vez y en trimestres consecutivos empezando en septiembre. O calcular el ángulo del segmento a partir de los meses de la estación. Y generar `rotulo` desde `meses`.

**M7. Cruces de datos sin validar entre listas**
- Dónde: `content.ts:96-100`. Solo valida `industrias.programa` → `programas.nombre`.
- Faltan tres cruces:
  - `plagas[].chip` ∈ `cotizador.plagas`. Si el chip no existe, "Cotizar mi visita" en la ficha (`hogar.js:24`) desmarca todas las opciones, muestra "Plaga: X" y el paso 3 falla con "Elige al menos una opción".
  - `cotizador.opcionNoSeguro` ∈ `cotizador.plagas`.
  - `programas[].tipoFormulario` ∈ `evaluacion.tiposInstalacion`. Si no coincide, "Cotizar este programa" (`empresas.js:23`) no preselecciona nada, aunque `ctx.tipo` sí cambia.
- Arreglo: agregar esas validaciones cruzadas.

**M8. El formato prometido en los YAML no funciona en la mayoría de los campos**
- Qué pasa: los encabezados de `sitio.yaml:78-81` y `hogar.yaml:3` dicen que `{dato}`, `**negrita**` y `[enlace](url)` sirven "en cualquier texto". En realidad:
  - `rich()` solo se aplica en unos 10 campos: `pruebas.*`, `avisoEmpresas`, `urgencia.texto`, `sla.texto`, `equipo.resena`, respuestas del FAQ, `pie.legal`, `puertas.condominio` y los párrafos de privacidad.
  - El resto pasa por `fill()` (sin negrita ni enlaces) o se imprime crudo, sin reemplazo de `{dato}`. Ejemplos crudos: `plagas.titulo`, `cotizador.legal`, `planes.rueda.nota`, `urgencia.formTitulo`, `lema`.
- Escenario: escribir `"**Gratis** la primera visita"` en `heroe.bajada` muestra los asteriscos tal cual.
- Arreglo: documentar campo por campo qué formato admite, o aplicar `fill()` y `rich()` de forma uniforme.

**M9. Copy visible hardcodeado fuera de los YAML (requisito 1)**
- Mensajes que recibe el negocio y que el usuario ve prellenados en WhatsApp o correo:
  - Etiquetas en `hogar.js:301-306`: `Lugar`, `Comuna`, `Plaga`, `Plan`, `Nombre`, `Celular`.
  - Etiquetas en `empresas.js:158-160`: `Empresa`, `RUT`, `Contacto`, `Cargo`, `Correo`, `Teléfono`, `Tipo de instalación`, `Superficie (m²)`, `Sedes`.
  - `' en '` en `core.js:84`.
  - `'una plaga'` y `'empresa'` en `core.js:84` y `rich.ts:28-29`.
- `aria-label` fijos:
  - `"Navegación principal"`, `"Menú"`, `"Menú principal"`, `"Manifiesto"`: `Base.astro:114,136,139,159`.
  - `"Respaldo"`: `hogar.astro:95` y `empresas.astro:75`.
  - `"Preguntas y cotizador"`: `hogar.astro:266`.
- Otros textos fijos:
  - `"No completar"` del honeypot: `hogar.astro:282,364` y `empresas.astro:276`.
  - `"N.º"`: `hogar.astro:130`.
  - Prefijo `"+56"`: `hogar.astro:336,368` y `empresas.astro:283`.
  - `"0 h"` y `" h"`: `empresas.astro:223-225`.
  - Abreviaturas `MESES`: `empresas.astro:24`.
  - `"DEMETER"`: `empresas.astro:93,167`.
  - Rótulos del plano ("LIVING · COMEDOR", "COCINA", "BAÑO", "DORMITORIO", "DORMITORIO 2", "PASILLO", "TERRAZA"): `PlanSymbol.astro:38-44`.
  - `"01"` y `"02"`: `index.astro:63,79`.
- Arreglo: moverlos a `sitio.yaml` y a cada página. Las etiquetas de campos van a `mensajes.campos`.

**M10. Datos provisorios que llegan a producción sin bloquear el build**
- Dónde: `content.ts:102-107`.
- Qué pasa: el aviso no detiene el build. Además, `razonSocial: "Razón social"` y `direccion: "Dirección"` no cumplen la regex `/X{2,}|^X$/`, así que ni siquiera generan aviso.
- Efectos que comprobé en `dist` y en el navegador:
  - El botón de urgencia lleva a `tel:+5622`.
  - WhatsApp abre `https://wa.me/569?...`.
  - El pie muestra "Razón social · RUT XX.XXX.XXX-X · … · Dirección".
- Arreglo: hacer fallar el build en producción (`if (provisorios.length && !process.env.ALLOW_DRAFT) throw`). Marcar los textos de relleno con XXXX o llevar una lista explícita de claves obligatorias.

**M11. Foto de equipo con URL https quedaría bloqueada por la CSP**
- Dónde: `content.ts:35` (`foto: url`) contra `img-src 'self' data: blob:` en `astro.config.mjs:49`.
- Escenario: `foto: "https://cdn.ejemplo.cl/ana.webp"` pasa la validación, pero el navegador bloquea la imagen (Team, `Team.astro:11`). El esquema también acepta `mailto:`, `tel:` y `#` como foto.
- Arreglo: aceptar solo rutas locales (`/^\/(?!\/)[\w\-./]+\.(webp|jpe?g|png|avif)$/`) o agregar el origen permitido a `img-src`.

### BAJA

**B1. `SAFE_URL` acepta `/\dominio`, que el navegador trata como enlace externo**
- Dónde: `content.ts:18`.
- Qué pasa: `"/" + "\\" + "evil.com"` pasa la regex y `new URL()` lo resuelve como `https://evil.com/` (verificado en Node). En `rich()` recibe `data-nav`. `core.js:208` ve que el origen es distinto y deja navegar en la misma pestaña, sin `noopener`.
- Riesgo: solo si alguien con acceso a los YAML lo escribe. Aun así, el requisito de "enlaces validados" no se cumple.
- Arreglo: excluir `\` y `%5C` (`/^\/(?![\/\\])[^\s\\]*$/`), o resolver con `new URL(u, 'https://x.invalid')` y exigir el mismo origen.

**B2. Enlaces a PDF internos dentro de `rich()` reciben `data-nav`**
- Dónde: `rich.ts:42`.
- Qué pasa: `link()` trata `.pdf` como externo (`isExternal`), pero `rich()` le pone `data-nav` a cualquier `/ruta`. Un `[carpeta](/docs/x.pdf)` en un texto abre el PDF con cortina y en la misma pestaña, y deja `dmt-arrive` en `sessionStorage`. Al volver sin bfcache, la cortina se reproduce.
- Arreglo: usar `isExternal()` también en `rich()`.

**B3. 404 con canónica inexistente y sin `noindex`**
- Dónde: `404.astro:6` y `Base.astro:30`.
- Qué pasa: `dist/404.html` declara `<link rel="canonical" href="https://demeter.cl/404/">` y `og:url` igual, sin `noindex`. Además usa `page="privacidad"`, así que `body[data-page]` es `privacidad`.
- Arreglo: prop `noindex` en Base y omitir la canónica en la 404.

**B4. La CSP en meta queda después del primer script en línea**
- Qué pasa: en `dist/*.html` el `<meta http-equiv="content-security-policy">` va detrás de `HEAD_SCRIPT` (posición 1325 contra 1637 en hogar), así que ese script no lo cubre la meta.
- Riesgo: no es explotable, porque el script es propio, y la cabecera de `_headers` sí lo cubre. Pero confirma que la meta sola no basta.

**B5. CSP: detalles finos**
- `img-src` incluye `blob:` y nadie lo usa (`toBlob` no lo necesita). Se puede quitar.
- `script-src` trae 5 hashes además de los dos propios, generados por Astro. Son inocuos pero conviene revisarlos.
- No hay `report-to`/`report-uri`. Con Trusted Types `'none'` sería útil ver las violaciones en producción, porque cualquier librería futura que use `innerHTML` se rompe en silencio.
- Verifiqué que el bundle actual no tiene sinks de Trusted Types: no hay `innerHTML`, `eval`, `new Function` ni `insertAdjacentHTML`.

**B6. Lo que depende del hosting**
- `frame-ancestors`, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, COOP, CORP, `Permissions-Policy` y `Cache-Control` solo existen en `dist/_headers`, en formato Netlify/Cloudflare Pages.
- En otro hosting (Apache, Nginx, S3, Vercel) hay que trasladarlos a mano desde `headers.json`. Si no, solo queda la CSP en meta, que ignora `frame-ancestors`, `report-uri` y `sandbox`.
- La 404 que se sirve en rutas arbitrarias (`/xyz`) no recibe la cabecera CSP por ruta, solo las comunes de `/*`.
- `headers.json` se publica en el sitio. No es grave, pero sobra.

**B7. `astro.config.mjs:23` puede autorizar un endpoint distinto al que usa el sitio (POR CONFIRMAR)**
- Qué pasa: `loadEnv(process.env.NODE_ENV ?? 'production')` no sigue el `--mode` de Vite. Con `astro build --mode staging` y `.env.staging`, `content.ts` usaría el endpoint de staging, pero la CSP autorizaría el de `.env.production` o ninguno. El resultado sería formularios bloqueados por `connect-src`.
- Lo comprobé con la variable de entorno directa: `connect-src 'self' https://formspree.io`. No probé con `--mode`.

**B8. Selector de comunas vacío o con duplicados**
- Si ninguna comuna tiene `mismoDia: true`, `ComunaSelect.astro:13` renderiza un `optgroup` "Visita el mismo día" vacío.
- No se valida que no haya nombres repetidos entre `comunas` y `comunasResto`, lo que daría opciones duplicadas.

**B9. Ilustraciones de la lupa fijas mientras los hallazgos son editables**
- Dónde: `hogar.astro:67-70`.
- Qué pasa: insectos, araña, cañería y hormigas tienen coordenadas fijas, y el calor y los puntos salen de `apps.hallazgos`. Si se edita el x/y de un hallazgo, el halo se mueve pero el dibujo no.

**B10. `negocio.datos` sin claves obligatorias y `{dato}` mal escrito sin aviso**
- Si falta `telefono`, el build cae con un `TypeError` críptico en `rich.ts:23`.
- Un `{dato}` mal escrito (por ejemplo `{garantiaDia}`) se publica literal sin aviso.
- En el cliente, `fmt()` solo conoce un subconjunto de datos (`Base.astro:41-45`). Si se agrega `{garantiaDias}` en un texto que se formatea en el navegador (por ejemplo `cotizador.comunaOkProgramada`), sale literal.
- Arreglo: avisar en el build de llaves `{x}` sin resolver y declarar las claves obligatorias en zod.

**B11. Superficie con separador decimal se interpreta mal**
- Dónde: `empresas.js:138`.
- Escenario: "1.5" se acepta y se interpreta como 15 m², y "1,5" se rechaza. Es un detalle menor, heredado y ligeramente cambiado.

**B12. Rendimiento**
- No hay regresiones en peso:

  | | Hogar total (gzip) | JS común (gzip) | Página más pesada |
  |---|---|---|---|
  | Astro | ≈ 95,6 KB (HTML 34,5 + core 56,7 + hogar 4,4) | 154 KB (56,7 KB) | — |
  | Legacy | ≈ 99 KB | — | — |
  | Detalle | — | `core.js` con GSAP + ScrollTrigger + Lenis | `dist/hogar/index.html` 117 KB |

  El CSS es de 77 KB (16,9 KB gzip), uno solo y bloqueante, igual que antes.
- Oportunidades:
  - El sprite en línea de 35 KB se repite en cada HTML y no se cachea. Se podría servir como `/sprite.svg` externo con `<use href="/sprite.svg#id">`.
  - Privacidad y 404 cargan GSAP, ScrollTrigger, Lenis y WebGL completos.
  - `onScroll` (`core.js:465-479`) alterna clases y luego hace 3 `getBoundingClientRect` por frame de Lenis, lo que fuerza un layout sincrónico en cada frame. Conviene usar `IntersectionObserver` para la barra móvil.
  - `ScrollTrigger.refresh()` se ejecuta en cada paso del cotizador (`hogar.js:220`) y tras cada acordeón (`core.js:516`), con secciones pinneadas en Empresas.
  - El satén WebGL hace unas 36 evaluaciones de ruido por píxel, en continuo mientras está visible. Conviene limitarlo a 30 fps o pausarlo sin interacción.
  - El preloader de la primera visita retrasa el LCP unos 1,9 s. Es heredado y de diseño.
  - Lo que mejoró: el satén fuera del hero se inicia con `requestIdleCallback` y se pausa con `document.hidden`; las tarjetas del héroe usan `quickTo`.

---

## Verificado como correcto

Lo dejo solo como evidencia, sin detalle:
- Paridad de datos: 148 cadenas de `legacy/js/config.js` están en los YAML, salvo 3 diferencias de mayúscula intencionales.
- Sin ids duplicados en el DOM vivo. Las referencias `aria-controls`, `aria-labelledby`, `for` y `href="#…"` existen, salvo `modalTitle`, que es dinámico como en el legacy.
- Funcionan en el navegador:
  - Ficha de plaga y cotizar desde la ficha, y WhatsApp con `noopener,noreferrer`.
  - Rueda: noviembre marca Primavera y responde a las flechas.
  - Cotizador de 4 pasos completo, con aviso de oficina y comuna fuera de cobertura.
  - Mapa → cotizador, FAQ, menú abrir y cerrar con Escape.
  - Carpeta con teclado, incluido End.
  - Reporte con `aria-pressed`.
  - RUT con dígito verificador.
  - Envío sin endpoint (modal con WhatsApp y correo).
  - Envío con endpoint: POST con honeypot que finge éxito y bloqueo por envío antes de 3 s.
- `safeJson` y `esc` están bien aplicados. Los valores del usuario van por `textContent`; probé "Ana `<b>x</b>`" y se mostró como texto.

---

## Resolución (aplicada después de la revisión, 8 nov 2026 · 11:05)

| Hallazgo | Estado | Qué se hizo |
|---|---|---|
| M1 Lupa incompleta | ✅ Corregido | Restaurados `path.trail`, `path.crack` y patas de la araña (copiados del legacy). |
| M2 Íconos de encabezado | ✅ Corregido | Restaurados casa + mango de lupa (Plagas) y check (Método). |
| M3 HEIC rechazado | ✅ Corregido | Se acepta por tipo MIME **o** por extensión (`isImageFile`); `accept="image/*,.heic,.heif"`. Verificado con un `.HEIC` de tipo vacío. |
| M4 EXIF falla en silencio | ✅ Corregido | Si la foto no se puede limpiar, **no se envía**: el mensaje indica "No adjunta" y se avisa a la persona que la mande por WhatsApp. |
| M5 Copy sin validar | ✅ Corregido | Ningún texto de página puede quedar vacío y los bloques de formularios/mini apps exigen todas sus claves (`sitio.mensajes`, `sitio.cobertura`, `hogar.lupa/cotizador/urgencia`, `empresas.evaluacion`, `campos`). Probado: borrar `comunaError` detiene el build. |
| M6 Rueda sin validar | ✅ Corregido | Las 4 estaciones deben estar en orden y cubrir sus 3 meses exactos. Probado. |
| M7 Cruces de datos | ✅ Corregido | Validados `plagas.chip` ⊂ `cotizador.plagas`, `opcionNoSeguro`, `programas.tipoFormulario` ⊂ `tiposInstalacion`. |
| M8 Formato prometido | ✅ Corregido (alcance aclarado) | `fill()` quita las marcas `**` y `[ ](…)` donde no aplica, así nunca se ven crudas; los encabezados de los YAML explican dónde funcionan. |
| M9 Copy hardcodeado | ✅ Mayormente | A YAML: nombres de campos del mensaje, aria-labels, meses, marca corta, rótulos del plano, rellenos de WhatsApp, honeypot. Quedan como constantes de formato: "+56", "N.º", "h". |
| M10 Provisorios a producción | ✅ Corregido | `npm run build:produccion` **se detiene** si hay datos provisorios (incluye "Razón social", "Dirección" y WhatsApp sin 11 dígitos). `npm run build` solo advierte. |
| M11 Foto de equipo externa | ✅ Corregido | Solo rutas propias (`/team/…`); una URL externa detiene el build. |
| B1 `/\evil.com` | ✅ Corregido | La lista blanca rechaza barras invertidas. |
| B2 PDF con cortina | ✅ Corregido | PDFs en textos abren en pestaña nueva, sin cortina. |
| B3 404 canónica | ✅ Corregido | 404 con `noindex` y sin canónica. |
| B5 `blob:` | ✅ Corregido | Eliminado de `img-src`. Los hashes extra los agrega Astro (no se pueden quitar sin perder su gestión de CSP). |
| B8 Comunas | ✅ Corregido | Nombres repetidos o ninguna comuna "mismo día" detienen el build. |
| B10 `{dato}` mal escrito | ✅ Corregido | Advertencia en el build con el nombre del dato. Faltantes obligatorios → error claro. |
| B11 "1.5" → 15 m² | ✅ Corregido | Solo se aceptan enteros o miles con punto (1.500). |
| B4, B6, B7 | ⏸ Pendiente de decisión | Dependen del hosting elegido; ver `SEGURIDAD.md`. |
| B9 Dibujos de la lupa | ⏸ Aceptado | Son ilustración; los mapas de calor sí siguen las coordenadas. Se revisará con la iteración de assets. |
| B12 Rendimiento | ⏸ Aceptado | Sin regresión de peso. Optimizaciones menores (sprite externo, GSAP diferido en Privacidad/404) quedan para la iteración de assets. |
