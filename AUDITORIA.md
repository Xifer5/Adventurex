# Auditoría de Las luces de Valdren (24 de diciembre, versión 7)

Medido con el simulador de combate (jugador automático sencillo), capturas a 390×844 y 844×390, y lectura del código. No se jugó la campaña entera ni se probó en un teléfono real.

## Prioridad alta

- [ ] **Sin control de versiones.** La carpeta no es un repositorio git; hay 8 carpetas de respaldo a mano. Proponer: `git init` y retirar los respaldos.
- [ ] **Combate en móvil horizontal.** A 844×390 quedan fuera Defender, Objetos y Combos, y la guía y el panel del enemigo tapan a los personajes.
- [ ] **Oro sin límite.** Terminar el día no cuesta nada y siempre da al menos 100 de oro (más las minas), así que se puede comprar todo pulsando el botón.
- [ ] **El jugador sube de nivel demasiado.** Limpiando todo se entra a la Fortaleza en nivel 20 (recomendado 15 a 20) y se acaba en 27, sin contar entrenamientos. Con esos niveles la Fortaleza se gana el 97 a 98 % de las veces.
- [ ] **Sin recompensas nuevas tras el nivel 12.** El último ataque especial se aprende en el 12 y el juego llega a 27.

## Prioridad media

- [ ] **Jefe de las Cumbres.** En las dificultades altas es un pico: se gana 22 % (Difícil), 13 % (Legendaria) y 8 % (Imposible), peor que el jefe final.
- [ ] **Tiendas largas.** Hasta 27 opciones en una sola lista. Separar en Armas, Armaduras, Libros y Objetos.
- [ ] **Equipo y hechizos nuevos sin equilibrar.** No están en la simulación.
- [ ] **Arte de las piezas nuevas.** Reutilizan iconos; en el personaje no cambian o parecen otra.
- [ ] **Código repetido.** Las estadísticas están en 3 archivos; equipo, libros y experiencia en 2. Un cambio a medias produce errores. Pasarlos a un `datos.js` común.
- [ ] **Sin pruebas en el proyecto.** Las que usé están en una carpeta temporal y se perderán. Llevarlas a `herramientas/`.
- [ ] **Guion y lienzo desactualizados.** Las correcciones de texto no están en la fuente de `guion.build.js`; el lienzo no tiene ningún cambio.

## Prioridad baja

- [ ] **Móvil vertical.** La guía de combate tapa media escena; "Terminar el día" ocupa una fila entera.
- [ ] **Nivel recomendado.** Ajustarlo a lo que de verdad alcanza el jugador.
- [ ] **Sonido.** Nunca se ha revisado de oído.
- [ ] **Publicar el juego.** Hoy solo se abre en este equipo.

## Lo que está bien

- Carga en menos de 1 segundo en local (1,1 a 1,4 MB) y no necesita internet.
- Sin desbordes horizontales ni botones menores de 44 px en la tienda móvil.
- La ficha y el mapa en vertical se leen bien.
- Fácil y Normal tienen una curva jugable de principio a fin.
