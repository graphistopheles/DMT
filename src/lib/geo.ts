/* Dibujos SVG generados en el build a partir de los datos de apps.yaml. */
import { apps, sitio } from './content';
import { esc } from './rich';

/* ---------- Mapa de cobertura ---------- */
export function coverageSvg(): string {
  const W = 600, H = 520, LON0 = -70.82, LON1 = -70.42, LAT0 = -33.14, LAT1 = -33.66;
  const X = (lon: number) => (lon - LON0) / (LON1 - LON0) * W;
  const Y = (lat: number) => (LAT0 - lat) / (LAT0 - LAT1) * H;
  const r1 = (n: number) => Math.round(n * 10) / 10;
  let andes = '';
  for (let k = 0; k < 7; k++) {
    const x0 = 470 + k * 22;
    let d = 'M' + x0 + ' 0';
    for (let yy = 0; yy <= H; yy += 26) d += ' Q' + r1(x0 + 14 * Math.sin(yy * .05 + k)) + ' ' + (yy + 13) + ' ' + r1(x0 + 9 * Math.sin(yy * .031 + k * 1.7)) + ' ' + (yy + 26);
    andes += `<path d="${d}" opacity="${r1(.35 + k * .09)}"/>`;
  }
  const river: [number, number][] = [[-70.50, -33.345], [-70.55, -33.375], [-70.585, -33.395], [-70.615, -33.418], [-70.645, -33.43], [-70.69, -33.432], [-70.74, -33.44], [-70.80, -33.455]];
  const rp = 'M' + river.map((p) => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L');
  const today = apps.comunas.filter((c) => c.mismoDia);
  const base = today.length ? today : apps.comunas;
  const cx = r1(base.reduce((s, c) => s + X(c.lon), 0) / base.length);
  const cy = r1(base.reduce((s, c) => s + Y(c.lat), 0) / base.length);
  let grid = '';
  for (let gx = 0; gx <= W; gx += 40) grid += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}"/>`;
  for (let gy = 0; gy <= H; gy += 40) grid += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}"/>`;
  const pts = apps.comunas.map((c, i) => {
    const x = r1(X(c.lon)), y = r1(Y(c.lat)), right = x < 470;
    return `<g class="cpt${c.mismoDia ? ' today' : ''}" data-i="${i}">` +
      `<circle class="halo" cx="${x}" cy="${y}" r="22"/><circle class="pt" cx="${x}" cy="${y}" r="7"/>` +
      `<text x="${right ? x + 13 : x - 13}" y="${r1(y + 4.5)}" text-anchor="${right ? 'start' : 'end'}">${esc(c.nombre)}</text></g>`;
  }).join('');
  const m = sitio.cobertura;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">` +
    `<g class="grid">${grid}</g><g class="andes">${andes}</g>` +
    `<ellipse class="zone" cx="${cx + 10}" cy="${cy + 4}" rx="118" ry="150" transform="rotate(-18 ${cx} ${cy})"/>` +
    `<path class="river" d="${rp}"/>` +
    `<text class="geo" x="${r1(X(-70.70) - 10)}" y="${r1(Y(-33.425) - 10)}">${esc(m.mapaRio)}</text>` +
    `<text class="geo" x="520" y="${H - 20}" text-anchor="middle">${esc(m.mapaCordillera)}</text>` +
    `<g class="ref"><circle cx="${r1(X(-70.651))}" cy="${r1(Y(-33.437))}" r="4"/><text x="${r1(X(-70.651) + 8)}" y="${r1(Y(-33.437) + 22)}" text-anchor="start">${esc(m.mapaCentro)}</text></g>` +
    pts + '</svg>';
}

/* ---------- Rueda de estaciones (sin la aguja de "hoy", que se pone en el navegador) ---------- */
export function wheelSvg(hoy: string): string {
  const S = apps.estaciones, cx = 85, cy = 85, ro = 82, ri = 46;
  const p = (r: number, a: number) => [Math.round((cx + r * Math.cos(a)) * 100) / 100, Math.round((cy + r * Math.sin(a)) * 100) / 100];
  const arc = (a0: number, a1: number) => {
    const A = p(ro, a0), B = p(ro, a1), C = p(ri, a1), E = p(ri, a0);
    return `M${A}A${ro} ${ro} 0 0 1 ${B}L${C}A${ri} ${ri} 0 0 0 ${E}Z`;
  };
  let svg = '<svg viewBox="0 0 170 170">';
  S.forEach((s, i) => {
    const a0 = -Math.PI / 2 + i * Math.PI / 2 + .02, a1 = a0 + Math.PI / 2 - .04, am = (a0 + a1) / 2, rl = (ro + ri) / 2;
    const [lx, ly] = p(rl, am);
    svg += `<path class="seg-arc" data-s="${i}" d="${arc(a0, a1)}"/>`;
    svg += `<text class="seg-lbl" data-s="${i}" x="${lx}" y="${Math.round((ly + 3.5) * 100) / 100}" text-anchor="middle">${esc(s.nombre.slice(0, 3))}</text>`;
  });
  svg += `<circle class="core" cx="85" cy="85" r="40"/><text class="core-t" x="85" y="82">${esc(hoy)}</text><text class="core-t" x="85" y="95" id="wheelNow"></text>`;
  svg += '<line class="hand" id="wheelHand" x1="85" y1="85" x2="85" y2="85"/><circle class="now" id="wheelDot" cx="85" cy="85" r="4"/></svg>';
  return svg;
}

/* ---------- Ilustraciones de plagas (línea fina, 120×120) ---------- */
export const ART: Record<string, string> = {
  rat: '<ellipse class="fillsoft" cx="58" cy="68" rx="30" ry="15"/>' +
    '<path d="M22 78C22 58 40 46 60 46C76 46 88 54 94 64L104 70C106 71 106 73 104 74L96 78C92 82 86 84 80 84H30C25 84 22 82 22 78Z"/>' +
    '<ellipse cx="74" cy="50" rx="8" ry="10"/><ellipse cx="74" cy="51.5" rx="4.2" ry="5.8"/>' +
    '<circle cx="88" cy="62" r="1.8" fill="currentColor"/><circle cx="105" cy="72" r="1.4" fill="currentColor"/>' +
    '<path d="M101 71L115 65M101 73H116M101 75L114 80"/>' +
    '<path d="M22 80C12 82 7 91 13 98C20 105 33 99 41 104"/>' +
    '<path d="M40 84L37 91M44 84L46 91M70 84L68 91M76 84L79 90"/>',
  spider: '<ellipse class="fillsoft" cx="60" cy="78" rx="13" ry="17"/>' +
    '<ellipse cx="60" cy="50" rx="10" ry="12"/><ellipse cx="60" cy="78" rx="13" ry="17"/>' +
    '<path d="M60 41C57 43 56.5 47 60 52C63.5 47 63 43 60 41Z" fill="currentColor"/>' +
    '<path d="M51 44L36 30L29 13M50 49L32 42L17 37M50 54L32 61L18 71M52 58L39 74L31 95"/>' +
    '<path d="M69 44L84 30L91 13M70 49L88 42L103 37M70 54L88 61L102 71M68 58L81 74L89 95"/>' +
    '<path d="M56 39L53 32M64 39L67 32"/>',
  roach: '<path class="fillsoft" d="M46 44C44 70 50 92 60 98C70 92 76 70 74 44Z"/>' +
    '<ellipse cx="60" cy="38" rx="14" ry="10"/><path d="M56 33V43M64 33V43"/>' +
    '<path d="M46 44C44 70 50 92 60 98C70 92 76 70 74 44Z"/><path d="M60 47V96"/>' +
    '<path d="M55 30C48 18 38 10 25 6M65 30C72 18 82 10 95 6"/>' +
    '<path d="M47 51L34 46L25 52M46 63L30 65L21 73M48 75L35 85L29 97"/>' +
    '<path d="M73 51L86 46L95 52M74 63L90 65L99 73M72 75L85 85L91 97"/>' +
    '<path d="M57 97L54 105M63 97L66 105"/>',
  ant: '<ellipse class="fillsoft" cx="60" cy="76" rx="10" ry="13"/>' +
    '<circle cx="60" cy="28" r="8"/><ellipse cx="60" cy="47" rx="5" ry="9"/><circle cx="60" cy="59.5" r="2.6"/><ellipse cx="60" cy="76" rx="10" ry="13"/>' +
    '<path d="M56 22L47 13L42 19M64 22L73 13L78 19M57 35L55 38M63 35L65 38"/>' +
    '<path d="M56 42L43 35L35 39M55 47L39 50L31 59M56 52L44 63L38 76"/>' +
    '<path d="M64 42L77 35L85 39M65 47L81 50L89 59M64 52L76 63L82 76"/>',
  wasp: '<path class="fillsoft" d="M52 50C50 70 54 86 60 96C66 86 70 70 68 50Z"/>' +
    '<ellipse cx="60" cy="26" rx="8" ry="6.5"/><ellipse cx="60" cy="40" rx="8.5" ry="9"/>' +
    '<path d="M52 50C50 70 54 86 60 96C66 86 70 70 68 50Z"/>' +
    '<path d="M52.5 60C57 62 63 62 67.5 60M53 70C57 72 63 72 67 70M55 80C58 82 62 82 65 80"/>' +
    '<path d="M53 37C38 29 23 33 19 44C29 49 44 46 54 42Z"/><path d="M53 43C40 46 30 54 30 63C40 61 48 55 55 47Z"/>' +
    '<path d="M67 37C82 29 97 33 101 44C91 49 76 46 66 42Z"/><path d="M67 43C80 46 90 54 90 63C80 61 72 55 65 47Z"/>' +
    '<path d="M57 21C54 14 50 10 45 10M63 21C66 14 70 10 75 10M60 96V103"/>',
  bird: '<path class="fillsoft" d="M56 62C66 56 84 56 98 64C86 69 70 70 56 66Z"/>' +
    '<circle cx="40" cy="42" r="9"/><path d="M31.5 41L23 44L31.5 46"/><circle cx="37.5" cy="40" r="1.6" fill="currentColor"/>' +
    '<path d="M46 48C52 54 54 60 62 62H96L111 70L95 73C85 85 63 88 50 79C41 72 39 62 42 51"/>' +
    '<path d="M56 62C66 56 84 56 98 64C86 69 70 70 56 66"/><path d="M44 50C46 54 48 56 52 57"/>' +
    '<path d="M60 83L58 94M57 94H63M68 83L70 94M67 94H73"/>',
  unknown: '<circle class="fillsoft" cx="52" cy="52" r="26"/><circle cx="52" cy="52" r="26"/><circle cx="52" cy="52" r="19"/>' +
    '<path d="M71 71L97 97" stroke-width="5"/><path d="M45 46A7 7 0 1158 49C55 51 52 53 52 58"/><circle cx="52" cy="65" r="1.8" fill="currentColor"/>'
};
export function artSvg(id: string, cls = 'spec__art'): string {
  return `<svg class="${cls}" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[id] ?? ''}</svg>`;
}

/** JSON seguro para incrustar en <script type="application/json">. */
export function safeJson(o: unknown): string {
  return JSON.stringify(o).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
