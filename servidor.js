// Arranca el juego en tu equipo:  node servidor.js
const http = require('http'), fs = require('fs'), path = require('path');
const port = Number(process.env.PORT) || 8765;
// La lista se lee en cada petición: así las imágenes nuevas salen sin reiniciar.
const imagenes = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'imagenes.json'), 'utf8'));
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  // El navegador pide huecos como {{map}} antes de que el motor los rellene.
  if (url.includes('{{')) { res.writeHead(204); return res.end(); }
  const file = url.startsWith('/_blob/')
    ? path.join(__dirname, 'assets', imagenes()[url.slice(7)] || 'no-existe')
    : path.join(__dirname, 'juego', url.startsWith('/vendor/') ? 'vendor' : '', url === '/' ? 'Mapa.dc.html' : path.basename(url));
  fs.readFile(file, (error, data) => {
    res.writeHead(error ? 404 : 200, { 'Content-Type': tipos[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(error ? 'No encontrado' : data);
  });
}).on('error', (e) => { console.log(e.code === 'EADDRINUSE' ? 'El puerto ' + port + ' está ocupado. ¿Ya tienes el juego abierto?' : e.message); process.exit(1); })
  .listen(port, '127.0.0.1', () => console.log('Las luces de Valdren: http://localhost:' + port + '   (Ctrl+C para cerrar)'));
