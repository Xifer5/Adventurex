# Las luces de Valdren

## Arrancar

Necesitas Node.js. No hace falta internet: React y las fuentes están en juego/vendor.

Desde la carpeta del proyecto:

    node servidor.js

Luego abre http://localhost:8765. En Windows también vale hacer doble clic en iniciar.bat.

## Qué hay

- juego/   las pantallas (Mapa es la principal y abre en el menú)
- assets/  el arte; puedes cambiar un archivo conservando su nombre y recargar
- imagenes.json  qué archivo usa cada imagen

Es una copia de lo que había en el lienzo el 2026-12-24: no se actualiza sola.
La partida se guarda en tu navegador.

## Comprobar cambios

    node herramientas/simular.js      combates simulados por lugar
    node herramientas/pruebas.js      recorrido en el navegador (necesita playwright)

## Versión web

Al subir cambios a `main`, GitHub publica el juego (`.github/workflows/pages.yml`). En el repositorio,
Settings → Pages → Source debe estar en «GitHub Actions». En tu equipo sigue igual: `iniciar.bat`.
Las partidas guardadas en la web y en tu equipo son independientes.
