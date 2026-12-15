// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { loadEnv } from 'vite';
import securityHeaders from './integrations/security-headers.mjs';
import { createHash } from 'node:crypto';
import { HEAD_SCRIPT, ARRIVE_SCRIPT } from './src/lib/inline-scripts.mjs';

const sha = (s) => /** @type {`sha256-${string}`} */ ('sha256-' + createHash('sha256').update(s).digest('base64'));

/* Los archivos .yaml de src/content se importan como objetos JS (solo en build, no llegan al navegador). */
function yamlPlugin() {
  return {
    name: 'demeter-yaml',
    transform(code, id) {
      if (!/\.ya?ml$/.test(id)) return;
      return { code: `export default ${JSON.stringify(load(code))};`, map: null };
    }
  };
}

/* Origen del endpoint de formularios: se autoriza en la CSP (connect-src) solo si existe y es https.
   "netlify" (Netlify Forms) envía al propio sitio, que ya cubre 'self'. */
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const negocio = /** @type {any} */ (load(readFileSync(new URL('./src/content/negocio.yaml', import.meta.url), 'utf8')));
const endpoint = (env.PUBLIC_FORM_ENDPOINT || negocio?.formularios?.endpoint || '').trim();
let endpointOrigin = '';
if (endpoint && endpoint !== 'netlify') {
  const u = new URL(endpoint);
  if (u.protocol !== 'https:') throw new Error('formularios.endpoint debe usar https://');
  endpointOrigin = u.origin;
}

export default defineConfig({
  // Dominio para URLs canónicas, Open Graph y sitemap. En Netlify, las versiones de prueba (ramas y deploy
  // previews) usan su propia URL, así las vistas previas al compartir apuntan a la versión que se está probando.
  site: env.PUBLIC_SITE_URL
    || (env.CONTEXT && env.CONTEXT !== 'production' && env.DEPLOY_PRIME_URL)
    || 'https://www.demeterpest.cl',
  trailingSlash: 'ignore',
  compressHTML: true,
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  integrations: [securityHeaders()],
  markdown: { syntaxHighlight: false },
  security: {
    checkOrigin: true,
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        `connect-src 'self'${endpointOrigin ? ' ' + endpointOrigin : ''}`,
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-src 'none'",
        "worker-src 'none'",
        "manifest-src 'self'",
        "require-trusted-types-for 'script'",
        "trusted-types 'none'",
        'upgrade-insecure-requests'
      ],
      scriptDirective: { resources: ["'self'"], hashes: [sha(HEAD_SCRIPT), sha(ARRIVE_SCRIPT)] },
      // Los atributos style="" (posiciones de puntos en planos) y los estilos que aplica GSAP necesitan style-src-attr.
      styleDirective: { resources: [{ resource: "'self'", kind: 'element' }, { resource: "'unsafe-inline'", kind: 'attribute' }] }
    }
  },
  vite: {
    plugins: [yamlPlugin()],
    build: { cssMinify: true, assetsInlineLimit: 2048 }
  }
});
