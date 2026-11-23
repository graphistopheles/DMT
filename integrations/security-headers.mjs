/* Integración de build: genera las cabeceras HTTP de seguridad y caché, robots.txt y sitemap.xml.
   - dist/_headers  → formato de Netlify y Cloudflare Pages (se aplica solo al desplegar ahí).
   - dist/headers.json → mismo contenido en JSON, para trasladarlo a otro hosting (Vercel, Nginx, Apache).
   La CSP de cada página se copia desde su <meta http-equiv>, y se le agregan las directivas
   que solo funcionan como cabecera (frame-ancestors). */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const COMMON = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=()',
  // HSTS sin "preload": incluirlo es una decisión del dueño del dominio (difícil de revertir).
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export default function securityHeaders() {
  let site = '';
  return {
    name: 'demeter-security-headers',
    hooks: {
      'astro:config:done': ({ config }) => { site = (config.site || '').replace(/\/$/, ''); },
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = await htmlFiles(root);
        const routes = [];
        for (const f of files) {
          const html = await readFile(f, 'utf8');
          const m = html.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/i);
          const rel = '/' + relative(root, f).split(sep).join('/');
          const path = rel === '/404.html' ? '/404.html' : rel.replace(/index\.html$/, '');
          const csp = m ? m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim().replace(/;?\s*$/, '') + "; frame-ancestors 'none'" : '';
          routes.push({ path, csp });
        }
        routes.sort((a, b) => a.path.localeCompare(b.path));

        /* Versión de prueba (Netlify: rama o deploy preview): los buscadores no la indexan */
        const ctx = process.env.CONTEXT || '';
        const isTest = !!ctx && ctx !== 'production';
        const lines = [];
        lines.push('/*');
        for (const [k, v] of Object.entries(COMMON)) lines.push(`  ${k}: ${v}`);
        if (isTest) lines.push('  X-Robots-Tag: noindex, nofollow');
        lines.push('');
        lines.push('/_astro/*');
        lines.push('  Cache-Control: public, max-age=31536000, immutable');
        lines.push('');
        for (const r of routes) {
          lines.push(r.path);
          lines.push('  Cache-Control: public, max-age=0, must-revalidate');
          if (r.csp) lines.push(`  Content-Security-Policy: ${r.csp}`);
          if (r.path.endsWith('/') && r.path !== '/') {
            lines.push('');
            lines.push(r.path.replace(/\/$/, ''));
            lines.push('  Cache-Control: public, max-age=0, must-revalidate');
            if (r.csp) lines.push(`  Content-Security-Policy: ${r.csp}`);
          }
          lines.push('');
        }
        await writeFile(join(root, '_headers'), lines.join('\n'));
        await writeFile(join(root, 'headers.json'), JSON.stringify({ common: COMMON, immutable: '/_astro/*', routes }, null, 2));

        /* robots.txt y sitemap.xml */
        const pages = routes.filter((r) => r.path.endsWith('/'));
        await writeFile(join(root, 'robots.txt'), isTest
          ? 'User-agent: *\nDisallow: /\n'
          : `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
        const today = new Date().toISOString().slice(0, 10);
        await writeFile(join(root, 'sitemap.xml'),
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          pages.map((p) => `  <url><loc>${site}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n');
        logger.info(`cabeceras de seguridad para ${routes.length} rutas, robots.txt y sitemap.xml generados${isTest ? ` (versión de prueba "${ctx}": noindex)` : ''}`);
      }
    }
  };
}
