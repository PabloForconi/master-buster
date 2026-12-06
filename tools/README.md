# Herramientas

Scripts de Node (sin dependencias) que preparan el arte que usa el juego a partir de las hojas originales (que viven fuera del repo, en `arte/`).

| Script | Qué hace | Uso |
|---|---|---|
| `slice.mjs` | Corta una hoja con varias piezas separadas por espacio transparente, las achica y las guarda como PNG. También exporta `decode`/`encode`/`cropScale` para los otros scripts. | `node tools/slice.mjs <carpeta-hojas> img` (los nombres de hoja y piezas están en `jobs`) |
| `slice7.mjs` | Corta la tira de 7 cuadros de giro de la nave en celdas iguales e imprime la posición de las toberas de cada cuadro (la tabla `ROLL` de `index.html`). | `node tools/slice7.mjs <hoja.png> img` |
| `slicebox.mjs` | Corta una hoja de 3 cajas de mejora. | `node tools/slicebox.mjs <hoja.png> img p_amarilla,p_roja,p_azul` |
