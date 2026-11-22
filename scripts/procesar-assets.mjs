// Procesa los originales de assets-src/fal/ y escribe las rutas finales (ver ASSETS-VISUALES.md §1.7).
// Uso: node scripts/procesar-assets.mjs [ID ...]   (sin argumentos procesa todo lo que exista)
import sharp from 'sharp';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname } from 'node:path';

const SRC = 'assets-src/fal';
const og = (id, out) => ({ id, src: `${SRC}/${id}.png`, out, run: (s) => s.resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 80, mozjpeg: true }) });
const heroe = (id, out) => ({ id, src: `${SRC}/${id}.png`, out, run: (s) => s.resize({ width: 2560, withoutEnlargement: true }).jpeg({ quality: 82 }) });

// Lámina: desde el recorte, trim + contain 880 + margen 60 → 1000×1000 PNG transparente
const lamina = (id, out) => ({
  id, src: `${SRC}/${id}-recorte.png`, out,
  run: (s) => s.trim().resize(880, 880, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 60, bottom: 60, left: 60, right: 60, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png(),
});

const foto = (id, out) => ({ id, src: `${SRC}/${id}.png`, out, run: (s) => s.resize({ width: 1200 }).jpeg({ quality: 82 }) });

const vineta = (id, out) => ({ id, src: `${SRC}/${id}.png`, out, run: (s) => s.resize(960, 960, { fit: 'cover' }).jpeg({ quality: 82 }) });
const metodo = (id, out) => foto(id, out);

const trabajos = [
  og('A1', 'public/og/inicio.jpg'),
  og('A2', 'public/og/hogar.jpg'),
  og('A3', 'public/og/empresas.jpg'),
  heroe('A4', 'src/assets/img/heroes/empresas.jpg'),
  heroe('A5', 'src/assets/img/heroes/inicio.jpg'),
  lamina('B1', 'src/assets/img/plagas/rata.png'),
  lamina('B2', 'src/assets/img/plagas/arana.png'),
  lamina('B3', 'src/assets/img/plagas/cucaracha.png'),
  lamina('B4', 'src/assets/img/plagas/hormiga.png'),
  lamina('B5', 'src/assets/img/plagas/avispa.png'),
  lamina('B6', 'src/assets/img/plagas/paloma.png'),
  foto('C1', 'src/assets/img/industrias/restaurantes.jpg'),
  foto('C2', 'src/assets/img/industrias/condominios.jpg'),
  foto('C3', 'src/assets/img/industrias/bodegas.jpg'),
  foto('C4', 'src/assets/img/industrias/alimentos.jpg'),
  foto('C5', 'src/assets/img/industrias/oficinas.jpg'),
  foto('C6', 'src/assets/img/industrias/clinicas.jpg'),
  metodo('D1', 'src/assets/img/metodo/inspeccionamos.jpg'),
  metodo('D2', 'src/assets/img/metodo/controlamos.jpg'),
  metodo('D3', 'src/assets/img/metodo/prevenimos.jpg'),
  metodo('D4', 'src/assets/img/metodo/registramos.jpg'),
  vineta('E1', 'src/assets/img/estaciones/primavera.jpg'),
  vineta('E2', 'src/assets/img/estaciones/verano.jpg'),
  vineta('E3', 'src/assets/img/estaciones/otono.jpg'),
  vineta('E4', 'src/assets/img/estaciones/invierno.jpg'),
];

const pedidos = process.argv.slice(2);
for (const t of trabajos) {
  if (pedidos.length && !pedidos.includes(t.id)) continue;
  if (!existsSync(t.src)) { console.log(`- ${t.id}: sin original, se omite`); continue; }
  mkdirSync(dirname(t.out), { recursive: true });
  await t.run(sharp(t.src)).toFile(t.out);
  console.log(`✓ ${t.id} → ${t.out} (${Math.round(statSync(t.out).size / 1024)} KB)`);
}
