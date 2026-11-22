# DEMETER · Plan de imágenes y videos

Este documento es la orden de trabajo para que **Sonnet genere con fal.ai (vía su MCP) e integre en la web** las
imágenes y videos de `/`, `/hogar/`, `/empresas/` y `/404`. Trae, para cada asset: dónde va, el prompt, el modelo y sus
parámetros exactos, cuánto cuesta, con qué nombre se guarda y cómo se conecta al código.

Los íconos (sprite, favicon, ícono de la app) y las fotos del equipo (R1) quedan fuera: no se generan con IA.

Revisado el 22-11-2026 contra el código actual (Astro 7, contenido en `src/content/*.yaml`) y los precios del MCP de fal.

---

## 1. Instrucciones para Sonnet (léelas completas antes de empezar)

### 1.1 Qué tienes que lograr

1. Generar en fal los ítems de la sección 4 que el usuario autorice (por defecto, prioridad **A** y **B**).
2. Mostrar cada resultado al usuario y **esperar su aprobación** en los puntos de control (sección 1.3).
3. Descargar los aprobados, procesarlos y guardarlos con el nombre y la ruta de la sección 4.
4. Activar cada asset en el sitio como indica la sección 5 (el código ya está hecho y probado; solo hay que dejar el
   archivo en su ruta y, en algunos casos, agregar una línea al YAML). Luego compilar y verificar (sección 6).
5. Dejar el registro de lo generado en `assets-src/registro.md` (sección 1.6).

### 1.2 Reglas que no se negocian

- **Tope de gasto: US$ 9** en total (el plan completo cuesta unos US$ 7,84; ver sección 3). Lleva la cuenta en
  `assets-src/registro.md`. Si una tanda te haría pasar el tope, detente y pregunta.
- **Máximo de intentos por ítem:** 3 para los ítems ★ y 2 para el resto (videos: 2). Si se agotan sin un resultado
  aceptable, no sigas gastando: muestra lo mejor que tengas, explica qué falla y pregunta.
- **Nunca generes personas con rostro reconocible ni texto, logos o marcas dentro de la imagen.** Si un resultado los
  trae, descártalo (cuenta como intento).
- **R1 (fotos del equipo) no se genera con IA**, aunque te lo pidan en otra parte. Mostrar personas inventadas como
  "nuestro equipo" sería engañoso.
- **Los videos (V1, V2) solo se generan con un "sí" explícito del usuario**, después de tener aprobada su imagen base.
- **Nada se enlaza desde fal en la web.** La CSP solo permite archivos propios (`img-src 'self' data:`); todo se descarga
  y se sirve desde el sitio.
- **No cambies el código de integración** salvo que el build falle o el usuario pida un ajuste visual (opacidades,
  tamaños). Ya se probó con imágenes de relleno el 22-11-2026. Si tocas `src/scripts/*`, no uses `innerHTML` ni otros
  sumideros de Trusted Types: la CSP los bloquea.
- El contenido editable vive en `src/content/*.yaml` y se valida en `src/lib/content.ts`. El campo `imagen` ya existe
  en el esquema de `plagas`, `industrias` y `estaciones`.
- Usa los prompts de la sección 4 **tal cual**. Solo puedes ajustarlos para corregir un defecto concreto que viste en un
  intento anterior (por ejemplo, "the gap is not visible"); anota el cambio en el registro.

### 1.3 Puntos de control con el usuario (detente y pregunta)

| # | Cuándo | Qué muestras | Qué preguntas |
|---|---|---|---|
| 0 | Antes de gastar | Este plan, los ítems que vas a generar y el costo estimado (sección 3) | Qué prioridades genera (A, A+B o todo) y si confirma el tope |
| 1 | Tras el primer intento de A5 | La imagen y el cargo real que muestra fal (si puedes verlo) | Si el estilo va bien y si el cobro calza con lo estimado |
| 2 | Cada ítem ★ (A4, A5, B1, C1, D1) | Los intentos con `show_media` | Cuál aprueba. **No generes el resto de la serie sin esta aprobación**, porque la ★ es la referencia de estilo |
| 3 | Al terminar cada serie | La serie completa junta | Si aprueba todo o qué ítem repetir |
| 4 | Antes de V1/V2 | El costo (US$ 0,36 por intento) | Si genera los videos |
| 5 | Antes de cerrar | Capturas de las páginas con las imágenes ya integradas | Si quiere ajustes de opacidad, encuadre o tamaño |

### 1.4 Herramientas disponibles

- **MCP de fal** (servidor `fal`): `run_model` (imágenes, esperan el resultado), `submit_job` + `wait_for_jobs` (videos),
  `show_media` (mostrar resultados al usuario), `inspect_images` (que tú mismo veas una imagen),
  `upload_file` (subir una referencia local), `estimate_cost` (costo de una tanda).
  - Nunca vuelvas a llamar `run_model` para "recuperar" un trabajo en curso: eso cobra otra generación. Usa
    `wait_for_jobs` con el `request_id` original.
  - Pasa un `submission_key` único por intento para poder recuperarlo si se pierde la respuesta.
- **Local** (ya instalados): `curl` para descargar, `ffmpeg 9` para video, y `sharp` (dependencia de Astro) desde un
  script de Node para recortar y convertir imágenes.

### 1.5 Flujo por ítem

1. Arma el `input` con los parámetros de la columna "Parámetros fal" (sección 4) y el prompt del ítem.
   - Ítem ★ o sin referencia: `fal-ai/nano-banana-2`.
   - Ítem con referencia: `fal-ai/nano-banana-2/edit`, con `image_urls: ["<URL de fal de la ★ aprobada>"]` y el prompt
     precedido de: `Use the reference image only as a style guide (technique, palette, line work, lighting and mood); depict a new, different subject: `.
     Si la URL de la ★ ya no responde, súbela desde `assets-src/fal/` con `upload_file` (`prepare_upload` + `curl --upload-file`).
2. Ejecuta con `run_model` y un `submission_key` nuevo. Anota en el registro: ID, intento, `request_id`, semilla y costo.
3. Revisa el resultado con `inspect_images` contra los criterios de la sección 2. Si tiene un defecto claro, repite
   (dentro del máximo de intentos). Si está bien, muéstralo con `show_media` en el punto de control que corresponda.
4. Con el ítem aprobado: descarga el original a `assets-src/fal/<ID>.<ext>` con `curl -L -o`.
5. Si la fila dice "recorte": pasa la **URL de fal del aprobado** por `fal-ai/bria/background/remove`
   (`{"image_url": "..."}`) y descarga el PNG a `assets-src/fal/<ID>-recorte.png`.
6. Procesa y guarda en la ruta final (sección 1.7).

### 1.6 Registro

Crea `assets-src/registro.md` (la carpeta `assets-src/` no se publica) con una tabla:
`ID | intento | endpoint | request_id | seed | costo US$ | resultado (aprobado/descartado y por qué)`, y al final el gasto
acumulado. Sirve para reproducir una imagen y para controlar el tope.

### 1.7 Procesamiento local

Crea `scripts/procesar-assets.mjs` (Node + `sharp`) que lea de `assets-src/fal/` y escriba en las rutas finales.
Debe hacer, según el tipo:

| Tipo | Ítems | Proceso | Salida |
|---|---|---|---|
| OG | A1–A3 | `resize(1200, 630, { fit: 'cover', position: 'attention' })`, JPEG calidad 80, `mozjpeg: true`. Debe pesar menos de 300 KB | `public/og/*.jpg` |
| Héroe | A4, A5 | `resize({ width: 2560, withoutEnlargement: true })`, JPEG calidad 82 | `src/assets/img/heroes/*.jpg` |
| Lámina | B1–B6 | Desde el recorte: `trim()`, luego `resize(880, 880, { fit: 'contain', background: transparente })` y `extend` de 60 px por lado (queda 1000×1000 con margen), PNG | `src/assets/img/plagas/*.png` |
| Foto de sección | C1–C6, D1–D4 | `resize({ width: 1200 })`, JPEG calidad 82 | `src/assets/img/industrias/*.jpg`, `src/assets/img/metodo/*.jpg` |
| Viñeta | E1–E4 | `resize(960, 960, { fit: 'cover' })`, JPEG calidad 82 | `src/assets/img/estaciones/*.jpg` |

Astro genera después las versiones AVIF/WebP y los `srcset` desde `src/assets/`; por eso esos archivos se guardan en
buena calidad y no en el tamaño final. Lo que está en `public/` (los OG) se sirve tal cual.

Videos (V1, V2), con `ffmpeg` y el MP4 descargado en `assets-src/fal/V1.mp4`. Van en `src/assets/video/` para que
Astro les ponga un nombre con hash (mejor caché):

```bash
# 1) Bucle sin corte: recorta 1 s del inicio y lo funde sobre el final (8 s → 7 s)
ffmpeg -i assets-src/fal/V1.mp4 -filter_complex "[0:v]split[a][b];[a]trim=1:8,setpts=PTS-STARTPTS[main];[b]trim=0:1,setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=1:offset=6,scale=1920:-2,fps=25[v]" -map "[v]" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart src/assets/video/inicio.mp4
# 2) WebM desde el MP4 ya en bucle
ffmpeg -i src/assets/video/inicio.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 src/assets/video/inicio.webm
```

Si algún archivo pesa más de 2,5 MB, sube `-crf` de a 2 y repite. V2 usa los mismos comandos con `empresas`.

---

## 2. Reglas de los prompts y criterios de aprobación

1. **Prompts en inglés**, de 60 a 110 palabras, con el orden: sujeto → encuadre → luz → paleta → estilo → exclusiones.
2. **Nada de texto, logos ni marcas.** Todos terminan con `no text, no logos, no watermark`. El logo se agrega en código.
3. **Personas sin rostro reconocible:** manos, espalda o contraluz.
4. **Paleta de marca** en el prompt: verde bosque `#2a3723`, hueso `#e8e5dd`, tostado `#dcbc98` y cobre `#a8744a`.
5. **Series con referencia:** la ★ aprobada es la referencia de estilo del resto de su serie (B1 también lo es de la serie E).

**Descarta un intento si:** aparece texto legible, letras falsas, logos o marcas; se ve una cara; hay manos o dedos
deformes; el animal o insecto tiene patas, alas o anatomía equivocada (revisa contra el nombre científico); en los
héroes no queda la zona oscura y vacía que pide el prompt; o el color se aleja claramente de la paleta.

---

## 3. Modelos y costos (precios del MCP de fal, 22-11-2026)

| Uso | Endpoint | Precio de lista | Se usa en |
|---|---|---|---|
| Texto a imagen | `fal-ai/nano-banana-2` | US$ 0,08 por imagen a 1K · **2K = 1,5× = US$ 0,12** · 4K = 2× | Ítems ★ y A1–A3 |
| Imagen con referencia de estilo | `fal-ai/nano-banana-2/edit` | Igual: US$ 0,12 a 2K, US$ 0,08 a 1K | Resto de cada serie |
| Quitar fondo | `fal-ai/bria/background/remove` | US$ 0,018 por imagen | B1–B6 (una vez, sobre la versión aprobada) |
| Imagen a video | `alibaba/wan-3.0-prime/image-to-video` | US$ 0,045 por segundo → 8 s = US$ 0,36 | V1 y V2 |
| Escalado (opcional) | `fal-ai/recraft/upscale/crisp` | US$ 0,004 por imagen | Solo A4 y A5, si se ven blandos en pantallas grandes |

Origen de cada valor:
- Las tarifas base (US$ 0,08, 0,018, 0,045/s y 0,004) vienen de la herramienta de precios del MCP de fal.
- El recargo por resolución (2K = 1,5×, 4K = 2×) viene de la documentación de fal para Nano Banana 2; la herramienta de
  precios no lo aplica.
- Se asume que la imagen de referencia de `/edit` no cobra extra. El punto de control 1 sirve para confirmarlo.
- La primera recomendación de fal para imagen es `google/nano-banana-2.1`, y para video `lightricks/ltx-2.5/image-to-video/pro`,
  pero su API de precios las cobra en "units" sin equivalencia por imagen o segundo, así que no se pueden presupuestar.

**Totales por serie**

| Serie | Ítems | Intentos (+ recortes) | Costo con 1 intento | Costo con reintentos |
|---|---|---|---:|---:|
| A · OG y héroes | A1–A5 | 12 (★ × 3, resto × 2) | US$ 0,60 | US$ 1,44 |
| B · Láminas de plagas | B1–B6 | 13 + 6 recortes | US$ 0,83 | US$ 1,67 |
| C · Industrias | C1–C6 | 13 | US$ 0,72 | US$ 1,56 |
| D · Método | D1–D4 | 9 | US$ 0,48 | US$ 1,08 |
| E · Rueda de estaciones (1K) | E1–E4 | 8 | US$ 0,32 | US$ 0,64 |
| **Subtotal imágenes** | 25 | **55 + 6 recortes** | **US$ 2,95** | **US$ 6,39** |
| V · Videos | V1–V2 | 4 | US$ 0,72 | US$ 1,44 |
| Escalado opcional | A4, A5 | 2 | US$ 0,008 | US$ 0,008 |
| **Total** | | | **US$ 3,68** | **US$ 7,84** |

- Los reintentos cuestan US$ 4,16, más de la mitad del total. Aprobar bien cada ★ es lo que más ahorra.
- **Solo prioridad A:** US$ 1,44. **A + B** (sin D, E ni V2): US$ 5,40.
- Son estimaciones de precio × cantidad; fal advierte que el cobro final puede variar. Por eso el tope es US$ 9 (≈ +15 %).

---

## 4. Ficha de cada asset

Prioridad: **A** = imprescindible para publicar · **B** = mejora clara · **C** = opcional.

### 4.1 Dónde va cada uno

| ID | Prior. | Página | Ubicación (sección · elemento) | Notas de uso |
|---|---|---|---|---|
| A1 | A | `/` Inicio | `<head>` · `og:image` (vista previa al compartir en WhatsApp, LinkedIn, etc.) | El tercio izquierdo queda libre. Menos de 300 KB. |
| A2 | A | `/hogar/` | `<head>` · `og:image` | Transmite "familias con niños y mascotas" y "aplicamos solo donde hace falta". |
| A3 | A | `/empresas/` | `<head>` · `og:image` | Refuerza "Trabajamos cuando tu operación descansa". |
| A4 ★ | A | `/empresas/` | Héroe `section.hero--biz` · capa de fondo entre `canvas.satin` y `.hero__veil`, detrás de las tarjetas `.gcard` | Debe ser muy oscura: encima van el velo, el texto claro y las tarjetas. Imagen base de V2. |
| A5 ★ | A | `/` Inicio | Héroe `section.hero--router` · capa entre `canvas.satin` y `.hero__veil`, bajo el escáner `.scan` | Va con poca opacidad (35–50 %) sobre el satén, para dar textura sin competir. Imagen base de V1. |
| B1 ★ | B | `/hogar/` | Vitrina `#specimens` · lámina `.spec__plate` N.º 01 y ficha modal `.sheet__art` (Ratones y ratas) | Reemplaza el dibujo SVG `artSvg('rat')`. Referencia de estilo de B2–B6 y E1–E4. |
| B2 | B | `/hogar/` | Vitrina · lámina N.º 02 y ficha (Araña de rincón) | Vista dorsal: la más reconocible. |
| B3 | B | `/hogar/` | Vitrina · lámina N.º 03 y ficha (Cucarachas) | El grabado evita el rechazo que produce una foto real. |
| B4 | B | `/hogar/` y `/404` | Vitrina · lámina N.º 04 y ficha (Hormigas). Se reutiliza en la 404 | Sin gastar otra generación para la 404. |
| B5 | B | `/hogar/` | Vitrina · lámina N.º 05 y ficha (Avispas) | El amarillo va apagado (ocre). |
| B6 | B | `/hogar/` | Vitrina · lámina N.º 06 y ficha (Palomas) | La tarjeta N.º 07 ("¿No sabes qué es?") mantiene su SVG. |
| C1 ★ | B | `/empresas/` | Industrias `#industrias` · vista previa que sigue al cursor sobre la fila 01 (Restaurantes y cocinas) | Solo con mouse; en pantallas táctiles no aparece. Referencia de estilo de C2–C6. |
| C2 | B | `/empresas/` | Industrias · fila 02 (Condominios y edificios) | |
| C3 | B | `/empresas/` | Industrias · fila 03 (Bodegas y centros de distribución) | Muestra el monitoreo con estaciones QR del programa Industry. |
| C4 | B | `/empresas/` | Industrias · fila 04 (Industria de alimentos) | Alude a HACCP y BPM sin poner texto. |
| C5 | B | `/empresas/` | Industrias · fila 05 (Oficinas y retail) | Refuerza "fuera de horario, sin olor". |
| C6 | B | `/empresas/` | Industrias · fila 06 (Clínicas y centros médicos) | Sin pacientes, por privacidad y tono. |
| D1 ★ | C | `/empresas/` | Método `#metodo` · fondo de la tarjeta `.hstep` 01 Inspeccionamos (teñido con el color de la tarjeta y difuminado hacia el texto) | Referencia de estilo de D2–D4. Conviene que lo importante quede en la mitad superior de la foto. |
| D2 | C | `/empresas/` | Método · paso 02 Controlamos | Aplicación focalizada, no fumigación masiva. |
| D3 | C | `/empresas/` | Método · paso 03 Prevenimos | La idea central de la marca: "cerramos el paso". |
| D4 | C | `/empresas/` | Método · paso 04 Registramos | Conecta con la sección Portal. |
| E1 | C | `/hogar/` | Planes · rueda de estaciones, panel Primavera (`.wheel__panel`) | Viñeta circular sobre fondo hueso; no necesita recorte. |
| E2 | C | `/hogar/` | Rueda · panel Verano | |
| E3 | C | `/hogar/` | Rueda · panel Otoño | |
| E4 | C | `/hogar/` | Rueda · panel Invierno | |
| V1 | B | `/` Inicio | Héroe `hero--router` · video en bucle encima de A5, solo en escritorio (≥ 1100 px) | Con `prefers-reduced-motion`, en móvil o con ahorro de datos se ve solo A5. Requiere "sí" explícito. |
| V2 | C | `/empresas/` | Héroe `hero--biz` · video en bucle sobre A4, solo en escritorio | Igual que V1. |
| R1 | A (sin IA) | `/hogar/` y `/empresas/` | Equipo · fotos `.person__ph` (`apps.yaml → equipo`) | **No generar.** Sesión de fotos real: técnico con uniforme y credencial visible, plano medio, fondo liso hueso o muro verde oscuro, luz lateral suave, mismo encuadre para todos. Mientras no haya fotos, `equipo: []` mantiene la grilla oculta. |

### 4.2 Producción en fal y archivo final

Parámetros comunes a todas las imágenes: `num_images: 1`, `output_format: "png"`, `safety_tolerance: "4"`.

| ID | Endpoint | Parámetros fal | Ref. | Intentos | Costo ítem | Archivo final |
|---|---|---|---|---:|---:|---|
| A1 | `fal-ai/nano-banana-2` | `aspect_ratio: "16:9"`, `resolution: "2K"` | — | 2 | US$ 0,24 | `public/og/inicio.jpg` |
| A2 | `fal-ai/nano-banana-2` | `"16:9"`, `"2K"` | — | 2 | US$ 0,24 | `public/og/hogar.jpg` |
| A3 | `fal-ai/nano-banana-2` | `"16:9"`, `"2K"` | — | 2 | US$ 0,24 | `public/og/empresas.jpg` |
| A4 ★ | `fal-ai/nano-banana-2` | `"16:9"`, `"2K"` | — | 3 | US$ 0,36 | `src/assets/img/heroes/empresas.jpg` |
| A5 ★ | `fal-ai/nano-banana-2` | `"16:9"`, `"2K"` | — | 3 | US$ 0,36 | `src/assets/img/heroes/inicio.jpg` |
| B1 ★ | `fal-ai/nano-banana-2` + recorte Bria | `"1:1"`, `"2K"` | — | 3 | US$ 0,38 | `src/assets/img/plagas/rata.png` |
| B2 | `fal-ai/nano-banana-2/edit` + recorte | `"1:1"`, `"2K"` | B1 | 2 | US$ 0,26 | `src/assets/img/plagas/arana.png` |
| B3 | `fal-ai/nano-banana-2/edit` + recorte | `"1:1"`, `"2K"` | B1 | 2 | US$ 0,26 | `src/assets/img/plagas/cucaracha.png` |
| B4 | `fal-ai/nano-banana-2/edit` + recorte | `"1:1"`, `"2K"` | B1 | 2 | US$ 0,26 | `src/assets/img/plagas/hormiga.png` |
| B5 | `fal-ai/nano-banana-2/edit` + recorte | `"1:1"`, `"2K"` | B1 | 2 | US$ 0,26 | `src/assets/img/plagas/avispa.png` |
| B6 | `fal-ai/nano-banana-2/edit` + recorte | `"1:1"`, `"2K"` | B1 | 2 | US$ 0,26 | `src/assets/img/plagas/paloma.png` |
| C1 ★ | `fal-ai/nano-banana-2` | `"3:2"`, `"2K"` | — | 3 | US$ 0,36 | `src/assets/img/industrias/restaurantes.jpg` |
| C2 | `fal-ai/nano-banana-2/edit` | `"3:2"`, `"2K"` | C1 | 2 | US$ 0,24 | `src/assets/img/industrias/condominios.jpg` |
| C3 | `fal-ai/nano-banana-2/edit` | `"3:2"`, `"2K"` | C1 | 2 | US$ 0,24 | `src/assets/img/industrias/bodegas.jpg` |
| C4 | `fal-ai/nano-banana-2/edit` | `"3:2"`, `"2K"` | C1 | 2 | US$ 0,24 | `src/assets/img/industrias/alimentos.jpg` |
| C5 | `fal-ai/nano-banana-2/edit` | `"3:2"`, `"2K"` | C1 | 2 | US$ 0,24 | `src/assets/img/industrias/oficinas.jpg` |
| C6 | `fal-ai/nano-banana-2/edit` | `"3:2"`, `"2K"` | C1 | 2 | US$ 0,24 | `src/assets/img/industrias/clinicas.jpg` |
| D1 ★ | `fal-ai/nano-banana-2` | `"4:3"`, `"2K"` | — | 3 | US$ 0,36 | `src/assets/img/metodo/inspeccionamos.jpg` |
| D2 | `fal-ai/nano-banana-2/edit` | `"4:3"`, `"2K"` | D1 | 2 | US$ 0,24 | `src/assets/img/metodo/controlamos.jpg` |
| D3 | `fal-ai/nano-banana-2/edit` | `"4:3"`, `"2K"` | D1 | 2 | US$ 0,24 | `src/assets/img/metodo/prevenimos.jpg` |
| D4 | `fal-ai/nano-banana-2/edit` | `"4:3"`, `"2K"` | D1 | 2 | US$ 0,24 | `src/assets/img/metodo/registramos.jpg` |
| E1 | `fal-ai/nano-banana-2/edit` | `"1:1"`, `"1K"` | B1 | 2 | US$ 0,16 | `src/assets/img/estaciones/primavera.jpg` |
| E2 | `fal-ai/nano-banana-2/edit` | `"1:1"`, `"1K"` | B1 | 2 | US$ 0,16 | `src/assets/img/estaciones/verano.jpg` |
| E3 | `fal-ai/nano-banana-2/edit` | `"1:1"`, `"1K"` | B1 | 2 | US$ 0,16 | `src/assets/img/estaciones/otono.jpg` |
| E4 | `fal-ai/nano-banana-2/edit` | `"1:1"`, `"1K"` | B1 | 2 | US$ 0,16 | `src/assets/img/estaciones/invierno.jpg` |
| V1 | `alibaba/wan-3.0-prime/image-to-video` (`submit_job`) | `start_image_url`: URL de fal de A5 aprobada, `resolution: "1080p"`, `aspect_ratio: "16:9"`, `duration: 8`, `audio: false` | A5 | 2 | US$ 0,72 | `src/assets/video/inicio.mp4` + `.webm` |
| V2 | `alibaba/wan-3.0-prime/image-to-video` (`submit_job`) | Igual, con A4 | A4 | 2 | US$ 0,72 | `src/assets/video/empresas.mp4` + `.webm` |
| R1 | — | — | — | 0 | US$ 0 | (fotos reales en `public/team/`, cuando existan) |

El recorte de la serie B se hace una sola vez por ítem, sobre la versión aprobada (US$ 0,018 incluido en el costo).
El escalado opcional de A4 y A5 (`fal-ai/recraft/upscale/crisp`, `{"image_url": "..."}`) solo se hace si el usuario lo
pide tras ver el héroe integrado.

### 4.3 Prompts

Cópialos tal cual en el campo `prompt` (en los ítems con referencia, antepón la frase de la sección 1.5).

**A1**
```text
Moody editorial photograph of a quiet, elegant Santiago home interior at dusk, warm low light grazing along a wooden baseboard and a small gap under a door, a single beam of a technician's flashlight entering from the left, shallow depth of field, calm and premium mood, deep forest green (#2a3723) shadows, bone (#e8e5dd) walls, warm tan (#dcbc98) highlights, generous empty space on the left third for a headline, 35mm film look, subtle grain, no people visible, no text, no logos, no watermark
```

**A2**
```text
Warm editorial photograph of a bright, tidy family kitchen in a Chilean house, morning light, a child's drawing on the fridge and a dog bowl on the floor, a gloved hand in dark forest green workwear applying a tiny precise dot of gel bait under the sink cabinet edge, focus on the hand, rest softly blurred, feeling of safety and care, palette of bone (#e8e5dd), warm tan (#dcbc98) and deep green (#2a3723), empty space on the right third, no face, no spraying, no text, no logos, no watermark
```

**A3**
```text
Cinematic photograph of an empty professional stainless steel restaurant kitchen at night after closing, cool dim ambient light with a warm pool of light, a pest control technician seen from behind in dark forest green (#2a3723) workwear, holding a tablet and checking a small black bait station mounted low on the wall, orderly and compliant atmosphere, copper (#a8744a) accents, deep shadows, generous empty space on the left third, no face visible, no text, no logos, no watermark
```

**A4 ★**
```text
Wide cinematic photograph of a large distribution warehouse at night, tall pallet racks fading into darkness, a lone technician far in the mid-ground right seen from behind with a headlamp, the beam cutting through faint haze toward the floor where a row of bait stations lines the wall, very low-key lighting, deep forest green (#151d10 to #2a3723) tones with a single warm tan (#dcbc98) light source, large dark calm area on the left half for headline text, anamorphic film look, fine grain, no face, no text, no logos, no watermark
```

**A5 ★**
```text
Extreme low-angle macro photograph inside a dark elegant living room at night, a narrow flashlight beam sweeping along a wooden floor and baseboard, revealing a hairline gap in the wall, floating dust particles glowing in the beam, almost everything in deep darkness, deep forest green (#151d10) shadows, single warm tan (#dcbc98) beam, minimalist and mysterious, investigative mood, large empty dark area in the upper half, film grain, no people, no insects visible, no text, no logos, no watermark
```

**B1 ★**
```text
Scientific naturalist illustration of a Norway rat (Rattus norvegicus), full body in strict side profile walking left, tail extended, antique copperplate engraving style with fine cross-hatching, sepia ink lines with a muted warm tan (#dcbc98) and copper (#a8744a) watercolor wash, single specimen centered on plain flat bone paper (#e8e5dd), museum specimen plate aesthetic, wide even margins, no shadow on background, no text, no labels, no frame, no watermark
```

**B2**
```text
Scientific naturalist illustration of a Chilean recluse spider (Loxosceles laeta), top-down dorsal view, legs symmetrically spread, violin mark visible on the cephalothorax, antique copperplate engraving with fine cross-hatching, sepia ink lines with muted warm tan (#dcbc98) and copper (#a8744a) wash, single specimen centered on plain flat bone paper (#e8e5dd), museum specimen plate, wide margins, no text, no labels, no frame, no watermark
```

**B3**
```text
Scientific naturalist illustration of a German cockroach (Blattella germanica), top-down dorsal view, antennae long and gracefully curved, two dark parallel stripes on the pronotum, antique copperplate engraving with fine cross-hatching, sepia ink with muted warm tan (#dcbc98) and copper (#a8744a) wash, single specimen centered on plain flat bone paper (#e8e5dd), museum specimen plate, wide margins, no text, no labels, no frame, no watermark
```

**B4**
```text
Scientific naturalist illustration of an Argentine ant (Linepithema humile), large single worker ant in side profile, elbowed antennae, slender waist, plus three tiny ants in a diagonal trail in the lower corner, antique copperplate engraving with fine cross-hatching, sepia ink with muted warm tan (#dcbc98) and copper (#a8744a) wash, centered on plain flat bone paper (#e8e5dd), museum specimen plate, wide margins, no text, no labels, no frame, no watermark
```

**B5**
```text
Scientific naturalist illustration of a German yellowjacket wasp (Vespula germanica), top-down dorsal view with wings spread open and translucent, black and yellow banded abdomen rendered in muted ochre, antique copperplate engraving with fine cross-hatching, sepia ink with warm tan (#dcbc98) and copper (#a8744a) wash, single specimen centered on plain flat bone paper (#e8e5dd), museum specimen plate, wide margins, no text, no labels, no frame, no watermark
```

**B6**
```text
Scientific naturalist illustration of a rock pigeon (Columba livia), full body in side profile perched calmly, detailed feathers with subtle iridescent neck rendered in muted tones, antique copperplate engraving with fine cross-hatching, sepia ink with muted warm tan (#dcbc98) and copper (#a8744a) wash, single bird centered on plain flat bone paper (#e8e5dd), museum specimen plate, wide margins, no text, no labels, no frame, no watermark
```

**C1 ★**
```text
Editorial photograph of a clean professional restaurant kitchen after service, stainless steel counters gleaming under soft overhead light, a technician's gloved hand in dark forest green (#2a3723) sleeve placing a small black tamper-proof bait station under a prep counter, orderly and hygienic, muted palette with bone (#e8e5dd) and warm tan (#dcbc98) light, copper (#a8744a) reflections, shallow depth of field, calm premium mood, no face, no text, no logos, no watermark
```

**C2**
```text
Editorial photograph of a tidy underground residential building parking garage and trash room entrance at dusk, concrete columns, soft fluorescent and warm light mix, a technician seen from behind in dark forest green (#2a3723) workwear inspecting a bait station near the wall with a flashlight, orderly and safe, muted palette with bone (#e8e5dd), warm tan (#dcbc98) and copper (#a8744a) accents, shallow depth of field, no face, no text, no logos, no watermark
```

**C3**
```text
Editorial photograph of a large clean warehouse aisle with tall pallet racks, a row of small black rodent bait stations evenly spaced along the base of the wall with small QR code labels, low warm light, a forklift softly blurred in the background, orderly industrial calm, deep forest green (#2a3723) and bone (#e8e5dd) tones with warm tan (#dcbc98) highlights, shallow depth of field, no people, no readable text, no logos, no watermark
```

**C4**
```text
Editorial photograph of a modern food processing plant corridor, white hygienic panels, stainless equipment, a technician in a white coat over dark forest green (#2a3723) workwear, hairnet and gloves, seen from behind, recording an inspection on a tablet next to an insect light trap glowing softly, strict hygiene and audit-ready mood, muted bone (#e8e5dd) palette with warm tan (#dcbc98) accents, shallow depth of field, no face, no text, no logos, no watermark
```

**C5**
```text
Editorial photograph of an elegant empty office floor at night, city lights through large windows, desks in order, warm desk lamp glow, a technician seen from behind in dark forest green (#2a3723) workwear quietly working near the kitchenette, calm and discreet out-of-hours service, deep green and bone (#e8e5dd) palette with warm tan (#dcbc98) light, shallow depth of field, no face, no text, no logos, no watermark
```

**C6**
```text
Editorial photograph of a calm, spotless clinic corridor at night, soft indirect light, light sage and bone (#e8e5dd) walls, a technician seen from behind in dark forest green (#2a3723) workwear with gloves carrying a small closed equipment case, serene, careful and sterile mood, warm tan (#dcbc98) accent light, shallow depth of field, no patients, no face, no text, no logos, no watermark
```

**D1 ★**
```text
Close-up editorial photograph of a technician's hands in dark forest green (#2a3723) sleeves holding a flashlight and a tablet showing a simple floor plan, inspecting a gap at the base of a wall in a commercial space, beam of warm light, dark moody background, muted bone (#e8e5dd) and copper (#a8744a) tones, shallow depth of field, no face, no readable text, no logos, no watermark
```

**D2**
```text
Close-up editorial photograph at night of a gloved hand applying a precise small amount of gel into a crack behind commercial kitchen equipment, focused targeted treatment, everything else clean and untouched, dark low-key lighting with a single warm tan (#dcbc98) light, deep forest green (#2a3723) shadows, shallow depth of field, no spraying, no fog, no face, no text, no logos, no watermark
```

**D3**
```text
Close-up editorial photograph of gloved hands sealing a gap around a pipe entering a wall with fine steel mesh and sealant, exclusion work, clean precise craftsmanship, warm side light, deep forest green (#2a3723) sleeves, bone (#e8e5dd) wall, copper (#a8744a) pipe, shallow depth of field, no face, no text, no logos, no watermark
```

**D4**
```text
Close-up editorial photograph of a technician's hand scanning a small QR label on a black bait station with a smartphone, the screen glowing softly with an abstract checklist interface, dim commercial space, warm tan (#dcbc98) screen glow, deep forest green (#2a3723) tones, shallow depth of field, no face, no readable text, no logos, no watermark
```

**E1**
```text
Minimal botanical engraving vignette of a spring garden corner in Santiago, blooming jacaranda branch and a small ant trail on a stone, fine copperplate cross-hatching, sepia ink with muted warm tan (#dcbc98) wash, centered on plain bone paper (#e8e5dd), circular composition, generous margins, no text, no frame, no watermark
```

**E2**
```text
Minimal botanical engraving vignette of a summer backyard eave with a small paper wasp nest under the roof edge and a sun-dried grass tuft, fine copperplate cross-hatching, sepia ink with muted warm tan (#dcbc98) wash, centered on plain bone paper (#e8e5dd), circular composition, generous margins, no text, no frame, no watermark
```

**E3**
```text
Minimal botanical engraving vignette of fallen autumn leaves near a small gap at the base of a house wall, a mouse tail just disappearing into the gap, fine copperplate cross-hatching, sepia ink with muted copper (#a8744a) wash, centered on plain bone paper (#e8e5dd), circular composition, generous margins, no text, no frame, no watermark
```

**E4**
```text
Minimal botanical engraving vignette of a winter attic corner with wooden roof beams, insulation and a small closed bait station, light rain on a tiny window, fine copperplate cross-hatching, sepia ink with muted warm tan (#dcbc98) wash, centered on plain bone paper (#e8e5dd), circular composition, generous margins, no text, no frame, no watermark
```

**V1** (movimiento sobre A5)
```text
Slow cinematic camera push-in, the flashlight beam sweeps gently from left to right along the baseboard, dust particles drift slowly through the light, everything else stays still and dark, subtle and calm, seamless loop, no cuts, no people appearing, no text
```

**V2** (movimiento sobre A4)
```text
Very slow lateral dolly to the right, the technician's headlamp beam moves slightly across the warehouse floor, faint haze drifts in the light, racks remain still, low-key and calm, seamless loop, no cuts, no new people, no text
```

---

## 5. Activar cada asset en el sitio

**El código de integración ya está hecho y probado** (22-11-2026, con imágenes de relleno: compila con `npm run build`,
sin errores de consola ni de CSP, en escritorio, móvil y la 404). Mientras un asset no exista, el sitio se ve igual que
hoy (SVG, satén o nada). Para activar uno, basta con dejar el archivo en su ruta y, en los casos que se indican, agregar
el campo `imagen` en el YAML. Si el YAML apunta a un archivo que no existe, el build se detiene con un mensaje claro.

| Ítems | Qué hacer | Se activa en |
|---|---|---|
| A1–A3 (OG) | Dejar los JPG en `public/og/` y agregar en el bloque `seo:` de `src/content/inicio.yaml`, `hogar.yaml` y `empresas.yaml` las dos líneas de abajo | `<head>`: `og:image`, tamaño, texto alternativo y `twitter:card = summary_large_image` |
| A4, A5 (héroes) | Solo dejar el archivo en `src/assets/img/heroes/empresas.jpg` o `inicio.jpg` (se detecta solo) | Capa entre el satén y el velo del héroe |
| V1, V2 (videos) | Solo dejar **los dos** archivos (`.mp4` y `.webm`) en `src/assets/video/` (se detectan solos) | Video encima de la imagen del héroe, solo en escritorio |
| B1–B6 (láminas) | Dejar los PNG en `src/assets/img/plagas/` y agregar `imagen:` en `src/content/apps.yaml → plagas` | Lámina de la vitrina y ficha modal. B4 también aparece en la 404 |
| C1–C6 (industrias) | Dejar los JPG en `src/assets/img/industrias/` y agregar `imagen:` en `apps.yaml → industrias` | Vista previa que sigue al cursor (solo con mouse) |
| D1–D4 (método) | Dejar los JPG en `src/assets/img/metodo/` y agregar `imagen:` en `src/content/empresas.yaml → metodo.pasos` | Fondo de cada tarjeta del método |
| E1–E4 (estaciones) | Dejar los JPG en `src/assets/img/estaciones/` y agregar `imagen:` en `apps.yaml → estaciones` | Viñeta circular en cada panel de la rueda |

**Líneas exactas para los YAML**

OG, dentro de `seo:` (después de `descripcion:`), en cada archivo:

```yaml
# src/content/inicio.yaml
  imagen: "/og/inicio.jpg"
  imagenAlt: "Haz de luz de una linterna sobre el zócalo de una casa en penumbra"
# src/content/hogar.yaml
  imagen: "/og/hogar.jpg"
  imagenAlt: "Mano con guante aplicando un punto de gel bajo un mueble de cocina"
# src/content/empresas.yaml
  imagen: "/og/empresas.jpg"
  imagenAlt: "Técnico revisando una estación de control en una cocina industrial de noche"
```

Plagas (`apps.yaml`), una línea `    imagen: …` debajo de cada `  - dibujo: …` (la N.º 07, `dibujo: unknown`, no lleva):
`rat → plagas/rata.png`, `spider → plagas/arana.png`, `roach → plagas/cucaracha.png`, `ant → plagas/hormiga.png`,
`wasp → plagas/avispa.png`, `bird → plagas/paloma.png`.

Industrias (`apps.yaml`, cada fila es un mapa en una línea): agrega `, imagen: industrias/<archivo>.jpg` antes de la `}`
final. Por orden: `restaurantes`, `condominios`, `bodegas`, `alimentos`, `oficinas`, `clinicas`.

Estaciones (`apps.yaml`), una línea `    imagen: …` debajo de cada `  - nombre: "…"`: `primavera`, `verano`, `otono`,
`invierno` (`estaciones/<archivo>.jpg`).

Método (`empresas.yaml → metodo.pasos`, mapas en una línea): agrega `, imagen: metodo/<archivo>.jpg` antes de la `}`.
Por orden: `inspeccionamos`, `controlamos`, `prevenimos`, `registramos`.

**Dónde está el código, por si hay que ajustar algo**

- `src/lib/img.ts`: resuelve las imágenes por nombre (`img()`), y detecta héroes (`heroImg()`) y videos (`heroVideo()`).
- `src/lib/content.ts`: campo `imagen` en el esquema.
- `src/layouts/Base.astro`: etiquetas Open Graph.
- `src/pages/index.astro`, `empresas.astro`, `hogar.astro`, `404.astro`: dónde se dibuja cada imagen.
- `src/scripts/core.js` (`heroVideo`): reproduce el video solo con ventana ≥ 1100 px, sin movimiento reducido y sin
  ahorro de datos. `src/scripts/empresas.js`: vista previa de industrias.
- `src/styles/demeter.css`, bloque final "Imágenes y videos generados": opacidades y tamaños. Los valores iniciales
  son `.hero__photo--inicio{opacity:.45; mix-blend-mode:screen}`, `.hero__photo--biz{opacity:.9}` y
  `.hstep__img{opacity:.38; mix-blend-mode:luminosity}`. Ajústalos mirando la página con las imágenes reales: el texto
  debe leerse sin esfuerzo y el escáner del plano de Inicio debe seguir siendo protagonista.

---

## 6. Verificación antes de cerrar

1. `npm run build` termina sin errores (incluye `astro check` y la validación de los YAML).
2. Con el servidor de vista previa (`npm run preview`, o el de desarrollo), revisa `/`, `/hogar/`, `/empresas/` y una
   ruta inexistente para la 404:
   - No hay errores en la consola, en especial violaciones de CSP o de Trusted Types.
   - Cada imagen y video carga desde el propio sitio (`/_astro/…` u `/og/…`), nunca desde `fal.media`.
   - En el HTML de cada página está el `og:image` con URL absoluta y `twitter:card` = `summary_large_image`.
   - En ancho de móvil (375 px) y con `prefers-reduced-motion: reduce`, los héroes muestran solo la imagen y la vista
     previa de industrias no aparece.
   - Los textos de los héroes se leen bien sobre la imagen.
3. Toma capturas de los héroes, la vitrina de plagas, una fila de industrias con la vista previa, el método, la rueda y
   la 404, y muéstralas al usuario (punto de control 5).
4. Cierra `assets-src/registro.md` con el gasto total real y la lista de lo que quedó sin generar.

---

## 7. Orden de producción

No hay cuota diaria en fal: el orden lo marcan las dependencias (cada ★ antes de su serie) y la prioridad.

| Fase | Ítems | Depende de | Costo estimado |
|---|---|---|---:|
| 0 · Prueba | A5★, primer intento | — | US$ 0,12 |
| 1 · Prioridad A | A5★ (resto de intentos), A4★, A1, A2, A3 | — | US$ 1,32 |
| 2 · Plagas | B1★ → B2–B6, recortes, activación (sección 5) | B1 aprobada | US$ 1,67 |
| 3 · Industrias | C1★ → C2–C6, activación (sección 5) | C1 aprobada | US$ 1,56 |
| 4 · Activación A | OG y héroes (sección 5) | Fase 1 | US$ 0 |
| 5 · Opcionales (C) | D1★ → D2–D4, E1–E4 | D1 y B1 aprobadas | US$ 1,72 |
| 6 · Videos | V1, luego V2 | A5 y A4 aprobadas + "sí" del usuario | US$ 1,44 |
| 7 · Verificación | Sección 6 | Todo lo anterior | US$ 0 |

Cada fase termina con su punto de control. Si el usuario solo autoriza la prioridad A, el trabajo termina en las fases
0, 1, 4 y 7. Las fases suman US$ 7,83; el escalado opcional de A4 y A5 (US$ 0,008) va aparte, solo si se pide.
