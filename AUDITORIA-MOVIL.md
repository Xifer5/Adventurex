# Auditoría móvil: responsive y Material 3

Versión 9, 24 de diciembre de 2026. Revisado en navegador simulando un teléfono táctil: 390×844, 360×640 y 844×390 (horizontal). No se probó en un teléfono real ni en Safari de iPhone, y no se recorrieron todas las pantallas (tabernas, grupo y especializaciones, subida de nivel, victoria y derrota).

## Lo que ya está bien
- Sin desplazamiento horizontal en ningún tamaño probado.
- Los botones de menús y paneles miden 48 px o más; las figuras del combate tienen zona táctil ampliada.
- En vertical se leen bien el menú, la elección de héroe, la historia y las opciones.
- Colores, formas y tipografías salen de variables comunes (`tokens.css`).

## 1. Bloquea el juego (hacer primero)
- [x] **A1. Horizontal: las pantallas no caben.** Piden 520 px de alto como mínimo y el teléfono tiene unos 390. Se salen la barra superior, las pestañas y el botón «Opciones». Arreglo: quitar ese mínimo y compactar cuando la altura es baja.
- [x] **A2. Horizontal: la ficha del héroe es inservible.** Tres columnas apretadas, con textos partidos letra a letra en la derecha. Arreglo: en pantallas bajas, usar las pestañas Equipo / Mochila / Habilidades como en vertical.
- [x] **A3. Horizontal: el combate corta acciones.** Defender, Objetos y Combos quedan fuera. Arreglo: escenario a la izquierda y acciones a la derecha, todas visibles.
- [x] **A4. La guía del combate tapa a los enemigos.** En 360×640 no se ve ninguno. Arreglo: ponerla sobre el panel de acciones o como franja de una línea.

## 2. Cuesta usarlo
- [x] **B1. Tienda: se ven 2 o 3 artículos.** El panel ocupa como mucho un tercio de la pantalla. Arreglo M3: hoja inferior que se pueda expandir a pantalla completa.
- [x] **B2. Tienda: lista larga sin filtros.** Arreglo: chips de filtro (Armas, Armaduras, Libros, Consumibles) y nombres sin el «Comprar:» repetido.
- [x] **B3. Mapa pequeño.** Con la tienda abierta, en 360 px las casillas son diminutas y no hay zoom. Arreglo: casilla mínima, arrastrar para moverse y botón «centrar en mi héroe».
- [x] **B4. Cabecera del mapa en tres filas.** «Terminar el día» ocupa una sola. Arreglo M3: barra superior compacta y esa acción como botón flotante (FAB).
- [x] **B5. Aviso que tapa el mapa hasta que lo cierras.** Arreglo M3: snackbar que desaparece solo.
- [x] **B6. Barra inferior sin iconos.** M3 pide icono y etiqueta en Lugar, Grupo, Lugares y Diario.
- [x] **B7. Huecos «Libre» ocupan sitio** y el nombre se recorta («Bra…») en 360 px. Arreglo: mostrar solo los héroes que tienes.
- [x] **B8. Cabecera del combate en dos filas,** con «Huir» junto a Registro y Sonido. Arreglo: dejar a mano velocidad y registro, y llevar Huir y Sonido a un menú.

## 3. Adaptarlo a teléfono
- [x] **C1. El botón «atrás» de Android sale del juego.** Debería cerrar la ventana o volver a la pantalla anterior.
- [x] **C2. No se puede instalar como app.** Falta manifiesto e icono para «Añadir a pantalla de inicio» y abrir sin barra del navegador.
- [x] **C3. Gestos del navegador.** Deslizar hacia abajo puede recargar la página; mantener pulsado puede seleccionar texto.
- [x] **C4. Muescas y barra de gestos.** No se reservan los márgenes seguros ni se tiñe la barra del navegador.

## 4. Detalle y acabado M3
- [x] **D1. Mochila: «Todo (0)» junto a «Consumibles (3)».** La cuenta no cuadra.
- [x] **D2. Texto de 11 px** en etiquetas de enemigos, versión y ficha. Subir a 12 px como mínimo.
- [x] **D3. Opciones con botones «Sí / No».** M3 usa interruptores.
- [x] **D4. Dificultad en dos filas.** Usar chips más compactos.
- [x] **D5. Historia:** pasar página deslizando, además del botón.

## Orden sugerido
1. Bloque 1 (A1 a A4).
2. Tienda y mapa (B1 a B5).
3. Navegación y cabeceras (B6 a B8, C1).
4. Lo demás.

Cada bloque se comprueba con capturas en los tres tamaños y después en tu teléfono.

## Estado (versión 11)
Todo lo anterior está hecho y probado en navegador con pantalla táctil simulada. Falta probarlo en un teléfono real,
sobre todo: instalación en la pantalla de inicio, botón «atrás» de Android, muescas y Safari de iPhone.
- B3: el mapa se arrastra y se centra; no hay zoom con los dedos propio.
- B8: la cabecera del combate sigue en dos filas en vertical, ahora con tres botones.

## Versión 12
- [x] Zoom del mapa con dos dedos.
- [x] En horizontal pequeño la pestaña «Diario» se cortaba.
- [x] «Volver», «Listo» y «Continuar» quedan a la vista en las ventanas largas.
- [x] Al ganar o perder, las órdenes apagadas ya no ocupan sitio.
- Revisadas sin más cambios: grupo, especialización, diario y subida de nivel. Sigue sin revisar la derrota y la taberna por separado.
