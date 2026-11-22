/* Imágenes de src/assets/img referidas por nombre desde los YAML (campo "imagen").
   Si la ruta no existe, el build se detiene con un mensaje claro. */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/img/**/*.{jpg,png,webp}', { eager: true });

/** Devuelve la imagen de src/assets/img/<ruta>. */
export function img(ruta: string): ImageMetadata {
  const f = files[`../assets/img/${ruta}`];
  if (!f) throw new Error(`\n[imagenes] No existe src/assets/img/${ruta}. Revisa el campo "imagen" del YAML.\n`);
  return f.default;
}

/** Imagen del héroe (src/assets/img/heroes/<pagina>.jpg), o undefined si aún no existe. */
export function heroImg(pagina: string): ImageMetadata | undefined {
  return files[`../assets/img/heroes/${pagina}.jpg`]?.default;
}

const videos = import.meta.glob<string>('../assets/video/*.{mp4,webm}', { eager: true, query: '?url', import: 'default' });

/** Video del héroe (src/assets/video/<pagina>.mp4 y .webm), o undefined si falta alguno de los dos. */
export function heroVideo(pagina: string): { mp4: string; webm: string } | undefined {
  const mp4 = videos[`../assets/video/${pagina}.mp4`], webm = videos[`../assets/video/${pagina}.webm`];
  return mp4 && webm ? { mp4, webm } : undefined;
}
