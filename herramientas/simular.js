// Simula los combates del mapa con el motor real del juego.
// Uso: node herramientas/simular.js [carpeta del juego] [combates por lugar]
// SIN_FORJA=1 quita las forjas y SIN_EQUIPO=1 el equipo raro, por separado. HERO=lyra cambia de protagonista.
// VEYR=1 simula la Ciudadela habiendo perdonado a Veyr.
// DIFF=dificil cambia la dificultad; REAL=1 usa el nivel que de verdad alcanza el jugador.
// El primer guardia de la Fortaleza se simula a nivel 17, el mínimo para bajar hasta él.
const fs = require('fs');
const dir = process.argv[2] || 'juego', N = Number(process.argv[3] || 60);
global.window = {}; global.DCLogic = class {}; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const script = f => { const h = fs.readFileSync(`${dir}/${f}.dc.html`, 'utf8'); const a = h.indexOf('>', h.indexOf('data-dc-script')); const b = h.indexOf('\n', a); return h.slice(b, h.indexOf('</script>', b)); };
let main = script('Main'); main = main.slice(0, main.indexOf('class Component'));
const M = new Function(main + '; return { Engine, ACTIONS, ITEMS, MOVES };')();
const W = new Function(script('Mapa') + '; return { rewardFor, ALL_NODES, makeHero, full, allBonus, rollItem, GEAR, SPECS, kindOf, withChoices, coreNode, battleFor };')();

let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
Math.random = rnd;

// Lo que un jugador razonable lleva en cada región: equipo, forjas y especialización.
const WAR = { main: 'espada_hierro', off: 'escudo_hierro', chest: 'malla', head: 'casco_cuero' };
const RARE = { war: { main: 'mandoble_paso', head: 'yelmo_ogro', chest: 'malla', legs: 'grebas', ring1: 'anillo_fuerza' }, arc: { main: 'arco_largo', head: 'capucha_sombra', chest: 'peto_cazador', gloves: 'guantes_certeros' }, mage: { main: 'baculo_susurros', head: 'sombrero_sabio', chest: 'tunica_luna', ring1: 'anillo_sabio' } };
const BASIC = { war: WAR, arc: { main: 'arco_corto', chest: 'cuero', head: 'casco_cuero' }, mage: { main: 'varita_roble', head: 'sombrero_sabio', chest: 'tunica' } };
const FORGE = { 1: 0, 2: 0, 3: 4, 4: 8, 5: 18, 6: 28 };
const DIFF = process.env.DIFF || 'normal';
// Nivel que de verdad tiene quien ha limpiado las regiones anteriores y media de la actual.
function realLevel(zone, boss) {
  const k = { dificil: 0.85, legendaria: 0.75, imposible: 0.65 }[DIFF] || 1;
  let xp = 0;
  for (const n of W.ALL_NODES) if (n.g && n.zone && n.zone <= zone) xp += W.rewardFor(n).xp * k * (n.zone < zone ? 1 : boss ? (n.t === 'castillo' ? 0 : 1) : 0.5);
  let l = 1; while (xp >= 90 * l) { xp -= 90 * l; l++; }
  return l;
}
const style = id => ({ war: 'war', bar: 'war', rog: 'war', pal: 'war', arc: 'arc', mage: 'mage', cle: 'mage', nec: 'mage' })[W.kindOf(id)];
function makeParty(node) {
  const z = node.zone, lv = process.env.REAL ? realLevel(z, node.t === 'castillo') : (node.g.lv || 1) + (node.id === 'r4_paso' ? 2 : 0), hero = process.env.HERO || 'bram', ids = [hero].concat(['bram', 'lyra', 'nyx', 'mira'].filter(x => x !== hero)).slice(0, Math.max(1, node.g.n || 4));
  return ids.map(id => {
    const h = W.makeHero(id, lv), k = style(id);
    const set = z >= 4 && lv >= 9 && !process.env.SIN_EQUIPO ? RARE[k] : z >= 3 ? BASIC[k] : {};
    for (const [slot, base] of Object.entries(set)) h.eq[slot] = W.rollItem(base, Math.max(1, z - 1), rnd);
    if (FORGE[z] && !process.env.SIN_FORJA) h.bonus = { atk: FORGE[z], mag: FORGE[z], def: z >= 4 ? FORGE[z] / 2 : 0 };
    if (lv >= 8) { const sp = W.SPECS[W.kindOf(id)][0]; h.spec = sp.key; h.skills[3] = sp.skill; }
    const s = W.full(h); h.hp = s.maxHp; h.mp = s.maxMp;
    return h;
  });
}

function choose(g) {
  const h = g.unit(g.active), foes = g.living(false), party = g.living(true);
  const ok = id => !g.blocked(h, id);
  const weak = party.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  const fallen = g.units.find(u => u.hero && u.hp <= 0);
  const ids = ['basic', ...h.skills, 'c_all', 'c_break', 'c_storm'];
  if (fallen) { const r = ids.find(i => M.ACTIONS[i] && M.ACTIONS[i].revive && ok(i)); if (r) return [r, fallen.id]; if (ok('feather')) return ['feather', fallen.id]; }
  const heals = ids.filter(i => M.ACTIONS[i] && M.ACTIONS[i].heal && ok(i));
  const hurt = party.filter(u => u.hp < u.maxHp * 0.6).length;
  if (heals.length && (weak.hp < weak.maxHp * 0.45 || hurt >= 3)) { const i = (hurt >= 3 && heals.find(i => M.ACTIONS[i].target === 'party')) || heals[0]; return [i, M.ACTIONS[i].target === 'ally' ? weak.id : null]; }
  if (weak.hp < weak.maxHp * 0.3 && ok('potion')) return ['potion', weak.id];
  let best = null;
  for (const id of ids) {
    const a = M.ACTIONS[id]; if (!a || !a.type || !ok(id)) continue;
    const list = a.target === 'foes' ? [foes] : foes.map(f => [f]);
    for (const ts of list) {
      let v = 0;
      for (const t of ts) {
        const e = a.elem && t.elem[a.elem] !== undefined ? t.elem[a.elem] : 1;
        v += Math.min(t.hp, g.baseDamage(h, t, a) * e * (a.hits || 1) * g.hitChance(h, t, a) / 100);
        if (g.intrChance(t, a) > 0) v += t.maxHp * 0.2;
        if (ts.length === 1) v *= 1 + 0.3 * (1 - t.hp / t.maxHp);
      }
      if (!best || v > best.v) best = { v, id, t: ts[0].id };
    }
  }
  return best ? [best.id, best.t] : ['basic', foes[0].id];
}

function fight(node) {
  const c = { party: makeParty(node), items: { potion: 4, ether: 2, tonic: 2, feather: 1 }, diff: DIFF, fights: 9, choices: { veyr: Number(process.env.VEYR || 0) }, first: process.env.HERO || 'bram' };
  const g = new M.Engine('normal', DIFF, {}, W.battleFor(c, node));
  let turns = 0; g.advance();
  while (g.phase !== 'over' && turns < 600) {
    turns++;
    if (g.phase === 'input') { const [id, t] = choose(g); if (!g.heroAct(id, t)) g.heroAct('basic', g.living(false)[0].id); }
    else g.enemyAct();
    g.advance();
  }
  const party = g.units.filter(u => u.hero);
  return { win: g.over === 'win', rounds: g.round, hp: party.reduce((s, u) => s + Math.max(0, u.hp) / u.maxHp, 0) / party.length };
}

const rows = [];
const nodes = W.ALL_NODES.filter(n => n.g && n.zone).concat([0, 1].map(v => W.coreNode({ choices: { final: v } })));
for (const node of nodes) {
  if (!node.g.lv) Object.assign(node.g, { lv: 20, n: 4 });
  let win = 0, rounds = 0, hp = 0;
  for (let i = 0; i < N; i++) { seed = 1000 + i * 7919; const r = fight(node); win += r.win; rounds += r.rounds; hp += r.hp; }
  rows.push({ id: node.id, zone: node.zone, lv: node.g.lv, boss: node.t === 'castillo' || node.t === 'nucleo', win: Math.round(100 * win / N), rounds: +(rounds / N).toFixed(1), hp: Math.round(100 * hp / N) });
}
if (process.env.JSON_OUT) console.log(JSON.stringify(rows));
else {
  for (const r of rows) console.log(r.id.padEnd(14), 'z' + r.zone, 'nv' + String(r.lv).padEnd(2), r.boss ? 'JEFE' : '    ', 'gana', String(r.win).padStart(3) + '%', 'rondas', r.rounds, 'vida', r.hp + '%');
}
const by = {};
for (const r of rows) { const k = 'z' + r.zone + (r.boss ? ' jefe' : ''); (by[k] = by[k] || []).push(r); }
if (!process.env.JSON_OUT) for (const [k, v] of Object.entries(by)) console.log(k.padEnd(8), 'gana', Math.round(v.reduce((s, r) => s + r.win, 0) / v.length) + '%', 'rondas', (v.reduce((s, r) => s + r.rounds, 0) / v.length).toFixed(1), 'vida', Math.round(v.reduce((s, r) => s + r.hp, 0) / v.length) + '%');
