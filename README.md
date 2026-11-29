# DEMETER Pest Management · Web en AstroJS

Sitio estático generado con **Astro 7**. Todo el contenido se edita en archivos YAML; las mini apps
(lupa, vitrina de plagas, rueda de estaciones, cotizador, mapa, carpeta, reporte) leen sus datos de ahí.

## Comandos

```bash
npm install          # una vez
npm run dev          # servidor local con recarga en http://localhost:4321
npm run build        # verifica tipos y genera el sitio en dist/ (advierte si hay datos provisorios)
npm run build:produccion  # igual, pero SE DETIENE si quedan datos provisorios: úsalo para publicar
npm run preview      # sirve dist/ para revisarlo como en producción
```

## Dónde se edita cada cosa

Todo está en `src/content/`. No hace falta tocar código para cambiar textos o números.

| Archivo | Qué contiene |
|---|---|
| `negocio.yaml` | Teléfono, WhatsApp, correo, horario, tiempos de respuesta, garantía, SLA, RUT, dirección, **enlaces** (portal, Google, PDFs) y **endpoint de formularios**. |
| `apps.yaml` | Datos de las mini apps: sellos, comunas y mapa, plagas (fichas), cotizador, estaciones, hallazgos de la lupa, industrias, programas, carpeta de acreditaciones, reporte de ejemplo, equipo y productos. |
| `sitio.yaml` | Textos comunes: cabecera, menú, pie, barra móvil, bloque de cobertura, mensajes de formularios, página 404. |
| `inicio.yaml` · `hogar.yaml` · `empresas.yaml` · `privacidad.yaml` | Copy y SEO de cada página. |

### Formato dentro de los textos

- `{telefono}`, `{garantiaDias}`… → inserta un dato de `negocio.yaml` (se actualiza en todo el sitio).
- `**texto**` → negrita.
- `[texto](/hogar/)` → enlace. Se aceptan rutas del sitio, `#ancla`, `https://`, `mailto:` y `tel:`.
  Cualquier otra cosa (por ejemplo `javascript:`) se descarta.
- `titulo` + `tituloGris` → la segunda parte del titular se muestra en gris.

### Validación automática

Al hacer `npm run build`, cada YAML se valida. Si falta un campo, hay un número fuera de rango o un
enlace no permitido, el build se detiene e indica **archivo y campo**. Los datos provisorios
(con `XXXX` o `X`) generan una advertencia en la consola del build.

### Listas que se ocultan solas

- `equipo: []` → no se muestra la grilla de personas (aparece el texto alternativo).
- `productos: []` → no se muestra el desplegable "Qué productos usamos".
- Enlaces vacíos en `negocio.yaml` → el enlace no aparece. `reporte` vacío lleva al reporte interactivo.

### Formularios

- Sin `formularios.endpoint`: el cotizador y la evaluación terminan en un aviso con el mensaje ya
  redactado para enviarlo por WhatsApp o correo (no se finge un envío), y el bloque urgente muestra
  un botón para llamar.
- Con endpoint (`https://…`, por ejemplo Formspree): se envía por POST, se agrega a la CSP
  automáticamente y aparece el formulario "Déjanos tu número y te llamamos".
  También puede definirse con la variable `PUBLIC_FORM_ENDPOINT` (ver `.env.example`).
- Con `endpoint: "netlify"` (configuración actual): Netlify Forms recibe las solicitudes en el propio
  sitio, con adjuntos (máx. 8 MB por envío). `src/components/NetlifyForms.astro` declara los formularios
  ocultos que Netlify detecta al publicar. Para recibirlas por correo, en el panel de Netlify:
  1. **Forms → Enable form detection** (una sola vez) y volver a desplegar.
  2. **Site configuration → Notifications → Emails and webhooks → Form submission notifications →
     Add notification → Email notification**, "Any form", con `contacto@demeterpest.cl`.
  3. Revisar las solicitudes y el spam en **Forms**. En local (`astro preview`) el envío falla porque
     Netlify no está presente: se prueba en la versión de staging.

## Estructura

```
src/
├── content/        ← TEXTOS Y DATOS EDITABLES (YAML)
├── lib/            content.ts (carga + validación), rich.ts (formato seguro), geo.ts (mapa, rueda, ilustraciones)
├── components/     piezas compartidas (sellos, FAQ, cobertura, equipo, sprite de íconos…)
├── layouts/        Base.astro (cabecera, menú, pie, CSP, datos para el navegador)
├── pages/          index, hogar, empresas, privacidad, 404
├── scripts/        comportamiento en el navegador (core.js, hogar.js, empresas.js)
├── styles/         demeter.css
└── assets/fonts/   Cabin (woff2, con hash para caché inmutable)
integrations/       genera cabeceras HTTP de seguridad, robots.txt y sitemap.xml en cada build
public/             favicon y logos
legacy/             web estática original (referencia; no se publica)
```

## Publicación

`dist/` es un sitio 100 % estático. Incluye `dist/_headers` (cabeceras de seguridad y caché para
Netlify o Cloudflare Pages) y `dist/headers.json` (las mismas reglas para trasladarlas a otro hosting).
Configura `PUBLIC_SITE_URL` con el dominio definitivo antes del build. Ver `SEGURIDAD.md`.

## Accesibilidad y movimiento

Se mantienen las mismas garantías de la versión original: `prefers-reduced-motion` (sin satén animado,
scroll suave ni preloader), navegación completa con teclado (lupa, rueda y carpeta con flechas,
Inicio/Fin), foco atrapado en modal y menú, errores anunciados a lectores de pantalla y red de
seguridad que muestra el contenido a los 6 segundos si una animación no termina.
Además, ahora el contenido llega completo en el HTML: el sitio se lee aunque JavaScript falle.
