# Arte base del combate

Un archivo por personaje y por escenario. Edítalos con cualquier editor vectorial (Inkscape, Figma, Illustrator) o sustitúyelos.

## Personajes (`personajes/<nombre>/`)
Cada personaje es una carpeta con hasta tres piezas, una encima de otra:

| Archivo | Qué es | Cómo se mueve |
|---|---|---|
| `detras.svg` | capa, alas o patas traseras | ondea o aletea |
| `cuerpo.svg` | todo lo demás, incluida la cabeza | respira; de aquí sale el retrato |
| `arma.svg` | brazo con espada, báculo o arco (colmillos en la araña) | golpea, dispara o lanza hechizos |

- Las tres comparten el mismo lienzo de 800 × 960, fondo transparente, ya alineadas.
- Los pies apoyan cerca del borde inferior, centrados. Héroes miran a la derecha; enemigos, a la izquierda.
- El arma gira desde el hombro. Si lo cambias de sitio, avisa para ajustar el punto de giro.
- Puedes entregar una sola imagen como `cuerpo`; se moverá entera, sin brazo independiente.

## Escenarios (`escenarios/`)
- Lienzo de 1440 × 540. El suelo empieza en y = 300.
- En móvil se recortan los lados y se ve sobre todo el centro.

## Cómo ver tu cambio en el juego
El juego usa una copia subida al lienzo, no estos archivos directamente.
Deja el archivo nuevo aquí con el mismo nombre (SVG o PNG) y pide que se actualice.

## Mapa (`mapa/`)
- `region1.svg`: el terreno, 1200 × 700 (24 × 14 casillas de 50). Puedes repintarlo, pero deja montañas, agua y caminos en sus casillas: el movimiento usa esa cuadrícula.
- El resto son los iconos de cada lugar (pueblo, castillo, minas, cofre, jaula…), de 400 × 400, apoyados en el borde inferior.
- Los enemigos y los héroes del mapa usan las mismas piezas que en combate.

## Objetos (`objetos/`)
- Un icono de 400 × 400 por tipo de objeto (espada, casco, anillo, poción, grimorio…). La rareza la pinta el borde, no el icono.
- El equipo cambia las estadísticas; el dibujo del héroe todavía no cambia al ponerse algo.

## Equipo visible (`equipo/`)
- Capas de 200 × 240, en las mismas coordenadas que el personaje: armas (incluyen el brazo), cascos, sombrero, escudo y orbe.
- Armadura, pantalón, botas y guantes: war_ (Bram y Kael), nyx_ y lyra_. Los archivos _top van encima del brazo.
- Anillos y amuleto no cambian el dibujo. La túnica de Lyra tapa piernas y pies.

## Frontera de Bruma
- `mapa/region2.svg` es el terreno de la segunda región; reutiliza los iconos de la primera.

## Enemigos de pantano
- `personajes/troll/`, `personajes/bruja-del-pantano/` y `personajes/hidra/`: mismas capas que el resto (cuerpo, arma y, en la hidra, detras).

## Cumbres de Escarcha
- `mapa/region3.svg`, `escenarios/cumbres-heladas.svg` y `personajes/vampiro/`, `liche/`, `golem-de-hielo/` (cuerpo y arma).

## Fortaleza del Mal
- `mapa/region4.svg`, `escenarios/fortaleza-de-ceniza.svg` y `personajes/dragon/`, `rey-inmortal/` (cuerpo y arma).

## Héroes nuevos
- `personajes/mira-cleriga/`, `sable-picaro/`, `aldric-paladin/`, `morwen-nigromante/` y `kael-barbaro/` (cuerpo y arma). `kael-guerrero/` es el dibujo anterior y ya no se usa.
- Compañeros: `personajes/lobo/` y `personajes/esqueleto-aliado/`.

## Marisma (región 2)

- `personajes/ahogado/`, `fuego-fatuo/` y `sanguijuela/` (cuerpo y arma).
- `mapa/region2.svg` se dibuja a partir de la cuadrícula: `node herramientas/mapa.js 2`. Si lo editas a mano, no vuelvas a ejecutarlo.

## Cumbres (enemigos nuevos)

- `personajes/lobo-escarcha/`, `yeti/` y `cortesano-hueco/` (cuerpo y arma).
- `mapa/region3.svg`: `node herramientas/mapa.js 3`.

## Fortaleza (enemigos nuevos)

- `personajes/heraldo/`, `gargola/` y `armadura-sin-dueno/` (cuerpo y arma).
- `mapa/region4.svg`: `node herramientas/mapa.js 4`.
