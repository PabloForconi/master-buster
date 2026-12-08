# MASTER BUSTER — plan

Shooter vertical arcade, competitivo: todo lo que matás se le manda a tu rival (con tu color), y todo lo que mata él te llega a vos.
Se juega solo (entrenamiento) o en versus en línea, cada uno en su celular.

## Estado (v1.11, 8 de diciembre de 2026)

- Juego: `index.html` (un solo archivo). Publicado en GitHub Pages (https://pabloforconi.github.io/master-buster/) y en un artifact privado de Claude.
- Se prueba en un iPhone. A GitHub se sube solo cuando el usuario lo pide; cada publicación sube la versión (`VERSION` en `index.html`).
- Imágenes del juego en WebP (`img/`). Los originales en HD, los PNG y lo que ya no se usa quedan en `arte/` (solo en la PC, fuera de git). Las herramientas están en `tools/` (ver `tools/README.md`).
- Todos los números de balance están en el bloque **AJUSTES DE BALANCE**, al principio del script principal.

### Qué cambió en la v1.11 (desde la v1.10)
- **Limpieza:** se sacaron los fondos, naves, colores y cajas viejas que ya no se usaban.
- **Versus:**
  - Un corte de conexión momentáneo ya no termina la partida.
  - Gracia de 10 s avisada a los dos.
  - EMPATE si caen los dos a la vez.
  - Se validan el nombre y los textos del rival.
  - Los enemigos enviados salen en lotes cada 0,25 s, con un máximo de 24 en espera.
  - Arreglos de revancha, salida, cuenta regresiva y sonido.
- **Rendimiento:**
  - Imágenes en WebP (de 2,5 MB a 0,4 MB).
  - Resolución justa de la pantalla.
  - La tercera nebulosa se arma de a poco.
  - Los jefes no demoran la carga.
  - Estelas y degradados preparados una sola vez.
  - En pausa se dibuja una sola vez.
- **Balance:**
  - Morir quita un solo nivel de disparo.
  - Si el jefe se escapa, la dificultad baja igual que si muriera.
  - Los techos (enemigos a la vez, ritmo de oleadas, disparo de los básicos) suben con cada jefe.
  - Dificultad más suave al inicio y subida más lenta. Ver "Bot de dificultad".
- **Ícono nuevo:** nave de frente, mitad rosa y mitad azul, sobre nebulosa (`tools/icono.mjs`). En el iPhone se ve al volver a agregar el juego a la pantalla de inicio.
- **"Reducir movimiento"** del sistema respetado en las animaciones nuevas.

### Bot de dificultad
- **Qué es:** un piloto automático que juega partidas enteras a toda velocidad (12 minutos de juego en unos 2 s). Para cada vida perdida anota en qué segundo fue y qué la causó: bala, bala curva, nave, asteroide, y el ataque del jefe si había uno. Sin sonido y sin tocar el récord.
- **Cómo se usa:** botón **BOT** del panel de prueba (`?debug`, juega 5 partidas), o `MB.bot({runs:40,minutes:30})` en la consola.
- **Cómo es su juego:** no usa el tonel y tiene reflejos perfectos, así que es una guía, no una regla.
- **Cómo comparar:** el azar pesa mucho, así que hay que hacerlo con 40 a 80 partidas por prueba y con la misma medida (vidas perdidas por tramo de 2:30).
- **Resultados (80 partidas cada uno):**

| | v1.10 | v1.11 |
|---|---|---|
| Primera vida perdida (mediana) | 2:02 | 4:07 |
| Duración (mediana) | 7:00 | 13:08 |
| Vidas por tramo de 2:30 | 0,96 · 1,03 · 0,94 · **2,23** · 1,53 · 2,13 | 0,35 · 0,68 · 0,47 · 0,97 · 0,88 · 1,47 |

- **Lo que se vio:**
  - El AGUIJÓN (jefes 1, 3 y 5) es más difícil que el ANILLO, sobre todo por la pinza (balas que curvan). Por eso la pinza ahora baja a 90 en vez de 115.
  - El tercer jefe sigue un poco por encima de los tramos de al lado, pero ya no es un pico.
  - Al principio, lo que más mata son las balas de los enemigos comunes y los kamikazes.
  - Con el disparo apretado, la bomba no se carga nunca.

### Pendiente
- **Probar en el iPhone:** el arranque nuevo (¿quedó bien o demasiado fácil?), las imágenes WebP, el ícono y un versus real entre dos celulares. Los arreglos de conexión solo se probaron simulados.
- **Opcional:** que el bot use el tonel, para medir más parecido a una persona.
- **Decidido dejar como está** (no proponer de nuevo salvo que cambie algo): la bomba (carga solo sin disparar), el tonel (0,7 s cada 2,2 s) y los escoltas del jefe (dan puntos y se mandan al rival).

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Plataforma | HTML + JS sin motor, canvas 2D, un solo archivo. Instalable en el iPhone (pantalla completa). |
| Campo | 270×480 unidades (9:16 vertical); el fondo se estira a los costados si la pantalla es más ancha. |
| Estética | Espacio: nebulosas generadas en grises y teñidas por una capa de color (rosa arriba y celeste abajo; al revés con la nave azul), estrellas en capas, planetas y asteroides de adorno. Planeta en la portada. |
| Arte | Ilustrado (naves, enemigos, jefes, cajas, asteroides, logo), en `img/*.webp`. Las variantes de color se tiñen por código al cargar. |
| Colores | Nave rosa (en versus, el que crea la sala elige rosa o azul). Enemigos propios del juego: verdes. Enemigos enviados: del color del que los manda. |
| Controles táctiles | Pad flotante a la izquierda, botón FIRE a la derecha (ráfaga mientras se mantiene). El botón BOMB aparece cuando la bomba está cargada. Opción para zurdos. |
| Teclado | Flechas/WASD, Z dispara, X bomba, P pausa, M música. |
| Bomba | Tarda 30 s en cargar y sólo carga mientras NO disparás. Limpia enemigos y balas; al jefe le saca 15 %. Lo que matás con la bomba también va al rival. |
| Vidas | 3. Golpe = vida perdida + invulnerabilidad al reaparecer. |
| Disparo | Arranca simple. La caja "P" sube un nivel: simple → doble → triple; con el triple, da 500 puntos. Al morir se pierde un nivel. |
| Cajas de mejora | Caen lento haciendo una S. Horarios FIJOS (18 s, 63 s, 108 s… cada 45 s), iguales para ambos jugadores. Una de cada tres es de vida (roja y blanca): da una vida, tope 5; con 5, da 1000 puntos. La P es amarilla y blanca. |
| Enemigos | Básico (1 golpe), Tirador (ráfagas apuntadas), Tanque (aguanta, abanico), Kamikaze (apunta y se lanza). Formaciones variadas; nada entra por abajo ni por detrás. |
| Giro 360° (tonel) | Mantener el pad a fondo hacia un lado 0,25 s: tonel de 0,7 s que esquiva balas y enemigos y sigue disparando. 1,5 s de espera entre giros. |
| Jefes | Horarios fijos: 150 s y después cada 150 s, alternando AGUIJÓN y ANILLO. Aviso de 3,5 s, sin oleadas mientras está, ataques avisados 0,6 s antes. Vida 160 + 60 por jefe. Con menos de 50 % llama escoltas cada vez más difíciles. Si no muere en 60 s se escapa (y la dificultad baja igual). |
| Dificultad | Sube 1 cada 120 s; después de cada jefe vuelve un poco atrás y sube 1 cada 240 s. Los techos suben con cada jefe. Todo en AJUSTES DE BALANCE. |
| Asteroides rompibles | Tres tamaños (grande → medianos → chicos → polvo). Sueltos entre oleadas y en una "lluvia de asteroides" a mitad de camino entre jefes. Chocarlos daña. |
| Versus en línea | Supabase realtime (canal `mb-CODIGO`). Nombre de 3 letras. Cuenta regresiva, revancha con serie, rendirse en vez de pausa, 10 s de gracia si el rival sale de la app, EMPATE si caen los dos a la vez. |
| Audio | Efectos y música sintetizados (FM estilo 16 bits). Vibración en el celular. |

## Preguntas abiertas

- ¿Los enemigos enviados llegan igual o con algún buff?
- Asteroides: que el grande, al hacerse polvo del todo, tenga chance de soltar una caja (por ahora sólo da puntos).
- Asteroides en el versus: ¿cuentan para el rival como las naves (se mandan) o no?
