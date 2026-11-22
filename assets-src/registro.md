# Registro de generación de assets

Tope de gasto confirmado por el usuario: **US$ 15** (el doc decía 9). Prioridades: **A + B**.

| ID | intento | endpoint | request_id | seed | costo US$ (est.) | resultado |
|---|---|---|---|---|---:|---|
| A5★ | 1 | fal-ai/nano-banana-2 (16:9, 2K) | 01a2041a-d86d-7672-acaf-2a9d7f3333a4 | n/d | 0,12 | descartado: la grieta no se distingue |
| A5★ | 2 | fal-ai/nano-banana-2 (16:9, 2K); prompt ajustado: "revealing a clearly visible hairline crack in the wall just above the baseboard, the crack is sharp and in focus" (en vez de "hairline gap") | 01a2041c-6743-7042-808c-dd7c73a00980 | n/d | 0,12 | APROBADO (assets-src/fal/A5.png) |
| A4★ | 1 | fal-ai/nano-banana-2 (16:9, 2K) | 01a2041d-6cf6-7d61-a033-451f8053dae3 | n/d | 0,12 | APROBADO (assets-src/fal/A4.png) |
| A1 | 1 | fal-ai/nano-banana-2 (16:9, 2K) | 01a2041e-9275-7d01-ac86-f435c544cb90 | n/d | 0,12 | APROBADO (assets-src/fal/A1.png) |
| A2 | 1 | fal-ai/nano-banana-2 (16:9, 2K) | 01a2041e-f088-7d43-b40f-8d9e882070a9 | n/d | 0,12 | APROBADO (assets-src/fal/A2.png) |
| A3 | 1 | fal-ai/nano-banana-2 (16:9, 2K) | 01a2041f-30b0-7803-a60d-a8ba869184bc | n/d | 0,12 | APROBADO (assets-src/fal/A3.png) |
| B1★ | 1 | fal-ai/nano-banana-2 (1:1, 2K) | 01a20423-0e62-7ee1-876a-8fd0c8ba029c | n/d | 0,12 | APROBADO (assets-src/fal/B1.png) |
| B1★ recorte | 1 | fal-ai/bria/background/remove | 01a20424-4626-79d0-9f46-b7901a1f68fa | n/d | 0,018 | OK, limpio (assets-src/fal/B1-recorte.png) |
| B2 | 1 | fal-ai/nano-banana-2/edit (1:1, 2K, ref. B1) | 01a20424-5b1f-7c71-a2a5-c089288d20e8 | n/d | 0,12 | APROBADO (assets-src/fal/B2.png) |
| B3 | 1 | fal-ai/nano-banana-2/edit (1:1, 2K, ref. B1) | 01a20424-b96d-7c61-b6a9-69b027d270a0 | n/d | 0,12 | APROBADO (assets-src/fal/B3.png) |
| B4 | 1 | fal-ai/nano-banana-2/edit (1:1, 2K, ref. B1) | 01a20425-176d-75c2-beb2-46e8ac487807 | n/d | 0,12 | APROBADO (assets-src/fal/B4.png) |
| B5 | 1 | fal-ai/nano-banana-2/edit (1:1, 2K, ref. B1) | 01a20425-70d7-79a0-a14e-5fd699c314f2 | n/d | 0,12 | APROBADO (assets-src/fal/B5.png) |
| B6 | 1 | fal-ai/nano-banana-2/edit (1:1, 2K, ref. B1) | 01a20425-cf97-7ac2-8237-fd2cf4547ae0 | n/d | 0,12 | APROBADO (assets-src/fal/B6.png) |
| B2 recorte | 1 | fal-ai/bria/background/remove | 01a20428-5572-76e3-9e91-a2d4f4953bdd | n/d | 0,018 | OK (assets-src/fal/B2-recorte.png) |
| B3 recorte | 1 | fal-ai/bria/background/remove | 01a20428-6b37-74e0-a740-5923f4bae4da | n/d | 0,018 | OK (assets-src/fal/B3-recorte.png) |
| B4 recorte | 1 | fal-ai/bria/background/remove | 01a20428-7a28-79d1-bd09-291daf0e7f7e | n/d | 0,018 | OK (assets-src/fal/B4-recorte.png) |
| B5 recorte | 1 | fal-ai/bria/background/remove | 01a20428-8a1d-74e3-b01a-deb529ee4645 | n/d | 0,018 | OK (assets-src/fal/B5-recorte.png) |
| B6 recorte | 1 | fal-ai/bria/background/remove | 01a20428-97d1-7ec1-b158-c6f2a880159a | n/d | 0,018 | OK (assets-src/fal/B6-recorte.png) |
| C1★ | 1 | fal-ai/nano-banana-2 (3:2, 2K) | 01a2042b-7721-7013-a64c-51e038916225 | n/d | 0,12 | descartado: poca profundidad de campo, estación pequeña |
| C1★ | 2 | fal-ai/nano-banana-2 (3:2, 2K); prompt ajustado: "close framing on ... hand and station sharp in the foreground, background strongly blurred, very shallow depth of field" | 01a20430-7fd9-7480-bbec-9dc414e910b1 | n/d | 0,12 | APROBADO (assets-src/fal/C1.png) |
| C2 | 1 | fal-ai/nano-banana-2/edit (3:2, 2K, ref. C1) | 01a20431-bccd-7fa3-ad32-ab6f0d13828b | n/d | 0,12 | APROBADO (assets-src/fal/C2.png) |
| C3 | 1 | fal-ai/nano-banana-2/edit (3:2, 2K, ref. C1) | 01a20432-0388-7b53-b28f-ab1e3a5bd02c | n/d | 0,12 | APROBADO (assets-src/fal/C3.png) |
| C4 | 1 | fal-ai/nano-banana-2/edit (3:2, 2K, ref. C1) | 01a20432-6c1c-7030-8e14-46d63e19fb30 | n/d | 0,12 | APROBADO (assets-src/fal/C4.png) |
| C5 | 1 | fal-ai/nano-banana-2/edit (3:2, 2K, ref. C1) | 01a20432-ce47-71f0-af48-5ed4d9270667 | n/d | 0,12 | APROBADO (assets-src/fal/C5.png) |
| C6 | 1 | fal-ai/nano-banana-2/edit (3:2, 2K, ref. C1) | 01a20433-25e2-7a51-988a-86e24f7a75d8 | n/d | 0,12 | APROBADO (assets-src/fal/C6.png) |
| D1★ | 1 | fal-ai/nano-banana-2 (4:3, 2K) | 01a20439-0872-75f1-a787-2b30f906bc80 | n/d | 0,12 | APROBADO (assets-src/fal/D1.png) |
| E1 | 1 | fal-ai/nano-banana-2/edit (1:1, 1K, ref. B1) | 01a20439-598f-7590-963a-7e613fb93562 | n/d | 0,08 | APROBADO (assets-src/fal/E1.png) |
| E2 | 1 | fal-ai/nano-banana-2/edit (1:1, 1K, ref. B1) | 01a20439-97cc-7503-a751-4782ed821738 | n/d | 0,08 | descartado: composición no circular |
| E3 | 1 | fal-ai/nano-banana-2/edit (1:1, 1K, ref. B1) | 01a20439-ce43-7122-b586-11e12b882de6 | n/d | 0,08 | APROBADO (assets-src/fal/E3.png) |
| E4 | 1 | fal-ai/nano-banana-2/edit (1:1, 1K, ref. B1) | 01a2043a-065d-7d00-939d-d42be0c6ee3e | n/d | 0,08 | APROBADO (assets-src/fal/E4.png) |
| E2 | 2 | fal-ai/nano-banana-2/edit (1:1, 1K, ref. B1); prompt ajustado: "the whole scene contained inside a perfect circle with soft faded edges" | 01a2043c-8de4-7de2-8f44-67bc6efc6512 | n/d | 0,08 | circular, pero avispas casi invisibles |
| E2 | 3 (autorizado por el usuario, excede el máx. de 2) | fal-ai/nano-banana-2/edit (1:1, 1K, ref. B1); prompt ajustado: "three paper wasps clearly visible crawling on the nest" | 01a2043e-a118-79c3-a38c-bed8718ef9b0 | n/d | 0,08 | APROBADO (assets-src/fal/E2.png) |
| D2 | 1 | fal-ai/nano-banana-2/edit (4:3, 2K, ref. D1) | 01a2043f-ca24-71a1-83d6-59d27d6ca0ee | n/d | 0,12 | APROBADO (assets-src/fal/D2.png) |
| D3 | 1 | fal-ai/nano-banana-2/edit (4:3, 2K, ref. D1) | 01a20440-2b08-7620-9709-0961d27c4a4e | n/d | 0,12 | APROBADO (assets-src/fal/D3.png) |
| D4 | 1 | fal-ai/nano-banana-2/edit (4:3, 2K, ref. D1) | 01a20440-9337-7751-8435-318b97acec60 | n/d | 0,12 | APROBADO (assets-src/fal/D4.png) |
| V1 | 1 | alibaba/wan-3.0-prime/image-to-video (1080p, 16:9, 8 s, sin audio, base A5) | 01a20445-fd45-7170-baa8-926e1c15c891 | 1311932747 | 0,36 | APROBADO; procesado a src/assets/video/inicio.mp4 + .webm |
| V2 | 1 | alibaba/wan-3.0-prime/image-to-video (1080p, 16:9, 8 s, sin audio, base A4) | 01a20446-0417-7af0-ba21-f59b14d382b1 | 1214284274 | 0,36 | APROBADO; procesado a src/assets/video/empresas.mp4 + .webm |

Gasto acumulado (estimado): **US$ 4,15**

## Cierre

- **Gasto total estimado: US$ 4,15 (incluye V1 y V2)** (precio de lista × intentos; fal no mostró el cargo real). Tope confirmado: US$ 15.
- **Generado y activo:** A1–A5 (OG y héroes), B1–B6 (láminas de plagas), C1–C6 (industrias), D1–D4 (método), E1–E4 (estaciones).
- **Intentos fuera del máximo:** E2 tuvo 3 intentos (el 3.º autorizado por el usuario).
- **Videos:** V1 y V2 generados con el "sí" del usuario (1 intento cada uno), aprobados y activos (MP4 1,3 MB / WebM 0,6–0,9 MB). En V2 el técnico se aleja caminando y el fundido de bucle puede notarse. **Sin generar:** R1 (fotos del equipo, no se generan con IA).
- **Sin verificar:** vista previa de industrias en táctil, `prefers-reduced-motion`, fichas modales de plagas, paneles Verano/Otoño/Invierno de la rueda, y D/E en ancho de móvil.
- Los originales de fal están en `assets-src/fal/` (fuera de git).

## Ajustes sin costo tras la revisión visual (22-11-2026)

- **OG A1–A3:** las bases sin texto se guardaron en `assets-src/og-base/`; `public/og/*.jpg` ahora llevan logo, etiqueta y título del héroe, compuestos con `node scripts/componer-og.mjs` (tipografía Cabin del sitio). Si cambia el título en el YAML, se vuelve a ejecutar el script.
- **V2:** se rehízo el bucle en local, de ida y vuelta con el tramo 2,0–5,5 s del original (7 s, sin fundido), para que el técnico no aparezca duplicado. Comando: `ffmpeg -i assets-src/fal/V2.mp4 -filter_complex "[0:v]trim=2:5.5,setpts=PTS-STARTPTS,fps=25,scale=1920:-2,split[f][r0];[r0]reverse[r];[f][r]concat=n=2:v=1[v]" -map "[v]" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart src/assets/video/empresas.mp4`, y el WebM desde ese MP4 como antes.
- **E4 (Invierno):** se recortó desde `assets-src/fal/E4.png` para que el círculo ocupe lo mismo que en E1–E3.
- **Regeneraciones autorizadas por el usuario (V2 se mantiene como está):**

| ID | intento | endpoint | request_id | seed | costo US$ | resultado |
|---|---|---|---|---|---:|---|
| A2b | 1 | fal-ai/nano-banana-2 (16:9, 2K) | 01a2046f-f3b4-7703-873b-10239d9e2039 | n/d | 0,12 | APROBADO: cocina luminosa con perro durmiendo, sin técnico ni producto (assets-src/fal/A2b.png → assets-src/og-base/hogar.jpg → public/og/hogar.jpg con velo claro) |
| D2b | 1 | fal-ai/nano-banana-2/edit (4:3, 2K, ref. D1 subida de nuevo) | 01a20470-f41b-7bd3-b5d9-abec4e61391d | n/d | 0,12 | APROBADO: aplicador de pistola en una bisagra, cocina cerrada con sillas apiladas (assets-src/fal/D2b.png → src/assets/img/metodo/controlamos.jpg) |

  Prompts: A2b cambia el proceso por el resultado (sin personas, químicos ni equipo); D2b pide aplicador de pistola, nitrilo negro y señales de "fuera de horario", sin jeringa.

  Gasto acumulado (estimado): **US$ 4,39**. Las bases anteriores de A2 y D2 siguen en assets-src/fal/A2.png y D2.png.

## Héroe de Hogar con video (22-11-2026, rama ajustes-heroes-metodo)

| ID | intento | endpoint | request_id | seed | costo US$ | resultado |
|---|---|---|---|---|---:|---|
| V3 | 1 | alibaba/wan-3.0-prime/image-to-video (1080p, 16:9, 8 s, sin audio, base A2b) | 01a204f4-c3be-72d2-b54e-56dca72845e1 | 1905828404 | 0,36 | APROBADO: cámara fija, el perro respira, la luz y las plantas se mueven apenas (assets-src/fal/V3.mp4 → src/assets/video/hogar.mp4 + .webm, bucle con fundido de 1 s como V1) |

- La imagen del héroe es A2b a 2560 px (`src/assets/img/heroes/hogar.jpg`), debajo del video; velo hueso a la izquierda; oculta en móvil.
- Gasto acumulado (estimado): **US$ 4,75**.
