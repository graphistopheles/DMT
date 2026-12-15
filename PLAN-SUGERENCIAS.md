# Plan de cambios · Listado de sugerencias de contenido

Rama: `contenido/sugerencias-cliente` (creada desde `staging`).
Fuente: «Listado de sugerencias de contenido-1.docx».

Recordatorio técnico: los textos viven en `src/content/*.yaml` (validados en `src/lib/content.ts`).
Los scripts no pueden usar `innerHTML` (CSP con Trusted Types). Cada campo nuevo de un formulario
hay que declararlo también en `src/components/NetlifyForms.astro`, o Netlify lo descarta.

---

## 1. Listado de cambios (sugerencia → dónde se toca)

| # | Sugerencia | Estado actual | Archivos |
|---|---|---|---|
| 1 | Razón social **DEMÉTER SPA** | `razonSocial: "Razón social"` (provisorio) | `negocio.yaml` |
| 2 | RUT **78.521.446-3** | `rut: "XX.XXX.XXX-X"` | `negocio.yaml` |
| 3 | Experiencia del equipo: **más de 15 años** | `aniosEquipo: "X"`; el texto dice «con {aniosEquipo} años» | `negocio.yaml`, `hogar.yaml`, `empresas.yaml` (equipo.conEquipo) |
| 4 | Sin dirección física | `direccion: ""`: ya no se muestra (pie, privacidad, schema) | Sin cambios; se verifica |
| 5 | «Hogar» → «Casa» | Botón de cabecera «Hogar», «Ir a Hogar», «Entrar a Hogar», cursor «Hogar», enlace del condominio, «servicio Hogar», «Cotizador de Hogar», asunto «Cotización Hogar», schema «para el hogar» / «Familias y hogares» | `sitio.yaml`, `inicio.yaml`, `hogar.yaml`, `privacidad.yaml`, `lib/schema.ts` |
| 6 | Quitar la promesa de la póliza de RC | Sello «Seguro · RC por {seguroRcUF} UF», FAQ de Empresas sobre el seguro, documento «Póliza de RC» de la carpeta, «Cinco respaldos» en Inicio | `apps.yaml` (sellos, carpeta), `empresas.yaml` (FAQ), `inicio.yaml` (respaldo.titulo → «Cuatro respaldos…»), `negocio.yaml` + `content.ts` (quitar `seguroRcUF` de REQUIRED) |
| 7 | «Cotizar mi visita» → «Cotizar» | heroe.cta, plagas.ctaBoton, plagas.fichaCotizar, pie.cta | `hogar.yaml` |
| 8 | Visita de control: «Cotiza nuestro servicio» | Botón común «Cotizar este plan» para los 3 planes | `hogar.yaml` (botón por plan), `hogar.astro` |
| 9 | Plan Parcela: «Agenda tu visita» (plan personalizado) | Igual que el anterior | `hogar.yaml`, `hogar.astro` |
| 10 | Fotos de vehículos junto a los perfiles de aplicadores (cuando existan) | No existe | `apps.yaml` (`vehiculos: []`, oculto mientras esté vacío), `Team.astro`, CSS |
| 11 | Cotizador → «Contáctate con nosotros»: después de la encuesta llama una ejecutiva | Título «Cotiza en 2 minutos», etiqueta «Cotizador», «un técnico te contactará» | `hogar.yaml` (cotizador, plagas.ctaTitulo, preguntas «¿Cuánto cuesta?», nav `cta`), `sitio.yaml` |
| 12 | Con el Plan Parcela no se puede elegir otro ítem en el cotizador | Se puede elegir cualquier lugar o plaga | `hogar.js` (estado del plan → bloquea opciones), `hogar.astro` |
| 13 | Quitar la promesa de ir el mismo día | Mapa con «Visita el mismo día» / «programada», optgroup del selector, notas del héroe (Inicio y Hogar), prueba de cobertura, FAQ «¿Pueden venir hoy?», cotizador `comunaOkMismoDia`, `horaCorteMismoDia` | `sitio.yaml`, `inicio.yaml`, `hogar.yaml`, `apps.yaml`, `Coverage.astro`, `ComunaSelect.astro`, `hogar.js`, `core.js`, `Base.astro`, `content.ts` |
| 14 | Buscador con todas las comunas de Santiago y «Otro» que pida escribir la comuna | 36 comunas (Gran Santiago); «Mi comuna está fuera…» pide un correo para avisar | `apps.yaml` (se suman las 17 comunas restantes de la RM: 52 en total), `ComunaSelect.astro`, `combo.js`, `hogar.js`, `NetlifyForms.astro` |
| 15 | «¿Cómo te contactamos?»: texto opcional de máx. 500 caracteres junto al adjunto | Solo nombre, celular y foto | `hogar.astro` (textarea), `hogar.js`, `hogar.yaml`, `NetlifyForms.astro`, `privacidad.yaml` |
| 16 | Quitar «Quién entra a tu casa» y pasarlo a FAQ | Sección `#equipo` en Hogar con grilla del equipo, certificado y garantía | `hogar.astro` (se quita la sección), `hogar.yaml` (FAQ nueva: «Una vez agendada la visita te enviamos al correo, junto con la confirmación de la hora, la identificación y las credenciales del profesional a cargo») |
| 17 | «Contacto de emergencias 24/7 para contratos» solo en el pie; quitar «Emergencias 24/7» de la franja superior | Franja de Empresas: «Emergencias 24/7 con contrato» | `sitio.yaml` (franja.horarioEmpresas → horario; pie.contratos / contratosValor) |
| 18 | Horario **lun a vie, 10:00 a 19:00** | «lun a sáb, 8:00 a 20:00» | `negocio.yaml` |
| 19 | Empresas: «Otra» en «Tipo de instalación» abre un campo para especificar | Solo `<select>` | `empresas.astro`, `empresas.js`, `empresas.yaml`, `NetlifyForms.astro` |
| 20 | Empresas: texto opcional de máx. 500 caracteres junto al adjunto | No existe | `empresas.astro`, `empresas.js`, `empresas.yaml`, `NetlifyForms.astro`, `privacidad.yaml` |

---

## 2. Plan de modificaciones (orden propuesto, un commit por bloque)

### Bloque A · Datos de negocio (sin riesgo)
1. `negocio.yaml`: razón social, RUT, horario, `aniosEquipo: "15"`.
2. Textos de equipo: «con más de {aniosEquipo} años».
3. Verificar que no queden avisos de dato provisorio (salvo `precioDesde`, pendiente).

### Bloque B · Terminología y llamados a la acción
4. «Hogar» → «Casa» en todos los textos visibles y en el schema (ver punto 5).
5. «Cotizar mi visita» → «Cotizar».
6. Botón por plan: se agrega `boton` a cada ítem de `planes.lista` (Visita de control: «Cotiza nuestro servicio»; 4 Estaciones: «Cotizar este plan»; Parcela: «Agenda tu visita»). `hogar.astro` usa `pl.boton ?? c.planes.boton`.
7. Cotizador → «Contáctate con nosotros»: título, etiqueta, CTA de la cabecera, textos de confirmación («nuestra ejecutiva te contactará…»).

### Bloque C · Promesas que se retiran
8. Póliza de RC: quitar sello, FAQ y documento de la carpeta; «Cuatro respaldos»; `seguroRcUF` deja de ser obligatorio.
9. Visita el mismo día: el mapa muestra una sola categoría («Comunas que atendemos»); el selector agrupa sin «mismo día»; se reescriben las notas, la prueba de cobertura, la FAQ «¿Pueden venir hoy?» («Coordinamos el primer horario disponible; la fecha depende de la evaluación») y `comunaOk`. Se quita `horaCorteMismoDia` de los datos obligatorios. **Se mantiene** «certificado digital el mismo día» (es otra promesa; confirmar).
10. Franja superior de Empresas: horario de atención en vez de «Emergencias 24/7». Pie: «Contacto de emergencias 24/7 para contratos».

### Bloque D · Formularios
11. Comunas: lista completa de la RM (52); la opción «Otra comuna» muestra un campo de texto («¿Desde qué comuna nos contactas?») en vez del aviso de cobertura con correo.
12. Cotizador paso 4: `<textarea maxlength="500">` opcional con contador de caracteres, junto a la foto. Se incluye en el mensaje (WhatsApp, correo, Netlify).
13. Plan Parcela: al elegirlo, el paso 1 queda fijo en «Casa con terreno o parcela» y las demás opciones se desactivan; se libera al quitar el plan o restablecer el formulario.
14. Empresas: «Otra» en tipo de instalación muestra un campo obligatorio para especificar; textarea opcional de 500 caracteres junto al adjunto.
15. `NetlifyForms.astro`: declarar los campos nuevos (comuna escrita, mensaje, tipo especificado). `privacidad.yaml`: sumar los campos nuevos a la lista de datos recogidos.

### Bloque E · Estructura de Hogar
16. Quitar la sección «Quién entra a tu casa» y agregar la FAQ equivalente. La garantía ya aparece en pruebas y FAQ; el certificado, en el método.
17. Preparar `vehiculos: []` en `apps.yaml` y mostrarlos junto al equipo (en Empresas, que conserva la sección) cuando tengan fotos.

### Bloque F · Verificación
18. `npm run build` (astro check + build) sin errores ni avisos de datos provisorios.
19. Revisión en el navegador: Inicio, Casa y Empresas en escritorio y móvil; probar el cotizador completo (incluido Plan Parcela y «Otra comuna») y el formulario de Empresas con «Otra».
20. Buscar restos: `grep -ri "mismo día\|hogar\|póliza\|24/7\|cotizar mi"` en `src/`.

---

## 3. Decisiones (respondidas)

1. URL: `/hogar/` pasa a `/casa/` con redirección 301 en `netlify.toml`. Los nombres internos (`hogar.yaml`, `hogar.js`, la página `hogar` en el código y el formulario de Netlify `cotizacion-hogar`) no cambian, para no separar el historial de solicitudes.
2. Plan Parcela: solo se fija el lugar («Casa con terreno o parcela»). La pregunta de plagas sigue igual.
3. Comunas: las 52 de la Región Metropolitana.
4. Se retiran también «respuesta en menos de 20 minutos», «te llamamos en 15 minutos» y «certificado el mismo día». Los plazos de Empresas (propuesta en 48 h, respuesta en 24 h y SLA de 2 h / 24 h) se mantienen.
5. «Precio desde» (`precioDesde`) queda pendiente: el build lo sigue avisando como dato provisorio.

## 4. Avance

- [x] Bloque A · Datos de negocio
- [x] Bloque B · Casa, `/casa/` con redirección y llamados a la acción
- [x] Bloque C · Promesas retiradas (póliza, mismo día, plazos de Casa, 24/7 arriba) y las 52 comunas de la RM en los selectores
- [x] Bloque D · Formularios («Otra comuna» con texto, textos de 500 caracteres, Plan Parcela, «Otra» instalación). Se retira el aviso de cobertura por correo: «Otra comuna» ahora deja escribirla y seguir.
- [x] Bloque E · «Quién entra a tu casa» pasa a pregunta frecuente; `vehiculos: []` en `apps.yaml` (se muestran junto al equipo de Empresas cuando tengan fotos)
- [x] Bloque F · Build sin errores y prueba de ambos formularios en la vista previa (envío simulado)
