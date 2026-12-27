// Dibuja el fondo de un mapa a partir de su cuadrícula en juego/Mapa.dc.html.
// Uso: node herramientas/mapa.js 2      (escribe assets/mapa/region2.svg)
// También comprueba que todos los lugares de la región se puedan alcanzar.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), n = Number(process.argv[2] || 2);
const src = fs.readFileSync(path.join(root, 'juego/Mapa.dc.html'), 'utf8').replace(/\r/g, '');
const rows = name => eval(src.match(new RegExp('var ' + name + ' = (\\[[^\\]]*\\]);'))[1]);
const G = rows('GRID' + n), W = G[0].length, H = G.length, S = 50;
if (G.some(r => r.length !== W)) throw new Error('Hay filas de distinto largo');

let seed = n * 977; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const at = (x, y) => (G[y] || '')[x];
const gx = Math.max(...G.map(r => r.indexOf('G'))), east = x => gx >= 0 && x >= gx; // al otro lado del portón cambia la tierra
// Colores por región: [oeste, este]. En la 3, la nieve se oscurece a media distancia.
const T = {
  2: { ground: [['#4f6b58', '#486251'], ['#625a6e', '#5a5366']], tuft: ['#8fae8a', '#8fae8a'], dots: [['#ffe36a', '#e9e4ff'], ['#e0713a']], water: ['#3d6a63', '#3d6a63'], wave: ['#bfe4f7', '#bfe4f7'], tree: ['#284a44', '#3d3652'], rock: ['#7c7488', '#6d5a50'] },
  3: { ground: [['#dbe7f0', '#d0dfea'], ['#5e4c50', '#544347']], far: ['#bccbdc', '#b0c0d3'], tuft: ['#f4fbff', '#8a6a60'], dots: [['#ffffff'], ['#ff9a3a']], water: ['#7fb6d9', '#d9642a'], wave: ['#bfe4f7', '#ffd23e'], tree: ['#3f6a6e', '#3a2a2e'], rock: ['#7c7488', '#6d5a50'] },
  4: { ground: [['#4e4446', '#463d40'], ['#3c2a30', '#34242a']], tuft: ['#8a6a5a', '#8a6a5a'], dots: [['#ff9a3a'], ['#ff9a3a']], water: ['#d9521f', '#d9521f'], wave: ['#ffd23e', '#ffd23e'], tree: ['#2a1e22', '#2a1e22'], rock: ['#4a343a', '#3c2a30'], cap: '#ff7a2a' },
}[n];
const side = x => (east(x) ? 1 : 0);
const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="${H * S}" viewBox="0 0 ${W * S} ${H * S}">`];
const line = 'stroke="#1b1424" stroke-linejoin="round" stroke-linecap="round"';

for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
  out.push(`<rect x="${x * S}" y="${y * S}" width="50.5" height="50.5" fill="${(!east(x) && T.far && x > gx / 2 ? T.far : T.ground[side(x)])[(x + y) % 2]}"/>`);
for (let i = 0; i < W * H / 2; i++) {
  const x = rnd() * W * S, y = rnd() * H * S;
  out.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-3-7M${x.toFixed(1)} ${y.toFixed(1)}l1-9M${x.toFixed(1)} ${y.toFixed(1)}l5-6" fill="none" stroke="${T.tuft[side(Math.floor(x / S))]}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`);
}
for (let i = 0; i < W * H / 14; i++) {
  const x = 1 + Math.floor(rnd() * (W - 2)), y = 1 + Math.floor(rnd() * (H - 2));
  if (at(x, y) !== '.') continue;
  const c = T.dots[side(x)][Math.floor(rnd() * T.dots[side(x)].length)];
  for (let k = 0; k < 3; k++) out.push(`<circle cx="${(x * S + 8 + rnd() * 34).toFixed(1)}" cy="${(y * S + 8 + rnd() * 34).toFixed(1)}" r="2.6" fill="${c}"/>`);
}
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === '~') {
  const X = x * S, Y = y * S;
  out.push(`<rect x="${X - 3}" y="${Y - 3}" width="56" height="56" rx="14" fill="${T.water[side(x)]}"/>`);
}
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === '~') {
  const X = x * S, Y = y * S;
  out.push(`<path d="M${X + 8} ${Y + 18}q8-7 16 0t16 0M${X + 14} ${Y + 36}q7-6 14 0t14 0" fill="none" stroke="${T.wave[side(x)]}" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`);
}
// Caminos: un trazo entre casillas vecinas.
const road = (x, y) => at(x, y) === '=' || at(x, y) === 'G';
let d = '';
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (road(x, y)) {
  const cx = x * S + 25, cy = y * S + 25;
  d += `M${cx} ${cy}h0`;
  if (road(x + 1, y)) d += `M${cx} ${cy}q25 ${(rnd() * 10 - 5).toFixed(1)} 50 0`;
  if (road(x, y + 1)) d += `M${cx} ${cy}q${(rnd() * 10 - 5).toFixed(1)} 25 0 50`;
}
for (const [w, c] of [[22, '#6b5434'], [17, '#d7b878'], [6, '#e8cf95']])
  out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const X = x * S, Y = y * S;
  if (at(x, y) === 'T') for (const [dx, dy] of [[14, 24], [36, 20], [24, 36], [26, 47]]) {
    const a = X + dx, b = Y + dy;
    out.push(`<ellipse cx="${a}" cy="${b + 1}" rx="11" ry="3" fill="#000" opacity=".25"/>`);
    out.push(`<path d="M${a} ${b - 24}l9 13h-4l8 10h-26l8-10h-4Z" fill="${T.tree[side(x)]}" ${line} stroke-width="2"/>`);
  }
  if (at(x, y) === '^') {
    const p = X + 24 + rnd() * 10, top = Y - 11 + rnd() * 15, base = Y + 50;
    out.push(`<path d="M${X - 8} ${base}L${p.toFixed(1)} ${top.toFixed(1)}L${X + 58} ${base}Z" fill="${T.rock[side(x)]}" ${line} stroke-width="2.5"/>`);
    out.push(`<path d="M${p.toFixed(1)} ${top.toFixed(1)}L${X + 58} ${base}H${(p + 4).toFixed(1)}Z" fill="#000" opacity=".2"/>`);
    out.push(`<path d="M${(p - 11).toFixed(1)} ${(top + 17).toFixed(1)}L${p.toFixed(1)} ${top.toFixed(1)}L${(p + 11).toFixed(1)} ${(top + 17).toFixed(1)}l-7-4-5 6-5-5Z" fill="${T.cap || '#f1eef8'}" ${line} stroke-width="1.5"/>`);
  }
}
out.push('</svg>');
fs.writeFileSync(path.join(root, `assets/mapa/region${n}.svg`), out.join('\n'));

// ¿Se llega a todas partes? Se parte de la casilla inicial, con el portón abierto.
const start = JSON.parse(src.match(new RegExp("(?:" + n + ": \\{|REGIONS\\[" + n + "\\] = \\{) name: [^\\n]*?START: (\\[\\d+, \\d+\\])") )[1]);
const seen = new Set([start.join()]), open = [start];
while (open.length) {
  const [x, y] = open.pop();
  for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]])
    if (at(a, b) && !'^~'.includes(at(a, b)) && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); open.push([a, b]); }
}
const ZONES = { 1: [1, 2, 3], 2: [4], 3: [5], 4: [6] };
const places = [...src.matchAll(new RegExp(`id: '(r${n}_\\w+)'[^\\n]*?x: (\\d+), y: (\\d+)`, 'g'))].map(m => [m[1], m[2] + ',' + m[3]]);
for (const m of src.matchAll(/id: '(q_\w+)'[^\n]*?x: (\d+), y: (\d+)[^\n]*?zone: (\d+)/g)) if (ZONES[n].includes(+m[4])) places.push([m[1], m[2] + ',' + m[3]]);
const bad = places.filter(p => !seen.has(p[1])), dup = places.filter((p, i) => places.findIndex(q => q[1] === p[1]) !== i);
console.log(`region${n}.svg ${W}×${H} · ${places.length} lugares`, bad.length ? 'SIN ACCESO: ' + bad.join(' ') : '· todos alcanzables', dup.length ? 'REPETIDOS: ' + dup.join(' ') : '');
if (bad.length || dup.length) process.exitCode = 1;
