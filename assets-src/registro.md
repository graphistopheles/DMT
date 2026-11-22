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

Gasto acumulado (estimado): **US$ 2,39**
