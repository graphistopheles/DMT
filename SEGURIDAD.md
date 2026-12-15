# Seguridad · DEMETER en AstroJS

Revisión hecha durante la migración (8 de noviembre de 2026) y auditada por un árbitro adversario
(`REVISION-ARBITRO.md`, con la resolución de cada hallazgo al final). Se separa lo que **ya quedó resuelto**
de lo que **necesita una decisión o autorización tuya** antes de publicar.

## ✅ Resuelto en el código

| # | Riesgo | Qué se hizo |
|---|---|---|
| 1 | XSS por inyección de scripts | **Content Security Policy** estricta generada por Astro (`security.csp`): solo scripts propios (`'self'`) y dos scripts en línea autorizados por hash SHA‑256; sin `unsafe-inline` ni `unsafe-eval` para scripts. `object-src 'none'`, `base-uri 'self'`, `frame-src 'none'`, `form-action 'self'`, `upgrade-insecure-requests`. `connect-src` solo permite el propio sitio y, si existe, el origen del endpoint de formularios. |
| 2 | XSS basado en DOM | Se eliminó **todo uso de `innerHTML`** del JavaScript. Los nodos dinámicos se crean con la API del DOM y los textos con `textContent`. Con eso se activó **Trusted Types** (`require-trusted-types-for 'script'`): el navegador bloquea cualquier intento futuro de inyectar HTML como string. Probado sin violaciones en todas las páginas. |
| 3 | Contenido editable con código malicioso | El HTML se genera en el build y Astro escapa todo. Los YAML solo admiten un formato mínimo (`**negrita**`, `[enlace](url)`, `{dato}`) y las URL pasan por una lista blanca (`/ruta`, `#ancla`, `https://`, `mailto:`, `tel:`); `javascript:` o `data:` detienen el build. |
| 4 | Ruptura del JSON incrustado (`</script>`) | Los datos que lee el navegador se serializan escapando `<`, `>`, `&`, U+2028 y U+2029. |
| 5 | Clickjacking, sniffing, fugas de referer | Cabeceras generadas en cada build (`dist/_headers` y `dist/headers.json`): `frame-ancestors 'none'` + `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictiva, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Strict-Transport-Security`. |
| 6 | Tabnabbing | Enlaces externos con `rel="noopener noreferrer"`; `window.open(..., 'noopener,noreferrer')`. |
| 7 | Spam y abuso de formularios | Campo trampa (honeypot `_gotcha`, compatible con Formspree), tiempo mínimo de 3 s en la página antes de enviar, `maxlength` en todos los campos, validación de tipo y tamaño de archivo, timeout de 20 s, envío sin cookies (`credentials: 'omit'`), endpoint obligatoriamente `https://`. |
| 8 | Privacidad de fotos | Antes de enviarlas, las fotos se re‑dibujan en el navegador: se eliminan los **metadatos EXIF (GPS, modelo de teléfono)** y se reducen a 2000 px. |
| 9 | Dependencias vulnerables | `npm audit`: **0 vulnerabilidades**. Se reemplazó `js-yaml 4.1.0` (con CVE) por 5.5.0. Versiones exactas y `package-lock.json`. GSAP y Lenis ahora vienen de npm (antes eran archivos copiados sin control de versión). |
| 10 | Terceros | Sin CDNs, sin trackers, fuentes alojadas en el propio sitio. Nada se carga de otro dominio. |
| 11 | Exposición de herramientas | Barra de desarrollo de Astro desactivada; `.env` excluido de git; la carpeta `legacy/` no se publica. |
| 12 | Contenido mal editado | Validación estricta de los YAML: textos vacíos, mensajes de error faltantes, enlaces inseguros (incluido el truco `/\dominio`), cruces entre listas y fotos externas detienen el build. |
| 13 | Robustez sin JavaScript | El contenido llega completo en el HTML; si el script principal falla, el preloader se retira solo por CSS a los 6 s. |

## ⚠️ Pendiente: requiere tu decisión o autorización

Ordenado por prioridad.

1. **Elegir hosting y aplicar las cabeceras HTTP.** La CSP ya viaja en una etiqueta `<meta>`, pero
   `frame-ancestors`, HSTS y el resto de cabeceras **solo funcionan como cabecera HTTP**.
   - Netlify o Cloudflare Pages: `dist/_headers` se aplica solo.
   - Vercel, Nginx, Apache u otro: hay que trasladar `dist/headers.json` a su configuración (te lo
     preparo apenas definas el hosting).
2. **Endpoint de formularios y protección del lado del servidor.** El navegador nunca es una barrera
   de seguridad: el servicio que reciba los formularios debe validar de nuevo los campos, limitar la
   frecuencia por IP, revisar los adjuntos (tipo real y antivirus) y no reenviarlos como ejecutables.
   Con Netlify Forms (configuración actual), el honeypot `_gotcha` ya está declarado (`netlify-honeypot`)
   y Netlify filtra spam; si eliges Formspree/Getform, activa su filtro de spam y el honeypot `_gotcha`.
3. **CAPTCHA (opcional).** Si llega spam pese al honeypot, se puede sumar Cloudflare Turnstile o
   hCaptcha. Implica cargar un script de terceros, ampliar la CSP y mencionarlo en la política de
   privacidad, por eso no lo activé sin tu visto bueno.
4. **Datos provisorios.** `negocio.yaml` aún tiene `XXXX` en resolución SEREMI, teléfono, WhatsApp,
   RUT, precio y años de equipo. Con el WhatsApp provisorio los enlaces apuntan a `wa.me/569`, que
   no funciona. `npm run build` lo advierte y `npm run build:produccion` se niega a generar el sitio.
5. **Política de privacidad.** Sigue siendo **borrador** (Ley 19.628 / Ley 21.719): requiere revisión
   legal. Agregué una frase que describe la limpieza de metadatos de las fotos; confírmala.
6. **HSTS `preload`.** Dejé HSTS de 1 año sin `preload`. Inscribir el dominio en la lista de precarga
   de los navegadores es difícil de revertir: decisión del dueño del dominio.
7. **Dominio definitivo.** Hosting: Netlify (`netlify.toml`). Las URL canónicas, Open Graph y el sitemap
   usan `https://www.demeterpest.cl`; en las versiones de prueba de Netlify (rama `staging` y deploy previews)
   se usa su propia URL y se agrega `noindex`. `PUBLIC_SITE_URL` tiene prioridad sobre ambos.
   El correo `contacto@demeter.cl` de `negocio.yaml` sigue siendo provisorio.
8. **Monitoreo de la CSP.** Se puede agregar `report-to` para recibir avisos de bloqueos en producción;
   necesita un servicio receptor (por ejemplo report-uri.com o el propio endpoint).
9. **`style-src-attr 'unsafe-inline'`.** Se mantiene para las posiciones de puntos en planos y mapa
   (atributos `style=""`). El riesgo es bajo (no permite ejecutar código); eliminarlo exige pasar esas
   posiciones a clases CSS, cambio de diseño que conviene hacer junto con la iteración de assets.
10. **`/.well-known/security.txt`.** Recomendado para recibir reportes de vulnerabilidades; necesita un
    correo de contacto de seguridad y una fecha de expiración.
