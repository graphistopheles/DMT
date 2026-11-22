# DEMETER Pest Management · Landing v2

Sitio estático. Funciona **abriendo `index.html` directamente** en cualquier navegador moderno (doble clic), sin servidor, sin conexión y sin CDN.

## Páginas

| Archivo | Rol |
|---|---|
| `index.html` | Enrutador: presenta la marca y deriva a Hogar o a Empresas y comunidades. |
| `hogar.html` | Vista para casas y departamentos. Cotizador de 4 pasos. |
| `empresas.html` | Vista para empresas, condominios y comunidades. Formulario de evaluación técnica. |
| `privacidad.html` | Política de privacidad (**borrador**: revisar con asesoría legal antes de publicar). |

## Estructura

```
demeter-v2/
├── index.html · hogar.html · empresas.html · privacidad.html
├── css/demeter.css          estilos (tokens de color, tipografía, componentes)
├── js/config.js             DATOS DE NEGOCIO, ENLACES Y TEXTOS DE LISTAS (editar aquí)
├── js/core.js               motor compartido: satén WebGL, transiciones, cursor, mapa, modales, envío
├── js/hogar.js              lupa de inspección, especímenes, rueda de estaciones, cotizador
├── js/empresas.js           industrias, método, carpeta de acreditaciones, portal, formulario
├── js/vendor/               GSAP 3.12.5, ScrollTrigger, Lenis 1.1.13 (licencias propias)
├── fonts/                   Cabin (variable 400–700, normal e itálica) · SIL Open Font License
└── assets/                  logotipo e isotipo en SVG
```

## Antes de publicar (todo en `js/config.js`)

1. **Datos provisorios** en `P`: `resolucionSeremi`, `telefono`, `whatsapp`, `correo`, `aniosEquipo`, `precioDesde`, `seguroRcUF` (confirmar con la póliza), `razonSocial`, `rut`, `direccion`, `fechaPrivacidad`.
2. **Formularios**: pon en `ENDPOINT` la URL que recibirá las solicitudes por POST (Formspree, Getform, tu CRM). Mientras esté vacío, el sitio **no finge envíos**: al terminar el cotizador o la solicitud de Empresas abre un aviso con el mensaje ya redactado para enviarlo por WhatsApp o correo, y el bloque de urgencia muestra un botón para llamar directamente.
3. **Enlaces** en `LINKS`: portal de clientes, ficha de Google, términos, trabaja con nosotros, reporte de ejemplo y carpeta de acreditaciones (PDF en `assets/`). **Si un enlace queda vacío, no se muestra**; el "reporte de ejemplo" lleva entonces al reporte interactivo de la página de Empresas.
4. **Equipo** en `TEAM`: `[nombre, especialidad, foto]`. Mientras esté vacío, la grilla de personas no aparece y se muestra un texto alternativo.
5. **Productos** en `PRODUCTOS`. Mientras esté vacío, el desplegable "Qué productos usamos" no aparece.
6. Revisa la cobertura (`COMUNAS`, `COMUNAS_RESTO`): hoy declara las 35 comunas del Gran Santiago, con visita el mismo día en el sector oriente.

## Editar el HTML

Las páginas se generan desde `../src/` (parciales compartidos de cabecera, pie, cobertura, plano e íconos):

```
node src/build.mjs
```

Si prefieres editar los HTML a mano, hazlo directamente en esta carpeta; solo recuerda que un nuevo build los sobrescribe.

## Accesibilidad y movimiento

- Respeta `prefers-reduced-motion`: sin satén animado, sin scroll suave, sin preloader ni escáner.
- Navegable con teclado: lupa (botones 1–5 y "Pausar recorrido"), rueda de estaciones y carpeta (flechas), comunas (lista de botones), modal y menú con foco atrapado y Escape.
- Errores de formulario junto a cada campo y un resumen anunciado una sola vez a lectores de pantalla.
- Si alguna animación no llega a completarse, una red de seguridad muestra el contenido a los 6 segundos.
