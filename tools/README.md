# Herramientas

Scripts de Node (sin dependencias, salvo `towebp.mjs` e `icono.mjs`, que usan sharp) que preparan el arte que usa el juego a partir de las hojas originales (que viven fuera del repo, en `arte/`).

| Script | Qué hace | Uso |
|---|---|---|
| `slice.mjs` | Corta una hoja con varias piezas separadas por espacio transparente, las achica y las guarda como PNG. También exporta `decode`/`encode`/`cropScale` para los otros scripts. | `node tools/slice.mjs <carpeta-hojas> img` (los nombres de hoja y piezas están en `jobs`) |
| `slice7.mjs` | Corta la tira de 7 cuadros de giro de la nave en celdas iguales e imprime la posición de las toberas de cada cuadro (la tabla `ROLL` de `index.html`). | `node tools/slice7.mjs <hoja.png> img` |
| `slicenaves.mjs` | Corta una hoja con varias tiras de 7 cuadros de giro (una fila por jugador), limpia las motas sueltas y saca todos los cuadros del mismo tamaño. Imprime la tabla `ROLLS` de `index.html`. | `node tools/slicenaves.mjs arte/naves_j1_j2.png img j2,j1` |
| `caja.mjs` | Recorta una caja suelta (una imagen por caja): borra las motas del brillo de afuera y corta justo al marco. | `node tools/caja.mjs arte/caja_p_blanca.png img/p_blanca.png` |
| `slicebox.mjs` | Corta una hoja de 3 cajas de mejora. | `node tools/slicebox.mjs <hoja.png> img p_amarilla,p_roja,p_azul` |
| | Cajas de vida (recorte justo, sin el brillo de afuera). | `TH=200 node tools/slicebox.mjs arte/cajas_vida.png img vida_roja,vida_fucsia,vida_rosa` |
| `towebp.mjs` | Último paso: pasa a WebP los PNG que dejaron los otros scripts en `img/` (pesan unas 6 veces menos) y borra los PNG. Los íconos de la app quedan en PNG. Necesita `sharp`. | `node tools/towebp.mjs img` |
| `icono.mjs` | Íconos de la app (180, 192 y 512 px): la nave de frente mitad rosa y mitad azul sobre un fondo espacial como el del juego. Necesita `sharp`. | `node tools/icono.mjs` |
