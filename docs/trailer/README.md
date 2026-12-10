# Tráiler de PostureFix

`PostureFix-trailer.mp4` — 48 s, 1920×1080, 30 fps, con música y efectos.

- `trailer.html`: la animación entera, como función del tiempo (`setT(t)`). Ábrelo en el
  navegador y pulsa para verla y se ve en directo, sin sonido.
- `make-audio.mjs`: sintetiza la banda sonora (`node make-audio.mjs audio.wav`).
- `render.mjs`: dibuja los fotogramas con Playwright y los junta con el audio usando ffmpeg.
- `fonts/`: Big Shoulders Display e Inter (licencia SIL OFL).

No hay datos inventados: la escena del experimento muestra barras con «?» y solo plantea la
hipótesis.

## Tráiler 2 (vertical)

`PostureFix-trailer2.mp4` — 24 s, 1080×1920 (9:16), con música y efectos. Pensado para
WhatsApp, Instagram o TikTok: un gancho rápido, la interfaz de la app en un móvil, la alerta
a pantalla completa, las funciones de la 2.0 y un QR final.

- `trailer2.html` y `make-audio2.mjs`: la animación y su sonido.
- `audio-lib.mjs`: piezas comunes del sonido.
- Se saca con `TRAILER=trailer2 SIZE=1080x1920 node render.mjs <carpeta> <ffmpeg>`; antes hay
  que dejar el audio en `<carpeta>/trailer2.wav` (`node make-audio2.mjs <carpeta>/trailer2.wav`).
  Para el primero, el audio va en `<carpeta>/trailer.wav`.

## Tráiler 3 (2D + 3D, largo)

`PostureFix-trailer3.mp4` — 103 s, 1920×1080, con música y efectos. Mezcla escenas en 2D y en
3D (three.js): la persona encorvándose y el título con el anillo, un móvil con la gravedad y el
ángulo en vivo, y los ejes de la calibración en dos pasos (arriba, delante y lado) con el móvil
inclinándose hacia delante, hacia atrás y de lado. Al final, unas **indirectas** con humor: el horno básico que les ganó en 2025 y la
«revancha» de PostureFix (cuatro «señales» con palabras tapadas, un termómetro que sube y
un anillo que se pone rojo). Es una broma sana, sin nombres ni burlas a nadie.
Y sigue **la pelea épica** (26 s, en 3D): el Horno Básico, con cara de enfadado y guantes de boxeo, contra
PostureFix, un móvil con piernas y la pantalla de cara. Presentación con rayos y nombres que se estampan,
«RONDA FINAL», barras de vida, cámara en movimiento y ataques con nombre (¡PUÑO CALIENTE!, PITIDO, ¡CALOR!,
UNO-DOS-TRES). Luego el horno se pone **sobrecalentado** (ondas de choque, brasas, ¡MEGA LLAMARADA!, ¡PISOTÓN!
con grietas en el suelo) y PostureFix acaba encorvado, hasta que la propia app avisa («¡ENDEREZA LA ESPALDA!»):
se endereza, se llena de aura, esquiva y contraataca (¡ZAS! ×3) y suelta la ¡ALARMA EAS! como rayo final.
K.O., humo, tostadas saltando del horno, foco de victoria y fuegos artificiales. Acaba con «Es una broma: ¡suerte a todos!».

- `trailer3.html`: la animación (2D en SVG, 3D en un lienzo WebGL debajo).
- `3d/scene3d.js`: las escenas en 3D; `build3d.mjs` las compila a `trailer3-3d.js`
  (hace falta `three`: `npm i --no-save three` y, si no está en este proyecto,
  `NODE_PATH=<carpeta>/node_modules`).
- `make-audio3.mjs` (con `audio-lib.mjs` y `audio-music.mjs`): la banda sonora.
- `TRAILER=trailer3 node render.mjs <carpeta> <ffmpeg>`, con el audio en `<carpeta>/trailer3.wav`.
  Usa WebGL por software (SwiftShader), así que va en cualquier equipo, aunque tarda unos 15 min.


## PostureFix NEXT (presentación de anuncios)

`PostureFix-next.mp4` — 102 s, 1920×1080, con música y efectos. Una presentación al estilo de
los eventos de anuncios, toda en motion design 2D:

1. **Intro**: una línea que late, el logo y «NEXT» golpe a golpe.
2. **Agenda** de la presentación.
3. **Versiones**: la línea de tiempo de la 1.0 a la 2.2, con lo que trajo cada una según el
   `CHANGELOG.md`, y un foco en la **2.2** con sus cifras reales (10 rutinas, 15 lecciones,
   3 retos semanales, 11 insignias, 5 perfiles, web instalable, app de macOS y 258 pruebas).
4. **Tráiler de PostureFix ORI**: «Todo empezó con un pitido» → el móvil, la cámara y Aprende
   convergen y nace el logo de ORI (la espalda curvada se endereza dentro de un anillo aurora).
5. **Demostración de ORI**: un **concepto de interfaz** en un móvil (inicio, aviso, progreso y
   otras pantallas). Lo dice en pantalla: es un concepto y la versión final puede cambiar. No
   anuncia funciones concretas.
6. **Fecha de lanzamiento**: PostureFix ORI llega el **23 de enero de 2027**.
7. **Cierre**: «Habrá más anuncios muy pronto».

- `next.html` y `make-audio-next.mjs`: la animación y su sonido.
- `TRAILER=next node render.mjs <carpeta> <ffmpeg>`, con el audio en `<carpeta>/next.wav`
  (`node make-audio-next.mjs <carpeta>/next.wav`).
