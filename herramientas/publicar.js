// Arma la versión web (para GitHub Pages) en _site/. No cambia nada del juego: en tu equipo se
// sigue usando iniciar.bat. Allí no hay servidor.js, así que las rutas /_blob/... pasan a ser archivos.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, '_site');
const imagenes = require(path.join(root, 'imagenes.json'));
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'juego'), out, { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
let faltan = 0;
for (const name of fs.readdirSync(out)) {
  if (!/\.(html|js|css)$/.test(name)) continue;
  const file = path.join(out, name);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\/_blob\/([0-9a-f]+)/g, (todo, id) => {
    if (!imagenes[id] || !fs.existsSync(path.join(root, 'assets', imagenes[id]))) { faltan++; return todo; }
    return 'assets/' + imagenes[id];
  }));
}
fs.copyFileSync(path.join(out, 'Mapa.dc.html'), path.join(out, 'index.html'));
console.log('Web lista en _site/' + (faltan ? ' · imágenes sin archivo: ' + faltan : ''));
if (faltan) process.exit(1);
