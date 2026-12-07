# MASTER BUSTER — plan

Shooter vertical arcade, competitivo a pantalla dividida: todo lo que matás se le manda a tu rival (con tu color), y todo lo que mata él te llega a vos.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Plataforma | HTML + JS sin motor, canvas 2D, un solo archivo. Migrar después. |
| Campo | 270×480 px internos (9:16 vertical). En versus: dos campos lado a lado. |
| Estética | 90s: sprites pixel art 2D sobre fondo pseudo‑3D (plano estilo Mode 7, nubes en paralaje), filtro CRT opcional. |
| Arte | Generado por código (pixel art en strings). Se reemplaza después. |
| Colores | Jugador rojo, rival azul. Enemigos propios del juego: verdes (iguales para ambos). Enemigos enviados: con el color del que los manda. |
| Controles táctiles | Pad flotante a la izquierda, botón FIRE a la derecha (ráfaga mientras se mantiene). El botón BOMB (60 px) aparece cuando la bomba está cargada, en el centro, entre el pad y el FIRE; los tres a la misma altura. |
| Teclado | Flechas/WASD, Z dispara, X bomba, P pausa, M música. |
| Bomba | Tarda 30 s en cargar y sólo carga mientras NO disparás (la carga se pausa al disparar). Limpia todo: enemigos y balas. Lo que matás con la bomba también va al rival. |
| Vidas | 3. Golpe = vida perdida + invulnerabilidad al reaparecer. |
| Hitbox | Punto chico visible en el centro de la nave (se puede ocultar en pausa). |
| Balas | Densidad intermedia. |
| Disparo | Arranca simple. La caja "P" sube un nivel: simple → doble → triple (uno derecho y dos abiertos); con el triple, da 500 puntos. Al perder una vida volvés a simple. |
| Cajas de mejora | Caen lento haciendo una S (como los básicos que serpentean), sin llegar a los bordes. Salen en horarios FIJOS (18 s, 63 s, 108 s… cada 45 s), iguales para ambos jugadores en versus; sólo el punto de entrada y el sentido de la S son al azar. |
| Enemigos | Básico (1 golpe), Tirador (frena pero no del todo, ráfagas apuntadas), Tanque (aguanta, abanico), Kamikaze (apunta y se lanza). |
| Formaciones | Básicos: fila ondulante, columna que serpentea, V. Con recorrido (giran según el rumbo): arco lateral, pinza desde los dos costados, rizo, vuelta en U, escalera en diagonal y muro con un hueco (sólo con dificultad alta). Nada entra por abajo ni por detrás. |
| Caja de vida | Una de cada tres cajas (108 s, 243 s, 378 s… cada 135 s, iguales para ambos): marco que alterna rojo y blanco (la P, amarillo y blanco; 0,12 s cada uno, sin latido), del mismo tamaño que la P, con la silueta blanca de la nave adentro. Da una vida, con tope de 5; si ya tenés 5, da 1000 puntos. |
| Giro 360° | Con la nave de giro completo (ROSA 360, 8 cuadros): mantener el pad a fondo hacia un lado 0,25 s hace un tonel de 0,7 s. Baja un poco hacia el fondo (82 % del tamaño, dos copias fantasma), esquiva balas y enemigos y sigue disparando. Si esquivó algo: chispas y "¡ESQUIVA!". 1,5 s de espera entre giros. |
| Jefes | Horarios fijos: 150 s y después cada 150 s, alternando AGUIJÓN y ANILLO (img/jefe1-2.png). 2 s de calma, aviso "¡ATENCIÓN!" de 3,5 s, entra y se queda arriba moviéndose de lado a lado. Sin oleadas mientras está. Ataques en orden, avisados 0,6 s antes con los cañones titilando (abanico, ráfagas apuntadas, lluvia / anillo, espiral, ráfagas). Vida 200 + 90 por jefe; con menos de 40 % ataca más seguido. Con menos de 50 % llama una escolta cada 3,2 s que se complica jefe a jefe: 1.º básicos que no disparan, 2.º básicos que disparan, 3.º además kamikazes, 4.º en adelante además tiradores. La bomba le saca 15 %. Si no lo matás en 60 s se va. Al morir limpia las balas y da 5000 × número de jefe. |
| Asteroides rompibles | Se ven como los del fondo (grises teñidos por la capa de color). Tres tamaños: grande (8 golpes) → 2 medianos (3) → 2 o 3 chicos (1) → polvo. Los pedazos nacen en su lugar dentro del que rompiste, se abren a los costados (menos cuanto más grandes) y giran apenas. Todos se dibujan con la luz del mismo lado que los planetas (también los de adorno). Los chicos sólo salen al romper un mediano. Chocarlos te daña. Las balas enemigas también los rompen (sin puntos para vos). Dan puntos por pedazo. Salen sueltos cada tanto entre las oleadas y en una "lluvia de asteroides": evento a mitad de camino entre jefes (75 s y después cada 150 s), con aviso "¡ATENCIÓN!" y sin oleadas mientras dura. |
| Modo | Oleadas infinitas con dificultad creciente y puntaje. |
| Audio | Efectos y música sintetizados (FM estilo 16 bits). Vibración en el celular. |

## Hitos

1. **Prototipo de sensación de juego (1 jugador)** — en curso. Mover, disparar, bomba, 4 enemigos, oleadas, efectos (temblor, hitstop, flashes, partículas, cámara lenta), audio.
2. **Ajuste fino** — probar en el celular y tunear velocidades, cadencias, tiempos de carga, densidad.
3. **Versus local a pantalla dividida** — dos campos, envío de enemigos teñidos, condición de victoria. (El código ya registra cada muerte en un `outbox` para esto.)
4. **Rival fantasma / IA** para probar el envío jugando solo.
5. **Migración** a otra plataforma (a definir).

## Preguntas abiertas

- Condición de victoria del versus (¿última vida?, ¿tiempo?).
- ¿Los enemigos enviados llegan igual o con algún buff?
- Power‑ups: más adelante.
- Asteroides: que el grande, al hacerse polvo del todo, tenga chance de soltar una caja (por ahora sólo da puntos).
- Asteroides en el versus: ¿cuentan para el rival como las naves (se mandan) o no?
