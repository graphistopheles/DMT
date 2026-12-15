/* Genera los íconos PNG y el manifest de la web a partir de public/favicon.svg y sitio.yaml.
   Uso: node scripts/generar-iconos.mjs   (volver a correrlo si cambia el isotipo o los colores)
   Crea en public/: apple-touch-icon.png (180), icon-192.png, icon-512.png y site.webmanifest. */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { load } from 'js-yaml';

const pub = new URL('../public/', import.meta.url);
const sitio = load(readFileSync(new URL('../src/content/sitio.yaml', import.meta.url), 'utf8'));
const svg = readFileSync(new URL('favicon.svg', pub));
const FONDO = sitio.colorTema; // verde bosque de la marca: el ícono necesita fondo opaco (iOS y Android lo recortan)

async function icono(size, file, margen = 0.18) {
  const inner = Math.round(size * (1 - margen * 2));
  const iso = await sharp(svg, { density: 600 }).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: FONDO } })
    .composite([{ input: iso, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(new URL(file, pub).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  console.log(`public/${file} (${size}×${size})`);
}

await icono(180, 'apple-touch-icon.png');
await icono(192, 'icon-192.png');
await icono(512, 'icon-512.png', 0.22); // margen extra: zona segura de los íconos "maskable" de Android

writeFileSync(new URL('site.webmanifest', pub), JSON.stringify({
  name: sitio.marca,
  short_name: sitio.marcaCorta,
  lang: sitio.idioma,
  start_url: '/',
  display: 'browser',
  background_color: FONDO,
  theme_color: sitio.colorTema,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
  ]
}, null, 2) + '\n');
console.log('public/site.webmanifest');
