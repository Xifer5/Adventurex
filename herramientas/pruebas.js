// Prueba de regresión en el navegador: menú, historia, mapa, guardado y combate.
// Uso: node herramientas/pruebas.js [ruta al paquete playwright]
// Arranca su propio servidor y deja las capturas en una carpeta temporal.
const fs = require('fs'), os = require('os'), path = require('path');
const root = path.join(__dirname, '..');
process.env.PORT = process.env.PORT || '8799';
const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'valdren-'));
require(path.join(root, 'servidor.js'));
const { chromium } = require(process.argv[2] || 'playwright');
(async () => {
  process.chdir(shots);
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1440, height: 930 }, acceptDownloads: true });
  const external = [], errors = [];
  await ctx.route('**/*', r => { const u = r.request().url(); if (/^https?:/.test(u) && !u.startsWith('http://localhost')) { external.push(u); return r.abort(); } r.continue(); });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror ' + e.message));
  p.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 140)));
  const shot = n => p.screenshot({ path: n + '.png' });
  const click = async t => { await p.getByRole('button', { name: t }).first().click(); await p.waitForTimeout(400); };
  // Cada paso crítico se comprueba: si algo se rompe, la prueba termina con error.
  const failures = [];
  const check = async (name, ok) => { if (!ok) { failures.push(name); console.log('FALLO', name); } };
  const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('brisaluz.partida.v1') || 'null'));
  const info = () => p.evaluate(() => ({ focus: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 30)), dialogs: [...document.querySelectorAll('[role=dialog]')].filter(d => d.offsetWidth).map(d => d.getAttribute('aria-label')) }));
  await p.goto('http://localhost:8799'); await p.waitForTimeout(2500); await shot('n-menu');
  await click('Opciones'); await shot('n-options'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  console.log('escape vuelve al menu', await p.getByRole('button', { name: 'Empezar juego' }).count());
  await click('Empezar juego'); console.log('intro', JSON.stringify(await info()));
  const skip = async () => { for (let i = 0; i < 30; i++) { const b = p.getByRole('button', { name: /^(Saltar|Siguiente|Continuar|Elegir por mí|Bienvenida a la compañía)$/ }).and(p.locator(':enabled')).first(); if (!(await b.count())) break; await b.click(); await p.waitForTimeout(150); } };
  await skip();
  await p.locator('.mp-card').first().click(); await p.waitForTimeout(500); await shot('n-reader');
  for (let i = 0; i < 12; i++) { if (await p.locator('.rd-col button').count()) break; await click('Siguiente'); }
  await shot('n-choices');
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(400); await shot('n-land'); await p.setViewportSize({ width: 1440, height: 930 });
  await skip(); await p.waitForTimeout(1500);
  // La historia desemboca en el primer combate: se juega y se sigue leyendo.
  await check('la historia desemboca en el combate de la plaza', await p.locator('.mbar').count() > 0); await shot('n-plaza');
  for (let i = 0; i < 80; i++) {
    const back = p.getByRole('button', { name: 'Volver al mapa' }); if (await back.count()) { await back.click(); break; }
    const ok = p.getByRole('button', { name: 'Entendido' }); if (await ok.count()) await ok.click();
    const confirm = p.getByRole('button', { name: 'Confirmar' });
    if (await confirm.count()) await confirm.click();
    else { const tab = p.locator('.tabs button').first(); if (await tab.count() && await tab.isEnabled()) { await tab.click(); const act = p.locator('.acts button').first(); if (await act.count()) await act.click(); const target = p.locator('.pre button').first(); if (!(await confirm.count()) && await target.count()) await target.click(); } }
    await p.waitForTimeout(700);
  }
  await p.waitForTimeout(800); await skip(); await p.waitForTimeout(500);
  // La pantalla de recompensas va encima del mapa: se cierra antes de seguir.
  const got = p.getByRole('dialog', { name: 'Recompensas' }); if (await got.count()) { await shot('n-spoils'); await got.locator('button').click(); await p.waitForTimeout(300); }
  await shot('n-map');
  await check('tras la plaza se vuelve al mapa con la partida guardada', await p.locator('.mp-game').count() > 0 && !!((await save()) || {}).plaza);
  console.log('toast', await p.locator('.mp-toast').count()); await p.keyboard.press('Escape'); await p.waitForTimeout(300); console.log('toast tras Escape', await p.locator('.mp-toast').count());
  for (const t of ['Grupo', 'Lugares', 'Diario']) { await click(t); await shot('n-tab-' + t); }
  await click('Lugar'); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); await shot('n-mmap');
  await click('Diario'); await click('Menú y opciones'); await click('Opciones');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Exportar partida' }).click()]);
  await dl.saveAs('save.json');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.getByRole('button', { name: 'Importar partida' }).click()]);
  p.once('dialog', d => d.accept()); await fc.setFiles('save.json'); await p.waitForTimeout(600);
  await check('exportar la partida', fs.statSync('save.json').size > 200);
  await check('importar la partida', (await p.locator('[role=status]').allTextContents()).join().includes('importada')); await shot('n-mopts');
  const before = await save(); await p.reload(); await p.waitForTimeout(1500); await p.getByRole('button', { name: /Continuar/ }).first().click(); await p.waitForTimeout(600);
  const after = await save(); await check('cargar la partida guardada', !!after && after.gold === before.gold && after.party.length === before.party.length && await p.locator('.mp-game').count() > 0);
  await p.setViewportSize({ width: 1440, height: 930 });
  await p.goto('http://localhost:8799/Main.dc.html'); await p.waitForTimeout(2500); await shot('n-combat');
  await click(/Práctica/); await shot('n-combat-menu'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); console.log('menu abierto tras Escape', await p.locator('.pm').count());
  await click(/Práctica/); await click('Preparar'); console.log('preparar', JSON.stringify(await info())); await p.keyboard.press('Tab'); console.log('tab', JSON.stringify(await info())); await p.keyboard.press('Escape'); await p.waitForTimeout(500); console.log('tras escape', JSON.stringify(await info()));
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); await shot('n-mcombat'); await click(/Práctica/); await shot('n-mcombat-menu');
  await p.setViewportSize({ width: 1440, height: 930 }); await p.goto('http://localhost:8799/Heroe.dc.html'); await p.waitForTimeout(2000); await shot('n-hero');
  console.log('externas', external); console.log('errores', [...new Set(errors)]);
  await br.close(); console.log('capturas en', shots); process.exit(errors.length || external.length || failures.length ? 1 : 0);
})().catch(e => { console.log('FALLO', e.message.slice(0, 600)); process.exit(1); });
