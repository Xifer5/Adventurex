// Comprobaciones sin navegador: mapas con el portón cerrado y abierto, y partidas antiguas.
// Uso: node herramientas/comprobar.js
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../juego/Mapa.dc.html'), 'utf8').replace(/\r/g, '');
const at = html.indexOf('\n', html.indexOf('>', html.indexOf('data-dc-script')));
const src = html.slice(at, html.indexOf('</script>', at));
const store = {};
global.window = {}; global.DCLogic = class {};
global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const W = new Function(src + '; return { REGIONS, QUESTS, SAVE_KEY, loadGame, markOld, setRegion, gateOpen, passable, newCampaign, objectives, income, paydays };')();

let failed = 0;
const check = (name, ok, detail) => { if (!ok) { failed++; console.log('FALLO', name, detail || ''); } };

// Casillas que se pueden pisar desde la entrada de la región.
function reach(c) {
  const R = W.REGIONS[c.region];
  W.setRegion(c);
  const seen = new Set([R.START.join()]), open = [R.START];
  while (open.length) {
    const [x, y] = open.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (!seen.has(k) && W.passable(c, nx, ny)) { seen.add(k); open.push([nx, ny]); }
    }
  }
  return seen;
}
// Lo que hay que conseguir ANTES de cruzar el portón, y lo que queda detrás.
const BEFORE = { 1: ['aldea', 'cripta'], 2: ['r2_aldea', 'r2_cripta'], 3: ['r3_aldea', 'r3_cripta', 'r3_torre'], 4: ['r4_aldea', 'r4_nido'] };
const BEHIND = { 1: 'castillo', 2: 'r2_fort', 3: 'r3_fort', 4: 'r4_fort' };
for (const r of [1, 2, 3, 4]) {
  const c = W.newCampaign('bram'); c.region = r;
  const R = W.REGIONS[r], shut = reach(c), where = id => R.NODES.find(n => n.id === id);
  check('región ' + r + ': el portón empieza cerrado', !W.gateOpen(c));
  for (const id of BEFORE[r].concat('senda' + r + 'mov', 'senda' + r + 'oro')) check('región ' + r + ': ' + id + ' se alcanza con el portón cerrado', where(id) && shut.has(where(id).x + ',' + where(id).y));
  const goal = where(BEHIND[r]);
  check('región ' + r + ': ' + BEHIND[r] + ' queda detrás del portón', !shut.has(goal.x + ',' + goal.y));
  c.seal = c.seal2 = c.seal3 = c.seal4 = true; c.done.g_r3_cripta = c.done.g_r3_torre = c.done.g_r4_nido = true; c.won = c.won3 = true;
  const open = reach(c), spots = new Map();
  for (const n of R.NODES) {
    if (n.route) continue;
    const k = n.x + ',' + n.y;
    check('región ' + r + ': ' + n.id + ' se alcanza con el portón abierto', open.has(k), k);
    check('región ' + r + ': ' + n.id + ' no comparte casilla', !spots.has(k), 'con ' + spots.get(k));
    spots.set(k, n.id);
  }
  // Cada objetivo apunta a un lugar que existe en su región.
  for (const o of W.objectives(c)) check('región ' + r + ': lugar de «' + o[0] + '»', !o[3] || !!where(o[3]), o[3]);
}

// Partidas guardadas antes de ampliar los mapas: se conserva lo conseguido.
for (const r of [2, 3, 4]) {
  const old = W.newCampaign('lyra');
  delete old.mapa2; delete old.mapa3; delete old.mapa4; delete old.cobros;
  Object.assign(old, { region: r, gold: 4321, bag: ['anillo_sabio'], books: ['libro_chain'], q: { rikk: 'fin', cuerda: 'activa' }, pos: [1, 1], seen: { '1,1': true }, read: { s1: true, s2: true }, choices: { veyr: 1 } });
  old.items.potion = 7; old.done.g_cripta = true; old.owned.castillo = true; old.node.forja = true;
  store[W.SAVE_KEY] = JSON.stringify(old);
  const c = W.loadGame();
  check('partida antigua en región ' + r + ': carga', !!c);
  if (!c) continue;
  W.markOld(c);
  check('partida antigua en región ' + r + ': inventario', c.gold === 4321 && c.items.potion === 7 && c.bag[0] === 'anillo_sabio' && c.books[0] === 'libro_chain');
  check('partida antigua en región ' + r + ': progreso y encargos', c.owned.castillo && c.node.forja && c.done.g_cripta && c.q.rikk === 'fin' && c.q.cuerda === 'activa' && c.choices.veyr === 1);
  check('partida antigua en región ' + r + ': el grupo cae en terreno pisable', reach(c).has(c.pos.join()), c.pos.join());
  check('partida antigua en región ' + r + ': cobros', W.paydays(c) === 3 && W.income(c).gold > 100);
  c.cobros = 0;
  check('sin cobros queda el ingreso base', W.income(c).gold === 100 && W.income(c).dry === true);
}
console.log(failed ? failed + ' comprobaciones fallidas' : 'mapas y partidas antiguas: todo bien');
process.exit(failed ? 1 : 0);
