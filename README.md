# PostureFix

App móvil (iOS y Android) que vigila tu postura con los sensores de movimiento del teléfono: si te
agachas demasiado tiempo, suena un pitido fuerte que te pega el susto; si sigues agachado,
la voz cuenta **"uno… dos… tres"** y salta una alerta fuerte con notificación de máxima
prioridad, vibración larga y un tono continuo. Con auriculares puestos, ese tono es la señal
de atención **EAS** (853 Hz + 960 Hz), la misma que precede a los avisos de tornado.

Hecha con Expo (React Native + TypeScript). Hay dos versiones que comparten la misma
secuencia de alerta: la **app de móvil**, que mide con el acelerómetro y el giroscopio, y la
**versión para portátil**, que mide con la webcam.

La **2.0** rehace la app de móvil desde cero (pantallas, navegación y diseño) sobre el mismo
núcleo probado, y mide con más precisión: gravedad de la fusión de sensores, calibración en dos
pasos que sabe distinguir encorvarse de echarse hacia atrás, y perfiles para sentado, de pie y
en clase. La versión para portátil sólo cambia de número.

La **2.2** es la actualización grande de contenido y compatibilidad: diez rutinas de estiramientos,
una sección **Aprende** con consejos y la lista de comprobación del puesto, retos semanales,
más insignias, dos perfiles nuevos (**Estudiando** y **Jugando**), la versión web instalable y
con modo sin conexión, una app de escritorio para macOS y varios endurecimientos de seguridad.

**PostureFix ORI (3.0)**, en beta, sale el 23 de enero de 2027: la app de móvil aprende sola tu
postura recta al empezar, propone un plan para cada día y estrena la interfaz aurora.

## Cómo funciona

### Detección

El teléfono sabe hacia dónde cae la gravedad en sus propios ejes. Al calibrar con la espalda
recta se guarda esa dirección; a partir de ahí, **el ángulo entre la gravedad guardada y la
actual es cuánto te has inclinado**. Girar sobre ti mismo no cambia ese ángulo, así que el
método sólo reacciona a agacharse o ladearse, no a cambiar de orientación.

- **Fusión de sensores** (2.0): la gravedad se pide a `DeviceMotion`, que iOS y Android
  calculan juntando acelerómetro y giroscopio, y llega ya separada del movimiento propio. Al
  caminar apenas tiembla, así que se puede seguir midiendo. Si el móvil no tiene giroscopio
  (o no da lecturas completas en 1,5 s), se vuelve al acelerómetro solo, como en la 1.x.
- **Calibración en dos pasos** (2.0): primero con la espalda recta y luego inclinándote un
  poco hacia delante. Con el segundo paso la app aprende qué es «delante» en los ejes del
  móvil, esté como esté en el bolsillo, y separa la inclinación en **hacia delante/atrás** y
  **hacia un lado**. Echarse hacia atrás en la silla ya no cuenta como encorvarse (se puede
  activar si se quiere). Con un solo paso se mide el ángulo total, como antes.
- Las lecturas se suavizan con un filtro adaptativo (ver [Cómo se afina la medida](#cómo-se-afina-la-medida)).
- Se descartan las lecturas con un golpe de verdad (más de 0,45 g de aceleración propia con
  fusión; con el acelerómetro solo, las que se alejan de 1 g más de 0,22 g): los contadores
  se congelan en vez de avisar de algo que no ha pasado.
- La entrada y salida del estado "agachado" usan histéresis (6°) para que no parpadee.

### Secuencia de alerta

| Paso | Cuándo | Qué pasa |
| --- | --- | --- |
| 1 | Te agachas más del umbral (22° sentado, 20° de pie) | La barra de margen empieza a llenarse |
| 2 | Sigues agachado 4 s (5 s de pie; configurable) | **Pitido fuerte** de dos tonos + vibración |
| 3 | Sigues agachado 1,6 s más | La voz cuenta **"uno… dos… tres"** con números a pantalla completa |
| 4 | Sigues agachado | **Alerta fuerte**: notificación de máxima prioridad, pantalla roja parpadeante, vibración en bucle y tono continuo (**EAS** con auriculares, sirena de dos tonos por altavoz) |
| 5 | Te enderezas 0,8 s | Todo se apaga, la voz dice "Bien, espalda recta" y empieza un descanso de 4 s |

Por seguridad la alarma nunca suena más de 45 s seguidos. Cada perfil puede quedarse en el
pitido o en la cuenta (el de clase, por defecto, sólo pita).

### Auriculares

El módulo nativo local [`modules/headphones`](modules/headphones) consulta la ruta de audio
del sistema (`AudioManager` en Android, `AVAudioSession` en iOS) y avisa a la app cuando se
conectan o desconectan auriculares de cable, USB o Bluetooth. En Expo Go, donde el módulo
nativo no está compilado, la app cae en el interruptor **"Llevo auriculares"** de los ajustes.

## Ejecutar (móvil)

La forma fácil en Android es descargar el **APK** de [Releases](https://github.com/agus-blackops/PostureFix/releases)
(ver [Descargarla ya hecha](#descargarla-ya-hecha)). Para trabajar en el código:

```bash
npm install
npx expo start          # Expo Go: todo funciona menos la detección automática de auriculares
```

Para la app completa hace falta una build de desarrollo (el módulo nativo de auriculares no
existe en Expo Go):

```bash
npx expo run:android    # o: npx expo run:ios   (requiere macOS + Xcode)
```

### Comprobaciones

```bash
npm test        # máquina de estados, sensores, calibración, horario, contenido, webcam y escritorio
npm run typecheck
npm run assets  # regenera sonidos e iconos
```

## Versión para portátil (webcam)

La misma alerta, pero midiendo la postura con la webcam en lugar del acelerómetro: pensada
para cuando estás sentado delante de un portátil (HP, Asus, cualquiera con cámara).

```bash
npm install
npm run web:dev      # http://localhost:8080
```

`npm run web:build` deja la app lista en `web/dist/` para servirla donde quieras. Hace falta
`localhost` o `https://`, que es lo único que acepta el navegador para dar acceso a la cámara.

### Publicada en internet (2.1) e instalable (2.2)

El workflow **Web** la publica en **https://agus-blackops.github.io/PostureFix/** cada vez que
algo llega a `main` (o a mano desde la pestaña *Actions*). Para que funcione hace falta, una sola
vez, **Settings → Pages → Source: «GitHub Actions»**. GitHub Pages solo publica desde la rama
principal, así que los cambios de un PR salen al fusionarlo. El panel de la feria lleva un QR a
esa dirección.

Desde la 2.2 es una **aplicación web instalable**: en Chrome o Edge, el icono de instalar de la
barra de direcciones (o «Instalar aplicación» en el menú); en Safari, Compartir → «Añadir a
inicio». Tras la primera visita funciona **sin conexión**: el modelo y el WASM se guardan al usarlos.
Antes de pedir la cámara, la página comprueba que el navegador puede con lo necesario
(contexto seguro, WebAssembly, WebGL) y, si no, lo explica en lugar de fallar en silencio.

La página lleva una **Content-Security-Policy** estricta: solo ejecuta su propio código y solo
se conecta a sí misma y, si falta el modelo local, al CDN de Google, donde el modelo se comprueba
por **SHA-256** antes de usarse (`web/modelHashes.json`). Esa política bloquea además una
petición de registro que MediaPipe intenta enviar a `odml.pa.googleapis.com`.

### Qué mide

Una cámara frontal no ve la curva de la columna, pero sí cuatro señales que la delatan, todas
comparadas con una calibración previa y normalizadas con la anchura de tus hombros (así no
dependen de tu estatura ni de la distancia a la pantalla):

| Indicador | Qué detecta |
| --- | --- |
| `hunch` | Las orejas se acercan a los hombros: te encorvas |
| `lean` | Los hombros se ven más anchos: te echas sobre la pantalla |
| `slide` | Los hombros bajan en el encuadre: te escurres en la silla |
| `tilt` | La línea de los hombros se inclina: te ladeas |

Cuando la cámara ve a varias personas se mide a la de **hombros más anchos**, que es siempre
la más cercana: así, en un sitio con gente alrededor, la app no se pone a medir a quien pasa
por detrás.

Se toma el peor de los cuatro (no la suma) y se traduce a "grados equivalentes", de modo que
la máquina de estados y el umbral son exactamente los mismos que en el móvil. La interfaz dice
cuál de los cuatro está mandando.

### Qué comparte con la app de móvil

- `src/core/postureEngine.ts`: la secuencia pitido → cuenta → alarma, idéntica.
- Los tres WAV: pitido, tono EAS y sirena.
- La voz es `speechSynthesis` y el aviso, la Notification API del navegador.

### Detalles

- **Privacidad**: el vídeo se procesa en el navegador y no sale del equipo. Lo único que se
  descarga es el modelo de MediaPipe (5,8 MB), que `npm run web:build` deja en local.
- **Coste**: analiza 15 fotogramas por segundo por defecto, ajustable entre 5 y 30. La postura
  cambia despacio, así que bajarlo apenas se nota.
- **En segundo plano**: si minimizas la ventana, el navegador ralentiza el análisis a ~1 fps,
  pero el sonido y la notificación siguen saltando.
- Los auriculares se marcan a mano: el navegador no expone la ruta de audio.


## App de escritorio (el ejecutable)

La versión de webcam también se empaqueta como aplicación de escritorio, y eso resuelve dos
cosas que el navegador no puede:

- **Se abre con doble clic**, sin terminal ni `localhost`: los archivos se sirven por un
  esquema propio `app://` que Chromium trata como contexto seguro, así que la cámara funciona.
- **Sigue vigilando en segundo plano**: `backgroundThrottling: false` mantiene el análisis a
  pleno ritmo con la ventana minimizada (una pestaña normal bajaría a ~1 fotograma por
  segundo), y al cerrar la ventana la app se queda en la bandeja del sistema.

### Descargarla ya hecha

Las versiones publicadas están en **[Releases](https://github.com/agus-blackops/PostureFix/releases)**,
con los ejecutables y el APK de Android adjuntos: no caducan y se descargan sin iniciar sesión.
Se publican solos al etiquetar una versión (`git tag v2.2.0 && git push origin v2.2.0`): el
workflow **App de escritorio** sube los de Windows, Linux y macOS y el workflow **App de móvil**, el APK.

Para probar un cambio que aún no es versión, cada ejecución de esos workflows deja los mismos
archivos como artefactos: pestaña *Actions* → la ejecución más reciente → sección *Artifacts*
(caducan a los 90 días y piden sesión):

| Archivo | Para qué |
| --- | --- |
| `PostureFix-2.2.0.apk` | Android: se descarga en el móvil y se instala |
| `PostureFix-portable-2.2.0.exe` | Windows sin instalar: se descarga y se abre |
| `PostureFix-instalador-2.2.0.exe` | Windows con instalador y acceso directo |
| `PostureFix-2.2.0.AppImage` | Linux |
| `PostureFix-mac-arm64-2.2.0.dmg` / `PostureFix-mac-x64-2.2.0.dmg` | macOS (Apple Silicon / Intel) |

En **macOS** la app no va firmada con un certificado de Apple, así que la primera vez el sistema
dice que no puede verificarla: clic derecho (o Ctrl + clic) sobre PostureFix → **Abrir** → **Abrir**.
Después pide permiso para la cámara en Ajustes del Sistema → Privacidad y seguridad.

Si al abrir una versión nueva del ejecutable aparece la anterior, es que la anterior seguía abierta
en la bandeja del sistema: clic derecho en su icono → **Salir**, y vuelve a abrir la nueva. Desde la
2.1, la propia app pregunta con cuál seguir (solo si el otro ejecutable se llama PostureFix, desde la 2.2).

**Instalar el APK**: ábrelo desde el móvil y, si Android lo pide, permite instalar apps de
esa fuente (el navegador o la app de archivos). Está firmado con una clave de pruebas, no
con la de Google Play, así que Android avisa de que viene de fuera de la tienda; para
actualizar a una versión nueva puede hacer falta desinstalar la anterior. En iPhone no hay
equivalente: instalar fuera de la App Store exige una cuenta de desarrollador de Apple
(`npx expo run:ios` desde un Mac, o EAS).

### Construirla uno mismo

```bash
npm install
npm run desktop         # la abre en modo desarrollo
npm run desktop:build   # genera los ejecutables en release/
```

`npm run desktop:build` empaqueta para el sistema donde se ejecuta: el `.exe` sale desde
Windows y el AppImage desde Linux. Por eso el workflow los construye en los runners de GitHub.

> `electron` y `electron-builder` son dependencias de desarrollo: sólo hacen falta para
> empaquetar. Para trabajar sólo con la app de móvil se pueden omitir.


## Cómo se afina la medida

El ángulo que ve el usuario pasa por tres filtros pensados para que sea exacto y
puntual a la vez (en el móvil, a 20 lecturas por segundo):

1. **Mediana de las tres últimas lecturas.** Descarta por completo un valor suelto
   disparatado —el fotograma en el que el detector coloca un hombro donde no está—,
   algo que ningún promedio sabe hacer: lo promedian y se lo tragan.
2. **Filtro adaptativo «one euro».** Con la persona quieta suaviza mucho; en cuanto
   la señal se mueve de verdad, se abre y deja pasar el cambio. Sobre un escalón de
   40°, a los 200 ms va por 38,7° donde el paso bajo fijo de la 1.0.1 iba por 22,6°.
3. **Descarte de lecturas imposibles.** En el móvil, los golpes de verdad (con la
   gravedad fusionada se sigue midiendo al caminar; sin giroscopio, las lecturas que se
   alejan de 1 g más de 0,22 g); en la webcam, los fotogramas donde no se te ve bien.

Y en la calibración del móvil (2.0):

- Se graban **3 s** con la espalda recta y se usa el **segundo y medio más quieto**: el
  temblor de después de tocar la pantalla y de guardarse el móvil no entra en la medida.
  Del paso inclinado se graban 2 s y se usa el segundo más quieto.
- Se usa la **mediana** de las muestras, no la media, y se mide su dispersión para avisarte
  si te movías mientras calibrabas.
- Si en el segundo paso te inclinas menos de 8°, no basta para saber dónde está «delante»:
  la app se queda con la calibración de un paso y te lo dice.

Si tras un meneo el ángulo da un salto grande, la app supone que le han movido el sensor:
pausa la vigilancia y pide recalibrar en vez de avisar de una postura que no existe.

`src/core/motion.ts`, `src/core/bodyFrame.ts`, `src/core/oneEuro.ts`,
`src/core/calibration.ts` y `src/core/reposition.ts` son puros y están cubiertos por tests.

## Medir si funciona (el experimento)

PostureFix no solo avisa: también **mide**, para poder responder a la pregunta con datos en
lugar de con opiniones.

1. Activa **Sesión de control**: la app mide y registra igual, pero no pita, no habla, no
   vibra y no enseña la pantalla roja. Es el grupo de comparación.
2. Haz otra sesión con los avisos puestos, de duración parecida.
3. En **Historial y resultados** aparece el porcentaje de tiempo encorvado de cada grupo y
   cuánto baja gracias a los avisos.

Las sesiones de menos de medio minuto no se guardan, porque no dicen nada. La versión de
portátil exporta el historial a **CSV** para llevarlo a una hoja de cálculo o a un póster.

La comparación vive en `src/core/sessionLog.ts`, es pura y está cubierta por tests: cuando
falta alguno de los dos grupos no inventa una conclusión, lo dice.


## Ajustes

En la app de móvil están en la pestaña **Ajustes** (la 2.0 se organiza en cuatro pestañas:
Hoy, Progreso, Labs y Ajustes):

- **Perfiles**: **Sentado**, **De pie** y **En clase** (2.0), y **Estudiando** y **Jugando** (2.2).
  Cada uno guarda su calibración, su umbral, su margen y hasta dónde avisa, porque el móvil
  queda distinto en el bolsillo sentado que de pie. Estudiando y Jugando dan más margen y avisan
  con la cuenta, sin alarma. Se cambia de perfil desde Hoy o desde Ajustes.
- **Umbral de agachado** (10°–55°), **margen antes del pitido** (1–20 s) y **no contar
  echarse atrás**, por perfil.
- **Hasta dónde avisa**: solo el pitido, pitido y cuenta, o la secuencia entera con la
  alarma. En clase o en una biblioteca, la alarma sobra.
- **Horario de vigilancia** (2.0): días de la semana y franja (por ejemplo, L–V de 16:00 a
  20:00; puede cruzar la medianoche). Fuera de horario la app no avisa ni cuenta tiempo,
  aunque esté vigilando, y dice cuándo vuelve.
- **Recordatorio para levantarse** (2.0): cada 15–120 minutos (45 por defecto) sentado, la
  voz y una notificación te piden levantarte. Caminar unos 20 s seguidos cuenta como
  descanso y reinicia la cuenta. En el perfil De pie y en la sesión de control no avisa.
- **Volumen** de las alertas, **tono EAS con auriculares** y **tono EAS siempre**.
- **Voz**, **vibración**, **notificación** y **mantener la pantalla encendida**.
- **Tema** (2.0): el del sistema, claro u oscuro.
- **Toques al pulsar**: la vibración suave de botones e interruptores, aparte de la de las
  alertas.
- **Modo feria** (2.1): para enseñarlo en un stand. Pita al segundo de encorvarse, la alarma se
  corta a los 6 s y suena más baja (el tono EAS, solo con auriculares). No mira el horario, avisa
  aunque esté puesta la sesión de control y no guarda nada en el historial. En Hoy sale el botón
  **Demostración**, que enseña la secuencia entera sin agacharse.
- En la versión de portátil, **precisión del detector** (modelo grande o ligero) y
  **modo feria**, que deja los tiempos cortos para enseñarlo en un stand.

Al abrir la 2.0 por primera vez, la calibración y los ajustes de la 1.x pasan al perfil
Sentado (calibración de un paso: conviene repetirla en dos para separar delante y atrás).

El botón **Probar alerta** reproduce la secuencia hasta el nivel elegido sin tener que
agacharse.

## PostureFix Labs

Experimentos de la app de móvil. Desde la 2.0 están **gratis 90 días** desde la primera vez
que se abre la 2.0, sin tienda, sin cuenta y sin pedir ningún dato; después se siguen usando
con una suscripción barata (0,99 € al mes o 7,99 € al año). Vigilar la postura y todas las
alertas siguen siendo gratis siempre.

- **Objetivo diario y rachas**: minutos de buena postura al día, días seguidos
  cumpliéndolo e insignias.
- **Informe semanal**: los últimos siete días en un gráfico, con el tiempo encorvado, las
  alertas, el mejor día y la comparación con la semana anterior.
- **Estiramientos guiados**: diez rutinas de uno a dos minutos con temporizador y voz: cuello,
  hombros, espalda, ojos, muñecas y manos, zona lumbar, pausa de un minuto, «en clase, sin que
  se note», piernas y respirar un minuto. Salen ordenadas según el perfil activo.
- **Retos semanales** (2.2): cada lunes salen tres retos nuevos (días con el objetivo cumplido,
  rutinas hechas, una sesión limpia, minutos con buena postura…), calculados del historial.
- **Insignias**: once, con las nuevas de dos semanas seguidas, diez horas con buena postura y las
  de estiramientos (primera rutina, diez rutinas, cinco distintas).

**Aprende** (2.2) no necesita Labs: en **Hoy** hay un consejo del día que abre una hoja con
lecciones por categorías (tu puesto, hábitos, móvil y mochila, mitos) y una lista de comprobación
del puesto de estudio o trabajo con diez pasos, que se guarda en el móvil. Es información general,
no un consejo médico, y lo dice siempre.

Todo sale del historial de sesiones que ya se guardaba para el experimento
(`src/core/progress.ts` y `src/core/stretches.ts`, puros y con tests). La cuenta de la prueba
gratis está en `src/core/trial.ts`: el día de inicio se guarda en el móvil y, si se atrasa el
reloj, la prueba nunca pasa de 90 días.

### Cobrar la suscripción

Las compras van por [RevenueCat](https://www.revenuecat.com), que habla con la App Store y con
Google Play. Para que funcionen hace falta, una sola vez:

1. Cuentas de desarrollador de Apple y de Google Play, dadas de alta por un adulto.
2. Dos suscripciones en cada tienda, con los identificadores `posturefix_labs_monthly`
   (0,99 €/mes) y `posturefix_labs_annual` (7,99 €/año).
3. En RevenueCat: el proyecto con las dos apps, un *entitlement* llamado `labs` con los dos
   productos y una *offering* por defecto con los paquetes mensual y anual.
4. Las claves públicas del SDK en `.env.local` (plantilla en `.env.example`):
   `EXPO_PUBLIC_REVENUECAT_IOS_KEY` y `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.
5. Una build de desarrollo o de tienda (`npx expo run:ios` / `run:android` o EAS): en Expo Go
   no hay módulo nativo de compras.

Sin claves, o en la web, la tienda sale como «no disponible»: durante la prueba gratis Labs
funciona igual y, al acabar, se cierra hasta que haya tienda. Para que el APK de GitHub lleve
la clave de Android, se guarda como secreto del repositorio `REVENUECAT_ANDROID_KEY`.
Antes de publicar en la App Store, Apple pide que la pantalla de suscripción enlace a unas
condiciones de uso y a una política de privacidad, y revisa con lupa las pruebas gratis que no
pasan por la tienda: para publicarla allí conviene usar la prueba gratis de la propia App Store.

## Recursos generados

`scripts/generate-assets.mjs` genera sin dependencias externas, y de forma determinista, los
sonidos y los iconos que se versionan en `assets/`:

- `beep.wav` — cuatro pulsos alternos de 1046/1568 Hz: el susto.
- `eas.wav` — 853 Hz + 960 Hz simultáneos, 4 s en bucle continuo (frecuencias y duración
  enteras, así que el bucle no chasquea).
- `alarm.wav` — sirena de dos tonos para el altavoz.
- Iconos de app, adaptativos de Android y favicon.

## Versiones

`CHANGELOG.md` lleva la cuenta de lo que cambia en cada versión. La última estable es la **2.2.0**; en desarrollo, la **3.0.0** (ORI).

## Panel para la feria

`docs/panel-feria.html` es el panel explicativo del stand: la hipótesis y las variables, las dos
formas de medir con sus diagramas, la secuencia de aviso con sus tiempos reales y cómo se
comprueba con sesiones de control. Se abre con doble clic en cualquier navegador y está pensado
para imprimirse (lleva sus propios estilos de impresión).

## Estructura

```
App.tsx                      entrada de la app de móvil
src/app/Root.tsx             las cuatro pestañas, las hojas y la alerta a pantalla completa
src/app/useMonitor.ts        une sensores + calibración + horario + recordatorio + avisos
src/app/useLabsAccess.ts     prueba gratis de 90 días y suscripción de Labs
src/screens/                 Hoy, Progreso, Labs, Ajustes, calibración y estiramientos
src/components/              piezas de la interfaz: cristal, controles, listas, anillo, hoja, pestañas
src/theme/                   tema claro y oscuro: colores, materiales, esquinas y tipografía
src/core/postureEngine.ts    máquina de estados pura de la alerta (con tests)
src/core/motion.ts           gravedad fusionada o del acelerómetro, y si te mueves (con tests)
src/core/bodyFrame.ts        ejes del cuerpo de la calibración en dos pasos (con tests)
src/core/autoCalibration.ts  ORI: aprende sola la postura recta (con tests)
src/core/dailyPlan.ts        ORI: el plan de cada día (con tests)
src/core/oriMark.ts          ORI: el logo cuya espalda se curva (con tests)
src/core/calibration.ts      mediana, dispersión y ventana más quieta (con tests)
src/core/orientation.ts      trigonometría de los vectores (con tests)
src/core/oneEuro.ts          filtro adaptativo «one euro» (con tests)
src/core/reposition.ts       detecta que han movido el móvil de sitio (con tests)
src/core/profiles.ts         perfiles: sentado, de pie, en clase, estudiando y jugando (con tests)
src/core/schedule.ts         horario de vigilancia (con tests)
src/core/reminder.ts         recordatorio para levantarse (con tests)
src/core/trial.ts            prueba gratis de Labs (con tests)
src/core/fair.ts             modo feria: secuencia corta, volumen y alarma (con tests)
src/core/settings.ts         ajustes persistidos y paso de la 1.x a la 2.0 (con tests)
src/core/sessionLog.ts       historial de sesiones y comparación (con tests)
src/core/spring.ts           muelles de Material 3 Expressive para RN y CSS (con tests)
src/core/shapes.ts           geometría de la onda y de las formas que se transforman (con tests)
src/core/expression.ts       urgencia y forma de cada fase, igual en móvil y portátil
src/core/format.ts           formatos compartidos: duraciones, porcentajes y grados
src/core/validate.ts         lectura defensiva de los ajustes guardados
src/core/progress.ts         Labs: objetivo diario, rachas, insignias e informe semanal (con tests)
src/core/stretches.ts        Labs: diez rutinas de estiramientos y su reloj (con tests)
src/core/stretchLog.ts       registro de rutinas hechas, para insignias y retos (con tests)
src/core/challenges.ts       retos semanales, que rotan cada lunes (con tests)
src/core/learn.ts            Aprende: lecciones y lista de comprobación del puesto (con tests)
src/core/labs.ts             Labs: productos, precios de reserva y experimentos
src/services/                audio, voz, vibración, notificaciones y compras (RevenueCat)
modules/headphones/          módulo nativo de detección de auriculares (Kotlin + Swift)
scripts/generate-assets.mjs  generador de sonidos e iconos
web/                         versión para portátil: webcam + MediaPipe Pose
web/src/postureVision.ts     medición de postura por webcam (con tests)
web/src/expressive.ts        anillo, formas y muelles de la versión de portátil
web/src/detector.ts          carga de MediaPipe: GPU y, si falla, CPU
web/src/cameraPlan.ts        qué cámara probar primero (descarta las infrarrojas) y cuáles quedan
web/src/cameraError.ts       mensajes de ayuda cuando la cámara no abre (con tests)
web/src/compat.ts            qué puede y qué no puede este navegador, antes de pedir la cámara (con tests)
web/src/modelIntegrity.ts    comprobación SHA-256 del modelo bajado del CDN (con tests)
web/src/pwa.ts + web/public/ instalación y modo sin conexión (manifiesto y service worker)
desktop/security.js          comprobaciones de seguridad del envoltorio de escritorio (con tests)
web/build.mjs                empaquetado con esbuild
desktop/main.js              envoltorio de escritorio (Electron)
docs/panel-feria.html        panel explicativo para el stand
docs/trailer/                tráilers en vídeo y el código para regenerarlos (ver su README)
.github/workflows/           construcción de los ejecutables y del APK
```

La lógica de la secuencia vive en una función pura (`step()`), compartida por las dos
versiones, así que las pruebas la recorren entera —pitido, cuenta atrás, alarma,
recuperación, histéresis y cortes de seguridad— sin sensores, cámara ni sonido.

## Limitaciones

- **La app tiene que estar en primer plano.** iOS y Android cortan los sensores cuando la
  pantalla se bloquea, por eso PostureFix mantiene la pantalla encendida mientras vigila.
- La detección asume que el teléfono se mueve con el torso: bolsillo del pecho, del pantalón
  o sujeto al cinturón. Sobre la mesa no mide nada útil.
- Si cambias el móvil de sitio o de bolsillo, vuelve a calibrar (cada perfil tiene la suya).
- El APK de GitHub es para probar y para la feria, no para la tienda: va firmado con una clave
  de pruebas.
- En la versión de webcam hay que estar encuadrado y con algo de luz; con la tapa cerrada o
  la cámara tapada no hay medición posible.
- El tono EAS es una reproducción local de las dos frecuencias de la señal de atención; la
  app no emite ni retransmite avisos de emergencia reales.
