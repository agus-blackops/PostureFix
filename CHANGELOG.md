# Cambios

## 3.0.0-beta.1

Primera beta de **PostureFix ORI**, que sale el 23 de enero de 2027. De momento ORI está en la
app de móvil; la web y el escritorio funcionan como en la 2.2 y solo cambian de número e icono.
Avisa igual que siempre: pitido, cuenta y alarma.

**Calibración automática**

- Se acabó calibrar antes de empezar: pulsas, guardas el móvil y te sientas recto. La app espera a
  que el móvil salga de la mano, exige unos segundos de quietud y aprende tu postura.
- Si el móvil cambia de sitio a mitad de sesión, se calla y aprende otra vez, en vez de pedirte
  que recalibres.
- Aprende la postura que tengas en ese momento: por eso pide sentarse recto y no se corrige sola
  después (acabaría dando por buena la mala postura).
- La calibración manual sigue en Ajustes. Quien ya tenía un perfil calibrado sigue en manual y no
  pierde nada. La manual en dos pasos es la única que distingue echarse hacia atrás.

**Plan diario**

- En Hoy, tres o cuatro cosas concretas: el objetivo, una sesión con una meta un 10 % mejor que tu
  última semana, una rutina (de espalda o cuello si te has encorvado bastante) y la lección del día.
- Sustituye a las tarjetas sueltas del objetivo y del consejo. La rutina depende de Labs; el resto
  es gratis.

**Interfaz aurora**

- Paletas nuevas, clara y oscura, con el contraste de los textos comprobado por tests. El naranja
  queda para lo que siempre significó: «enderézate».
- Logo e icono nuevos. En la pantalla de Hoy el logo está vivo: su espalda se curva con la tuya.
- El modo feria pasa a llamarse **modo demostración** y va al final de Ajustes.

## 2.2.0

La actualización grande de contenido, mejoras técnicas y compatibilidad. Lo que se mide y la
secuencia de la alerta no cambian.

**Contenido**

- **Diez rutinas de estiramientos** (antes tres): se suman ojos (regla 20-20-20), muñecas y manos,
  zona lumbar, pausa de un minuto, «en clase, sin que se note», piernas y circulación, y respirar
  un minuto. Salen ordenadas según el perfil activo.
- **Aprende** (gratis, sin Labs): un consejo del día en Hoy que abre quince lecciones en cuatro
  categorías (tu puesto, hábitos, móvil y mochila, mitos) y una lista de comprobación del puesto
  con diez pasos que se guarda en el móvil.
- **Retos semanales**: tres cada lunes, de una lista que rota; salen del historial y del nuevo
  registro de estiramientos.
- **Insignias**: de seis a once (dos semanas, diez horas con buena postura y tres de estiramientos).
- **Dos perfiles nuevos**: Estudiando y Jugando, con más margen y aviso con cuenta, sin alarma. Los
  perfiles ya calibrados no se tocan; los nuevos arrancan con sus valores por defecto.

**Compatibilidad**

- **Web instalable y sin conexión** (manifiesto y service worker): se instala desde Chrome, Edge o
  Safari y, tras la primera visita, abre sin red.
- **Comprobación del navegador** antes de pedir la cámara: explica con palabras claras qué falta
  (conexión segura, WebAssembly, navegador interno de otra app) y avisa de navegadores antiguos o
  sin aceleración gráfica.
- **App de escritorio para macOS** (dmg para Apple Silicon e Intel, sin firmar: ver el README).
- `engines` y `.nvmrc` fijan Node 20 o superior.

**Seguridad y mejoras técnicas** (de la auditoría de la 2.1)

- Escritorio: los enlaces externos solo se abren si son `https`; la ventana no navega fuera de
  `app://`; las rutas de `dist` se comprueban con `path.relative`; la segunda copia solo puede
  relanzar un ejecutable que se llame PostureFix. La lógica está en `desktop/security.js`, con tests.
- Web: **Content-Security-Policy** estricta (bloquea además una petición de registro de MediaPipe a
  Google) y modelo comprobado por **SHA-256** en la compilación y al bajarlo del CDN.
- CI: permisos mínimos (`contents: read`) en los tres workflows.
- Prototipo Apoyo Ya: CSP y service worker que solo guarda respuestas correctas.
- Tests: de 194 a 258, con pruebas nuevas de perfiles (que no tenían) y de la hoja Aprende.

## 2.1.0

La actualización para la feria: modo feria en el móvil, la versión de portátil
publicada en internet con su QR, y arreglos. Lo que se mide no cambia.

**Modo feria (móvil)**

- Nuevo interruptor en Ajustes → Feria. Pita al segundo de encorvarse (umbral
  como mucho de 18°), la alarma se corta sola a los 6 s y suena más baja
  (volumen máximo del 70 %; el tono EAS, solo con auriculares).
- En Hoy aparece una tarjeta con el botón **Demostración**, que enseña la
  secuencia entera sin tener que agacharse, y otro para salir del modo.
- No mira el horario ni el recordatorio para levantarse, avisa aunque esté
  puesta la sesión de control y no guarda nada en el historial: son visitantes
  encorvándose a propósito, no datos del experimento.

**PostureFix Web**

- Nuevo workflow **Web** que construye la versión de webcam y la publica en
  GitHub Pages: `https://agus-blackops.github.io/PostureFix/`. En los PR solo
  la construye para comprobar que no se rompe.
- El panel de la feria lleva un **QR** a esa dirección, y la app de móvil un
  enlace en Ajustes → Acerca de.

**Arreglos y pulido**

- Escritorio: si al abrir una versión ya había otra abierta en la bandeja, la
  app dice qué versión es cada una y deja elegir con cuál seguir, en vez de
  mostrar la vieja sin más. Funciona a partir de que la abierta sea la 2.1.
- Escritorio: la versión aparece en el icono de la bandeja y en su menú.
- Portátil: cuando la cámara no se abre, la app dice por qué y qué tocar en
  vez de enseñar el error en inglés. Con «Permission denied by system» explica
  dónde se desbloquea en Windows (Privacidad y seguridad → Cámara, también para
  las aplicaciones de escritorio), recuerda la tecla de la cámara de los
  portátiles ASUS y ofrece los botones «Abrir ajustes de la cámara» y «Probar
  otra vez». También distingue el permiso denegado en el navegador, la cámara
  ocupada por otra aplicación y la falta de cámara.
- Portátil: la cámara se abre aunque la de siempre falle. Prueba primero la
  elegida, luego las normales y la de infrarrojos (la de Windows Hello, que en
  muchos ASUS sale la primera y no ve bien a la persona) la última; si acaba
  abierta la de infrarrojos y hay otra, cambia sola. Nuevo selector **Cámara**
  en Ajustes → Detector, que dice cuál se está usando. Si Windows no ve
  ninguna cámara, lo dice y explica cómo encenderla (tecla de la cámara,
  MyASUS, Administrador de dispositivos).

## 2.0.0

La app de móvil hecha de nuevo desde cero, con más precisión, ajustes nuevos, APK
para Android y PostureFix Labs gratis tres meses. La versión para portátil y la de
escritorio sólo cambian de número.

**App nueva**

- Pantallas, navegación y diseño rehechos: cuatro pestañas (**Hoy**, **Progreso**,
  **Labs** y **Ajustes**) con una barra de cristal flotante, en vez de una pantalla
  con hojas encima.
- **Hoy**: el anillo con el ángulo y, con la calibración en dos pasos, cuánto es
  hacia delante y cuánto hacia un lado; el perfil activo, avisos claros (sin
  calibrar, móvil movido, fuera de horario, calibración temblorosa) y el próximo
  descanso.
- **Progreso**: racha, semana, el experimento y el historial juntos.
- **Calibración guiada** en una hoja propia: cuenta atrás con voz, los dos pasos
  con su barra, y un resumen al acabar (cuánto temblaba, cuánto te inclinaste).
- El núcleo probado de la 1.x (la máquina de estados de la alerta, el filtro, la
  detección de móvil movido, el historial) se mantiene con todos sus tests.

**Más precisión**

- **Fusión de sensores**: la gravedad sale de juntar acelerómetro y giroscopio
  (`DeviceMotion`), ya separada del movimiento propio. Se puede seguir midiendo
  al caminar y sólo se descartan los golpes de verdad. Sin giroscopio, vuelve al
  acelerómetro solo.
- **Calibración en dos pasos**: espalda recta y luego un poco inclinado hacia
  delante. La app aprende qué es «delante» esté como esté el móvil en el
  bolsillo y separa la inclinación hacia delante, hacia atrás y hacia los lados.
  Echarse hacia atrás en la silla ya no cuenta como encorvarse.
- **Ventana más quieta**: de los 3 s de calibración se usa el segundo y medio
  más estable, así que el temblor de tocar la pantalla no entra en la medida.

**Ajustes nuevos**

- **Perfiles**: Sentado, De pie y En clase, cada uno con su calibración, su
  umbral, su margen y hasta dónde avisa (En clase sólo pita).
- **Horario de vigilancia**: días y franja horaria; fuera de horario no avisa ni
  cuenta tiempo.
- **Recordatorio para levantarse**: cada 15–120 minutos sentado (45 por
  defecto); caminar un rato reinicia la cuenta.
- **Tema claro**: claro, oscuro o el del sistema.
- Al abrir la 2.0, la calibración y los ajustes de la 1.x pasan al perfil
  Sentado.

**App para móvil (APK)**

- Nuevo workflow **App de móvil**: GitHub compila el APK de Android y, al
  etiquetar una versión, lo adjunta al Release junto a los ejecutables de
  escritorio (`PostureFix-2.0.0.apk`).

**PostureFix Labs**

- **Gratis 90 días** desde la primera vez que se abre la 2.0, sin tienda ni
  datos; la pestaña de Labs dice cuántos días quedan. Después sigue la
  suscripción de 0,99 €/mes o 7,99 €/año.

## 1.1.3

Un aire a Things sobre el cristal y Expressive de la 1.1.2, ajustes nuevos,
PostureFix Labs con su suscripción y animaciones más pulidas. Se mide y se
avisa igual que antes.

**Estilo Things**

- Más aire entre tarjetas y un fondo más tranquilo: los dos resplandores bajan
  de intensidad para que mande el contenido, en el móvil y en el portátil.
- Títulos de sección con su icono de color, como los proyectos de Things.
- Casillas que se marcan con un pequeño golpe y una marca que se dibuja de
  izquierda a derecha, y el «quesito» de progreso de los proyectos para el
  objetivo del día y el paso de cada estiramiento.
- Iconos dibujados en vez de símbolos de texto, para que se vean igual en
  cualquier móvil.

**Ajustes nuevos**

- **Hasta dónde avisa**: solo el pitido, pitido y cuenta, o la secuencia entera.
  Con «solo pitido» vuelve a pitar tras el descanso si sigues agachado; en los
  tres casos el último aviso cuenta como alerta. «Probar alerta» respeta el
  nivel elegido. Está también en la versión de portátil.
- **Toques al pulsar**: la vibración suave de la interfaz tiene interruptor
  propio y ya no depende de la vibración de las alertas.
- **PostureFix Labs** tiene su fila arriba de los ajustes.

**PostureFix Labs**

- **Objetivo diario y rachas**: minutos de buena postura al día (30 por defecto,
  de 10 a 240), días seguidos cumpliéndolo, la mejor racha y seis insignias. La
  racha no se rompe hasta medianoche.
- **Informe semanal**: los últimos siete días en barras de buena y mala postura,
  con el porcentaje encorvado, los minutos rectos, las alertas, el mejor día y
  la comparación con la semana anterior.
- **Estiramientos guiados**: tres rutinas de unos dos minutos (cuello, hombros y
  espalda) con temporizador, voz, pausa y saltos entre pasos. La pantalla se
  queda encendida mientras dura.
- Cada experimento se enciende o se apaga con su casilla.
- **Suscripción** de 0,99 € al mes o 7,99 € al año (un 33 % menos) con
  RevenueCat, que cobra por la App Store y Google Play. Los precios que se
  enseñan son los de la tienda en la moneda de cada país. Incluye restaurar
  compras, pagos pendientes, enlace para gestionar o cancelar y avisos claros
  si algo falla. Vigilar la postura y las alertas siguen siendo gratis.
- Sin claves de RevenueCat, en Expo Go o en la web, Labs sale como «no
  disponible» y el resto de la app funciona igual. Los pasos para darlo de alta
  están en el README.

**Animaciones**

- Las hojas (ajustes, Labs, estiramientos) suben con un muelle, oscurecen el
  fondo a la vez y se cierran arrastrándolas hacia abajo; al bajar no rebotan.
- El control segmentado desliza su pastilla hasta la opción elegida.
- Las barras del informe semanal crecen escalonadas y la racha rebota al subir.
- Todo sigue parándose con «reducir movimiento».

**Calidad**

- El panel de la feria decía que la webcam analiza treinta fotogramas por
  segundo; por defecto son quince (treinta es el máximo).
- En la web, un icono SVG dentro de un botón de cristal quedaba debajo del
  desenfoque y se veía apagado.
- 22 tests nuevos (145 en total).

## 1.1.2

Material 3 Expressive encima del cristal de la 1.1.1, animaciones nuevas y una
tanda de arreglos de calidad. Se mide y se avisa igual que antes.

**Material 3 Expressive**

- **Anillo ondulado.** El tramo recorrido del medidor es la onda del indicador
  de Expressive, y su altura dice cuánto urge: liso con la postura bien, ondas
  suaves al agacharte y fuertes, y más rápidas, en la cuenta atrás y la alarma.
  La pista se queda lisa y la marca blanca sigue señalando el umbral.
- **Formas que se transforman.** Detrás de la cifra hay una forma que cambia
  con el estado: círculo en pausa, «galleta» con la postura bien, flor al
  asustarte y estallido en la alarma. Pasa de una a otra con un rebote. La
  alarma a pantalla completa lleva un estallido enorme girando detrás del texto.
- **Indicador de carga de Expressive.** Mientras se calibra, o mientras el
  portátil enciende la cámara y carga el detector, una forma se va
  transformando en la siguiente y gira, en vez de quedarse todo quieto.
- **Botones que cambian de forma.** Al pulsarlos la cápsula se cuadra un poco.
  El botón principal, cuando está vigilando, pasa a rectángulo redondeado: es
  el estado «seleccionado» de un botón conmutable.
- **Grupo de botones conectado.** «Calibrar» y «Probar alerta» van pegados, con
  las esquinas de dentro casi rectas. El que pulsas se ensancha y empuja al
  otro.
- **Movimiento con muelles de verdad.** Todo lo que se mueve usa los tokens de
  movimiento de Expressive, con su razón de amortiguamiento y su rigidez
  (`src/core/spring.ts`). Hay muelles espaciales, que rebotan un poco, para
  forma y posición, y muelles de efectos, que no rebotan, para color y opacidad.
  En el portátil los mismos muelles se convierten en curvas CSS `linear()`.

**Animaciones nuevas**

- Las tarjetas entran escalonadas: suben un poco y aparecen, una detrás de otra.
- La cápsula del estado da un pequeño rebote cada vez que cambia.
- El anillo persigue la inclinación con un muelle en vez de saltar.
- Todo se para si el sistema pide reducir el movimiento: en el móvil con el
  ajuste de accesibilidad y en el portátil con `prefers-reduced-motion`.

**Calidad**

- **Móvil: menos redibujados.** La pantalla se redibujaba con cada lectura del
  acelerómetro, 20 veces por segundo. Ahora lo hace como mucho 10 veces, y al
  instante cuando cambia de fase. La máquina de estados sigue recibiendo todas
  las lecturas; lo que baja es el gasto de batería.
- **Móvil: el motor ya no puede retroceder.** El estado del motor se copiaba del
  último pintado en cada render. Con el redibujado limitado, eso habría hecho
  retroceder a la máquina una lectura. Ahora solo lo escribe quien lo cambia.
- **Portátil: cambio de modelo.** Si el modelo nuevo no cargaba, la app se
  quedaba sin detector y sin decir nada. Ahora sigue el de antes y lo avisa.
  Además, un segundo cambio mientras cargaba el primero se ignoraba: el
  detector se quedaba con un modelo distinto del que marcaban los ajustes.
- **Portátil: arranque doble.** Empezar a vigilar y calibrar a la vez (o la
  tecla C justo después de Empezar) abría dos cámaras y dos detectores. Ahora
  esperan al mismo arranque.
- **Portátil: error de cámara.** Si falla la cámara, el recuadro lo dice y
  explica qué revisar, en vez de quedarse con «la cámara se enciende al
  calibrar».
- **Móvil: titular de la alarma.** Su tamaño sale del ancho de la pantalla, así
  que cabe en una línea en cualquier móvil sin depender de ajustes que no todas
  las plataformas respetan.
- **Una sola tabla de urgencias.** La urgencia y la forma de cada fase viven en
  un solo sitio (`src/core/expression.ts`), igual para el móvil y el portátil.
- 28 tests nuevos (123 en total): física de los muelles, geometría de la onda y
  de las formas, y la expresión de cada fase.

## 1.1.1

Rediseño al estilo de Apple y una tanda de arreglos de calidad. Se mide y se
avisa igual que en la 1.1.0.

**Aspecto**

- **Materiales de cristal.** Tarjetas, botones y ajustes son ahora de cristal.
  En iOS 26 se usa Liquid Glass de verdad (`expo-glass-effect`). En iOS anterior
  se usan los materiales de desenfoque del sistema (`expo-blur`). En Android se
  pinta un cristal translúcido con su filo de luz. En la versión de portátil es
  `backdrop-filter`.
- **El fondo se tiñe con la postura.** Sobre un negro cálido hay dos
  resplandores. El de arriba es siempre el naranja de la marca. El de abajo pasa
  con un fundido a verde, amarillo o rojo según el estado.
- **Anillo al estilo de Actividad.** El medidor es un anillo que se llena con la
  inclinación, con extremos redondeados y una marca blanca en el umbral. En el
  móvil está hecho sin SVG, con dos semianillos que giran. En el portátil es un
  SVG.
- **Tipografía y colores de Apple.** Se usa la escala de Dynamic Type (título
  grande de 34 pt, cuerpo de 17 pt…) con San Francisco redondeada para las
  cifras. Los colores de estado son los del sistema (verde, amarillo y rojo). El
  acento vuelve a ser el naranja de la marca (#FF7A29), con texto oscuro encima
  para que se lea.
- **Ajustes como en iOS.** Son grupos con cabecera y nota al pie, «steppers» de
  − y +, interruptores de iOS y una hoja con asa y «Listo». En el portátil hay
  además deslizadores que pintan el tramo recorrido y un control segmentado para
  la precisión del detector.
- **Botones que responden.** Se encogen al pulsar y vuelven con un rebote corto.
  En el móvil dan un toque háptico suave, que respeta el ajuste de vibración.

**Experiencia de uso**

- «Antes de empezar» es ahora una lista de tres pasos numerados.
- Mientras te agachas, la app dice cuánto falta para el pitido («Pitido en
  1,4 s») en vez de solo enseñar una barra.
- **La calibración ya no falla en silencio.** Si no junta lecturas fiables
  porque te movías, lo dice y ofrece repetir.
- No se puede calibrar dos veces a la vez, ni empezar a vigilar a mitad de una
  calibración. La prueba de la alerta tampoco se solapa consigo misma. Los
  botones se apagan y dicen qué está pasando («Calibrando… 3/8», «Sonando…»).
- Borrar el historial en el móvil pide confirmación, como ya hacía el portátil.
- Los «steppers» se apagan al llegar a su límite, en vez de aceptar toques que
  no hacen nada.
- **Portátil.**
  - Mientras la cámara está apagada, un recuadro explica que se enciende al
    calibrar.
  - El título grande se recoge en la barra de cristal al desplazarse.
  - «Resultados» ocupa el hueco bajo la cámara en pantallas anchas.
  - Hay atajos de teclado: Espacio empieza o para, C calibra y P prueba la
    alerta.
- Más accesibilidad: el medidor y los avisos se anuncian al lector de pantalla,
  y los botones llevan su pista de lo que hacen.

**Calidad**

- **Ajustes corruptos.** Los ajustes guardados se validan campo a campo.
  - En el portátil, un volumen corrupto llegaba como `NaN` al audio.
  - En los dos, un sí/no guardado como texto (`"false"`) se tomaba por
    verdadero.
  - Ahora cada valor raro vuelve a su valor por defecto (`src/core/validate.ts`).
- **Formatos compartidos.** Duraciones, porcentajes y grados se formatean en un
  solo sitio (`src/core/format.ts`), en vez de en dos copias. Los segundos van
  con dos cifras («3 min 05s»), las sesiones largas pasan a horas
  («1 h 02 min») y los porcentajes llevan coma decimal.
- **Pasos exactos.** El paso de los ajustes numéricos se redondea: bajar el
  volumen de 5 en 5 ya no guarda valores como 0,9000000000000001.
- **Descarga del CSV.** El enlace temporal se libera un segundo después en vez
  de en el mismo instante, que en algunos navegadores cancelaba la descarga.
- 25 tests nuevos (95 en total).

## 1.1.0

Versión de aspecto: la app pasa a Material Design 3 de arriba abajo, con los
mismos avisos y la misma forma de medir.

- **Un solo sistema de diseño en los tres sitios.** `src/ui/theme.ts` define los
  roles de color de M3 (primary / onPrimary / primaryContainer…), la escala de
  formas, la rejilla de 4 dp, los niveles de elevación y la escala tipográfica;
  la hoja de estilos de la versión de portátil repite los mismos valores como
  variables CSS. Antes cada pantalla elegía su color a mano, así que móvil y
  portátil se parecían de lejos y no de cerca.
- **Componentes de verdad, no cajas sueltas** (`src/ui/material.tsx`): botones
  relleno / tonal / contorno / texto con su capa de estado al pulsar, FAB
  extendido, tarjetas rellenas y elevadas, chips de asistencia, filas de lista,
  separadores e indicador lineal con la marca del umbral.
- **Paleta derivada del naranja de siempre.** El color fuente (#FF7A29) genera
  el tema oscuro: fondo cálido, primary claro para lo importante y las familias
  propias `success` y `warning` para «postura correcta» y «te estás agachando»,
  que M3 no define.
- **Ajustes en hoja inferior**, con asa de arrastre, secciones y filas de lista:
  cada opción tiene su explicación debajo y el control a la derecha.
- **La alerta a pantalla completa ya no es translúcida.** Parpadeaba bajando la
  opacidad, así que se transparentaba la app y perdía fuerza; ahora alterna dos
  colores opacos y tapa la pantalla entera.
- **En pausa el medidor va en gris**, no en verde: el verde significa «postura
  correcta» y en pausa no se está midiendo nada.
- **Arreglos de la versión de portátil**: los avisos y la leyenda respetan el
  atributo `hidden` (antes el `display: flex` lo pisaba y el aviso de sensor
  movido se veía siempre), la tira de sesiones no reserva hueco cuando está
  vacía y el titular de la alarma ya no se solapa con el texto de debajo.
- **Detalles de accesibilidad**: foco visible en todos los controles y respeto a
  `prefers-reduced-motion`, que apaga el parpadeo.

## 1.0.2

Versión centrada en medir mejor: los mismos avisos, pero sobre un número más
fiable.

- **Suavizado nuevo: mediana de 3 + filtro adaptativo** («one euro»). El paso
  bajo anterior obligaba a elegir entre ruido y retardo. Medido sobre un
  escalón de 40°, a los 200 ms el ángulo va por 38,7° en vez de 22,6°: la
  alerta deja de llegar tarde. Y un fotograma suelto en el que el detector se
  inventa un hombro ya no mueve la medida ni una décima, cuando antes la
  desplazaba 6°.
- **Calibración con mediana en vez de media.** Un respingo al final de la
  cuenta ya no tuerce la referencia de toda la sesión. Además se mide cuánto
  bailaban las lecturas y la app avisa si conviene repetir.
- **Detecta que le han movido el sensor.** Si tras un meneo el ángulo pega un
  salto, la app deduce que el móvil se ha deslizado en el bolsillo o que han
  movido el portátil: pone la vigilancia en pausa y pide recalibrar, en lugar
  de disparar alarmas por una postura que nadie tiene. Era la causa número uno
  de avisos falsos.
- **Modelo de detección más preciso en la versión de webcam** (9,4 MB en vez de
  5,8), seleccionable en ajustes: si el portátil va justo, se vuelve al ligero.
- **Modo feria**: un botón deja los tiempos cortos para el stand —la secuencia
  completa en unos 5 s en vez de 8,3— y los devuelve al salir.

## 1.0.1

Versión preparada para la feria de ciencias: además de avisar, la app ahora **mide si avisar
sirve de algo**.

- **Sesión de control.** Mide y registra exactamente igual, pero no pita, no habla, no vibra ni
  enseña la pantalla de alerta. Es el grupo con el que comparar.
- **Historial y resultados.** Cada sesión se guarda con su tiempo encorvado y sus alertas, y la
  app calcula cuánto baja el tiempo en mala postura gracias a los avisos. Si falta alguno de los
  dos grupos lo dice en vez de inventarse una conclusión. La versión de portátil añade un gráfico
  por sesión y descarga en CSV.
- **No se cuela quien pase por detrás.** Con varias personas a la vista, la webcam mide a la de
  hombros más anchos, que es la más cercana a la cámara.
- **Panel para el stand** (`docs/panel-feria.html`): hipótesis, variables, los dos métodos de
  medición con diagramas, la secuencia de aviso y la ficha técnica. Con estilos de impresión.
- El ejecutable de escritorio adelgaza de 193 MB a unos 117 MB: ya no se lleva dentro las
  dependencias de la app de móvil.
- La versión aparece en la app, en la web y en el panel, tomada del `app.json` y del
  `package.json` para que no haya dos sitios que actualizar.

## 1.0.0

Primera versión.

- App de móvil (Expo) que vigila la postura con el acelerómetro: al agacharse más del umbral
  durante unos segundos suena un pitido de susto, después la voz cuenta «uno, dos, tres» y por
  último salta la alerta fuerte, con el tono de emergencia EAS (853 + 960 Hz) si hay auriculares
  y una sirena de dos tonos si no.
- Módulo nativo propio (Kotlin y Swift) para detectar la ruta de audio.
- Versión para portátil que mide la postura con la webcam usando MediaPipe Pose, compartiendo la
  misma máquina de estados y los mismos sonidos.
- Envoltorio de escritorio (Electron) que se abre con doble clic y sigue vigilando desde la
  bandeja del sistema, con los ejecutables construidos en los runners de GitHub.
