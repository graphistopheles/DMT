// Compone las imágenes Open Graph (public/og/*.jpg): foto base + velo + logo + frase, con la tipografía del sitio.
// Uso:  node scripts/componer-og.mjs
// Bases: assets-src/og-base/<pagina>.jpg (1200×630, sin texto). Frases: el título del héroe de cada YAML.
// Necesita un Chromium headless: usa $CHROME o el chrome-headless-shell que instala Playwright (npx playwright install).
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import * as yaml from 'js-yaml';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const paginas = {
  inicio: { yaml: 'inicio.yaml', velo: 'oscuro' },
  hogar: { yaml: 'hogar.yaml', velo: 'claro' }, // base luminosa: velo hueso y texto oscuro, como la página
  empresas: { yaml: 'empresas.yaml', velo: 'oscuro' },
};

function buscarChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = join(homedir(), 'AppData/Local/ms-playwright');
  const alt = join(homedir(), '.cache/ms-playwright');
  for (const dir of [base, alt]) {
    if (!existsSync(dir)) continue;
    for (const d of readdirSync(dir).filter((n) => n.startsWith('chromium_headless_shell')).sort().reverse()) {
      for (const sub of readdirSync(join(dir, d))) {
        for (const exe of ['chrome-headless-shell.exe', 'chrome-headless-shell']) {
          const p = join(dir, d, sub, exe);
          if (existsSync(p)) return p;
        }
      }
    }
  }
  throw new Error('No encontré Chromium headless. Define CHROME o ejecuta "npx playwright install chromium-headless-shell".');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// todo va incrustado (data URI): un documento cargado con setDocumentContent no puede leer file://
const dataUri = (rel, type) => `data:${type};base64,${readFileSync(join(root, rel)).toString('base64')}`;
const fontUrl = dataUri('src/assets/fonts/cabin-latin.woff2', 'font/woff2');
const fontExt = dataUri('src/assets/fonts/cabin-latin-ext.woff2', 'font/woff2');
const isotipo = readFileSync(join(root, 'public/assets/isotipo.svg'), 'utf8');
const logo = readFileSync(join(root, 'public/assets/logo.svg'), 'utf8');
const marcas = { oscuro: logo.replaceAll('#2A3622', '#E8E5DD'), claro: logo };
const temas = {
  oscuro: { tinta: '#e8e5dd', acento: '#dcbc98', velo: 'linear-gradient(90deg, rgba(12,10,8,.88) 0%, rgba(12,10,8,.7) 38%, rgba(12,10,8,.05) 70%), linear-gradient(0deg, rgba(12,10,8,.5), transparent 40%)' },
  claro: { tinta: '#151d10', acento: '#a8744a', h1: 'max-width:8ch', velo:'linear-gradient(90deg, rgba(243,241,235,.94) 0%, rgba(243,241,235,.82) 36%, rgba(243,241,235,0) 62%)' },
};

function html(pagina, { etiqueta, titulo }, velo) {
  const fondo = dataUri(`assets-src/og-base/${pagina}.jpg`, 'image/jpeg');
  const t = temas[velo], marca = marcas[velo];
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Cabin; font-weight:400 700; src:url(${fontUrl}) format("woff2")}
@font-face{font-family:Cabin; font-weight:400 700; src:url(${fontExt}) format("woff2"); unicode-range:U+0100-024F}
*{margin:0; box-sizing:border-box}
body{width:1200px; height:630px; overflow:hidden; font-family:Cabin, sans-serif; color:${t.tinta}; background:#151d10}
.bg{position:absolute; inset:0; background:url(${fondo}) center/cover}
.veil{position:absolute; inset:0; background:${t.velo}}
.in{position:absolute; left:72px; top:64px; bottom:64px; width:620px; display:flex; flex-direction:column; justify-content:space-between}
.logo{display:flex; align-items:center; gap:14px}
.logo .iso{width:44px; height:53px} .logo .iso svg{width:100%; height:100%}
.logo .mk{width:200px} .logo .mk svg{width:100%; height:auto; display:block}
.lab{font-size:17px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; color:${t.acento}; margin-bottom:18px}
.lab::before{content:"◆"; margin-right:12px; font-size:12px; vertical-align:2px}
h1{font-size:76px; line-height:.98; letter-spacing:-.045em; font-weight:500; text-wrap:balance; ${t.h1 || ''}}
</style>
<div class="bg"></div><div class="veil"></div>
<div class="in">
  <div class="logo"><span class="iso">${isotipo}</span><span class="mk">${marca}</span></div>
  <div><p class="lab">${esc(etiqueta)}</p><h1>${esc(titulo)}</h1></div>
</div>`;
}

const chrome = buscarChrome();
const port = 9400 + Math.floor(Math.random() * 400);
const proc = spawn(chrome, [`--remote-debugging-port=${port}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let tabs;
  for (let i = 0; i < 30 && !tabs; i++) { await sleep(200); tabs = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).catch(() => undefined); }
  const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  const { result } = await send('Page.getFrameTree');
  const frameId = result.frameTree.frame.id;
  for (const [pagina, cfg] of Object.entries(paginas)) {
    const y = yaml.load(readFileSync(join(root, 'src/content', cfg.yaml), 'utf8'));
    await send('Page.navigate', { url: 'about:blank' }); await sleep(150);
    await send('Page.setDocumentContent', { frameId, html: html(pagina, y.heroe, cfg.velo) });
    await sleep(900); // fuentes e imagen de fondo
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const out = join(root, 'public/og', `${pagina}.jpg`);
    const info = await sharp(Buffer.from(shot.result.data, 'base64')).jpeg({ quality: 80, mozjpeg: true }).toFile(out);
    console.log(`og/${pagina}.jpg  ${Math.round(info.size / 1024)} KB`);
  }
  ws.close();
} finally {
  proc.kill();
}
