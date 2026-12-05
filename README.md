<div align="center">
  <img src="docs/whales.jpg" alt="Muros y Ballenas: portada con el mar de las ballenas" width="100%">
  <h1>Muros y Ballenas</h1>
  <p><b>Supervivencia isométrica 3D.</b> Dibuja muros, defiende al chico y aguanta una horda que se adapta a tu ritmo.</p>
  <p>
    <img alt="Three.js" src="https://img.shields.io/badge/Three.js-r170-000000?logo=three.js&logoColor=white">
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white">
    <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white">
    <img alt="WebGL2" src="https://img.shields.io/badge/WebGL-2-990000?logo=webgl&logoColor=white">
    <img alt="PeerJS" src="https://img.shields.io/badge/PeerJS-1.5-1f425f?logo=webrtc&logoColor=white">
    <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white">
  </p>
  <p>
    <img alt="Estado" src="https://img.shields.io/badge/estado-prototipo%20jugable-2ea44f">
    <img alt="Mapas" src="https://img.shields.io/badge/mapas-5-2f81f7">
    <img alt="Cooperativo" src="https://img.shields.io/badge/co--op-4%20jugadores-f2a134">
  </p>
</div>

---

## Qué es Muros y Ballenas

**Muros y Ballenas** es un juego de supervivencia isométrico en 3D hecho para navegador. El jugador protege a un chico de una horda de zombis levantando muros con la madera que consigue, mientras administra comida, munición, palos, construye hogueras y levanta un refugio a los 10 minutos.

El proyecto combina un render 3D ligero con sistemas de juego clásicos: pathfinding por flow field, muros destructibles, recursos, un mercado del móvil con velas de Bitcoin de 5 minutos (datos públicos o modo demo) y una base cooperativa P2P para hasta cuatro jugadores, accesible desde la portada.

La dirección de diseño toma la supervivencia sistémica de Project Zomboid (moodles, heridas, profesiones y crafteo), la construcción de fortalezas de Rust (materiales, integridad, permisos y mantenimiento) y la presión de los infectados de DayZ (ruido, aggro por vista, infectados militares y eventos), adaptadas a runs de varias velas, a una cadena de cinco mundos que desemboca en el mar de las ballenas y al estilo low-poly.

La versión publicada es un **runtime autocontenido** en `muros-3d/index.html`: incluye el motor, la interfaz, los modelos GLB en base64 y la lógica del juego. La carpeta `muros-3d/src/` conserva módulos TypeScript del proceso de refactorización.

> El mundo se genera de nuevo en cada partida. Las montañas, árboles y montones de leña cambian de posición; las hogueras las construyes tú.

## Contenido

- [Capturas y esquemas](#capturas-y-esquemas)
- [Características](#características)
- [Tecnologías y dependencias](#tecnologías-y-dependencias)
- [Arquitectura](#arquitectura)
- [Generación del mundo](#generación-del-mundo)
- [Sistemas de juego](#sistemas-de-juego)
- [Controles](#controles)
- [Accesibilidad y ajustes](#accesibilidad-y-ajustes)
- [Mapas y rendimiento](#mapas-y-rendimiento)
- [Guía de estilo visual](#guía-de-estilo-visual)
- [Pipeline de assets y licencias](#pipeline-de-assets-y-licencias)
- [Matriz de pruebas](#matriz-de-pruebas)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Puesta en marcha](#puesta-en-marcha)
- [Validación técnica](#validación-técnica)
- [Roadmap](#roadmap)
- [Créditos](#créditos)

## Capturas y esquemas

Las imágenes son ilustraciones vectoriales basadas en la estética y en las mecánicas reales del juego. Las capturas del runtime se generan al ejecutar la partida.

<img src="docs/hud.svg" alt="Mockup del HUD de Muros y Ballenas" width="100%">

| Terreno procedural | Perro compañero |
| --- | --- |
| <img src="docs/terrain-schema.svg" alt="Esquema de generación del terreno" width="100%"> | <img src="docs/dog-ai.svg" alt="Esquema de la IA del perro" width="100%"> |

## Características

| Sistema | Qué hace |
| --- | --- |
| Supervivencia | Vida, hambre, niveles cada 5 minutos y muerte permanente de la partida. Las mordeduras abren heridas que sangran; se venda con 🩹 (<kbd>K</kbd>) y la infección sin tratar provoca fiebre. Los **moodles** del HUD muestran hambre, dolor, sangrado, infección y subidón de velocidad con tooltips. |
| Profesiones | Superviviente, Carpintero, Veterinario, Exmilitar y Cocinero con bonus iniciales y pasivos: reparación de muros +50 %, infección -30 %, comida que sacia y cura más, y equipo militar de salida. Se eligen en el menú y se recuerdan entre partidas. |
| Personaje | Modelo aventurero low-poly multicolor (Poly Pizza / Quaternius, CC0) con su diseño original para el jugador local y camiseta tintada en los compañeros de cooperativo. El maniquí clásico sigue disponible en **Modo desarrollador → Aspecto**. |
| Semilla y logros | Semilla del mundo introducible o aleatoria (🎲) con aviso al empezar; sirve para repetir o compartir un mapa. Diez logros persistentes (primer muro, hoguera, 25 bajas, 5 minutos, tres velas, quinto mundo, perro atacando, victoria, escape por mar e infinito) con aviso y panel 🏆. |
| Muros dibujables | Traza líneas con el ratón o coloca bloques con la rueda: madera (3 🪵 · 160 de aguante), piedra (6 🪵 · 360) o metal (10 🪵 · 720). Los bloques son postes de madera estrechos con vigas que se conectan automáticamente con los muros vecinos, formando estructuras procedurales. Puedes reparar muros dañados con el mismo material (1 🪵 = +40), mejorarlos pagando la diferencia o borrarlos con 🧹 recuperando su coste. |
| Horda adaptativa | La capacidad de zombis crece con el tiempo y se ajusta al rendimiento del jugador: presión cuando va bien, respiro cuando va justo. |
| Zombis variados | Caminante, corredor, bruto, soldado armado, escupidor, chillón y blindado, cada uno con color, tamaño, vida, daño y equipo propios. En el último mundo aparece un jefe final: **El Muro** o **La Ballena**. |
| Oleadas dirigidas | Marea, cacería, asedio, patrulla armada y la **Noche de horda** en tres fases: la oscuridad cubre el mapa, suena el aviso y cada fase trae su composición. Al amanecer, la horda deja madera, munición y vendas. Los jefes anuncian su fase 2 al 50 % de vida. |
| Defensas y mantenimiento | Torretas de 20 🪵 (una en el primer mundo, dos desde el segundo mundo o el Nivel 2) con cargador de 12 balas, recarga de 2,8 s y calentamiento que obliga a ventilar; consumen tu munición común. Los soldados disparan a las torretas y los zombis golpean barricadas. Cerca de una defensa dañada, 🔨 la repara (4 🪵 = +35). |
| Flow field | Los zombis calculan rutas hacia el superviviente más cercano evitando árboles y muros, y penalizando los desniveles. |
| Armas | Palos balísticos, pistola, escopeta de cono y rifle de precisión, con recarga y munición propia. Granada, molotov y rifle se desbloquean por nivel de run. |
| Terreno procedural | Cordilleras repartidas por el terreno, picos con nieve, laderas de roca, biomas de bosque y pradera y zona de aparición despejada. El mar rodea el terreno por el este y el sur. |
| LOD por chunks | El terreno se divide en chunks de 16 celdas con tres niveles de detalle para sostener el rendimiento. |
| Recursos | Madera de árboles y de la leña del suelo, comida y munición repartidas por el mundo; los palos se fabrican desde la barra rápida. |
| Props 3D low poly | Munición, comida, leña, botiquín, hoguera, torreta, barricada y cofre usan modelos GLB CC0 embebidos; si un modelo no carga, queda el primitivo de respaldo. |
| Cinta de recursos | Arriba en el centro y sin caja: medallones 3D por recurso con cifra grande, halo difuminado y desvanecido en los extremos; en móvil se desliza en horizontal. |
| Puntos de interés | 2–3 puestos por partida (tienda, clínica, comisaría y depósito) más un **esqueleto de ballena** como hito visual, con una caja de botín que se saquea al acercarse: comida, curación, munición, madera o vendas. |
| Perro compañero | Sigue, ataca, vuelve, recibe daño, se alimenta y puede morir. Tiene HUD y estado propio. |
| Hogueras | Se construyen con 15 🪵 (máximo 3) **eligiendo el sitio** con un fantasma de colocación; aparecen con animación, luz cálida, chispas y humo; no curan. |
| Luces fijas | Menú con tecla <kbd>U</kbd> o botón 💡: tres temperaturas (cálida, fría y ámbar), intensidad y alcance ajustables, hasta 6 luces de 8 🪵. Se colocan con fantasma, se guardan con la partida y se sincronizan en cooperativo. Las hogueras y las luces ahuyentan a los infectados unos metros: retroceden, pierden el objetivo y no atacan mientras estén dentro del radio de miedo. |
| Iluminación y nitidez | Antialiasing MSAA real en el render target (hasta 4 muestras), menos desenfoque de bordes, luz hemisférica de relleno y un contraluz cálido para dar volumen al low-poly. Un sol direccional con sombras suaves PCF, cámara de sombra ajustada a la vista y refresco limitado; sombras de contacto instanciadas para jugadores, perro y zombis. En móviles pequeños las sombras de sol se desactivan y quedan las de contacto. |
| Móvil pixel art | Apps de mercado, mensajes, cámara y notas, más **mapa de recursos** con la semilla y botón de copiar, **bandeja de avisos** con historial y contador, **galería** de capturas del visor y **mochila** con los objetos que llevas, huecos libres y nivel de desbloqueo. El fondo y los mensajes cambian según el mundo. |
| Barco y mar | Tres niveles de barco —bote de remos, velero y goleta— con costes, velocidad, radar y mejoras visuales (segundo mástil, cabina, farol y cañones de cubierta). Casco con vida (60/90/130), averías por choque, tormentas marinas, bancos de niebla, mareas de restos, hundimiento con pérdida de bodega y reparación en el muelle. Al embarcar, el HUD de supervivencia se sustituye por una interfaz náutica: casco, bodega, rumbo, velocidad, radar circular, lista de amenazas, objetivo y barra de jefe. En solitario, una vez abierta la Etapa 2, puedes navegar libremente por el archipiélago; en cooperativo, zarpar cierra la run. Cinco tiburones —de arrecife y cazadores— patrullan los arrecifes y se refuerzan con el tiempo, dos balsas de zombis derivan en mar abierto y una ballena alterada embiste. Un tiburón colosal o un kraken aparecen como jefes marinos y se combaten con el cañón (<kbd>F</kbd>). Un puerto seguro permite descargar y reparar una vez por vela; a bordo puedes reparar con madera de la bodega o lanzar una baliza de rescate. |
| Ballenas y archipiélago | Seis islas de cuatro tipos —arena, roca, ruina y puerto— con botín distinto, una vez por vela, y bodega que se descarga al atracar. Tres manadas de ballenas animadas con surtidores que migran al cambiar la vela, y la app **ballena.btc** del móvil: sonar, dos escaneos por vela, datos para la goleta e índice que da madera al cerrar la vela. |
| Mercado del móvil | Velas de 5 min: en verde +20 🪵, +1 🍎 y +8 ❤️; en rojo +1 💣 y +1 🔥. Sin objetos cayendo del cielo. Índice de **miedo/codicia** que tiñe la luz y la viñeta, mueve el precio del mercader y sesga los eventos; el clima del mundo altera las velas demo y añade bonus extra. |
| Objetivo de run | Explora cinco mundos (Valle, Ceniza, Escarcha, Cavernas y Abismo). Cada vela da una pequeña ventaja de mercado y el portal exige refugio y bajas. Al cerrar la cadena terrenal se abre la Etapa 2: el barco y el mar de las ballenas. |
| Refugio | Casa desbloqueable a los 10 minutos por 300 de madera, con reparación y protección real. |
| Audio procedural | Música y efectos generados con WebAudio; la música cambia de tono y ritmo en calma, Noche de horda y jefes. Rugidos al aparecer o enfurecerse, pasos pesados de El Muro y canto de La Ballena cuando rondan cerca. Volumen general, música y efectos, y silencio persistente. |
| Cooperativo | Base P2P de hasta 4 jugadores con lobby, listo compartido, mapa y dificultad, chat, emotes, marcas de equipo en el mapa, ping de latencia, reanimación de compañeros, espectador, reconexión con el puesto reservado 60 s, revancha sin cerrar la sala y expulsión de invitados desde el lobby. Se abre desde el botón **Cooperativo online** del menú principal (icono de red). |
| Mapas | Pequeño (7×7 chunks), Grande (9×9) y XL (12×12): terreno 4×4, 6×6 o 9×9 y mar en los 3 chunks del este y del sur. Todos los chunks de tierra se cargan de golpe, sin streaming. |
| Monitor de rendimiento | Overlay opcional con FPS, milisegundos, draw calls, triángulos y chunks activos. |
| Bitácora visual | Chip arriba a la derecha con la hora del día, la era actual, el progreso de los cinco mundos y el barco de la Etapa 2; se abre al pasar el cursor o tocar. |
| Menú principal | Portada con emblema, lore de las dos etapas y carruseles por pasos (dificultad, mapa, modificadores, clima, profesión y semilla) con confirmación ✕/✓; ajustes de idioma y controles arriba a la derecha, más panel de logros 🏆. La cabecera «Nueva partida» incluye **? Cómo jugar**, una guía breve con qué es el juego, controles, objetivo y cooperativo, además del aviso de que sigue en desarrollo. |

## Tecnologías y dependencias

| Capa | Tecnología | Uso en el proyecto |
| --- | --- | --- |
| Render 3D | Three.js `0.170` | Escena, cámara ortográfica, materiales, geometrías, luces, raycasting y render targets. |
| Lenguaje | TypeScript `5.6` | Tipos y módulos de `muros-3d/src/`; el runtime principal está en JavaScript dentro de `muros-3d/index.html`. |
| Build y servidor | Vite `6` | Servidor de desarrollo y previsualización. |
| Empaquetado | Script Node | `npm run build` copia el runtime autocontenido a `muros-3d/dist/`. |
| Red P2P | PeerJS `1.5.4` | Salas WebRTC, lobby, envío de estado del anfitrión y órdenes de los invitados. |
| Datos de mercado | WebSocket público de Binance | Velas de BTCUSDT de 5 minutos; incluye modo demo si no hay conexión. |
| Persistencia local | `localStorage` | Mejor marca, nombre, ajustes de controles, idioma, mapa, dificultad, clima y modificadores. |
| Cuentas y partidas | Vercel Functions + Upstash Redis | Registro y acceso con usuario/contraseña, sesiones de 7 días y guardado manual de partidas (máximo 10) con perfil y progreso. |
| Despliegue | Vercel | Publicación estática de `dist/` más las funciones de `api/`. |
| Gráficos | SVG + Mermaid | Arte del README y diagramas de arquitectura y estados. |

### Plugins y dependencias

- **Sin plugins adicionales de Vite**: el proyecto no necesita transforms especiales para ejecutar el runtime.
- **PeerJS** se carga desde CDN y se usa solo cuando el jugador abre el cooperativo.
- **Three.js** se incluye dentro del runtime autocontenido; también está declarado como dependencia para la parte modular.
- **GLTFLoader y SkeletonUtils** se usan para los personajes GLB embebidos y sus animaciones.
- **@types/three** y **TypeScript** son dependencias de desarrollo; no se envían al navegador.
- **Backend solo para cuentas y guardados en la nube**: el juego sigue siendo estático y la partida en curso no depende de la nube; las funciones de `api/` hablan con Upstash Redis.

### Cuenta y nube

- Funciones serverless en `muros-3d/api/`: `auth` (registro, acceso y sesión) y `saves` (listar, guardar, cargar y borrar).
- Variables de entorno en Vercel: `KV_REST_API_URL` y `KV_REST_API_TOKEN` (integración de Upstash; también se aceptan `UPSTASH_REDIS_REST_*`). No se exponen al cliente.
- Contraseñas con `scrypt` y sal aleatoria; sesiones de 7 días guardadas en Redis.
- Guardado manual desde la pausa o desde la nube; máximo 10 partidas por cuenta y guardar con el mismo nombre sobrescribe.
- Cada guardado se comprime con gzip, lleva checksum SHA-256 y conserva una copia de seguridad de la versión anterior. Si el registro principal llega dañado, al cargar se restaura la copia y se avisa en pantalla.
- El guardado incluye semilla del mundo, mapa, dificultad, clima y modificadores; jugadores y recursos; casa, perro, barco, hogueras, trampas, barricadas y torretas; zombis, árboles, puntos de interés, cristales, cráteres y restos de lluvia; oleada y estado completo de la horda; eventos (incluido el apagón y el mercader), mercado (vela, precio e histórico), material de muro activo, modo infinito o victoria y tiempo de recarga del mercado.
- Al cargar se reconstruye el mismo mundo con la misma semilla y se validan los datos antes de tocar la partida: si algo no cuadra, se muestra el error y no se pierde la sesión actual.

## Arquitectura

```mermaid
flowchart TD
    U[Usuario] -->|Teclado y puntero| UI[HUD y controles]
    UI --> MODE{Modo de partida}
    MODE -->|Local| LOOP[Game loop]
    MODE -->|Anfitrion| LOOP
    MODE -->|Invitado| NET[PeerJS / WebRTC]
    NET -->|Estado del anfitrion| LOOP

    LOOP --> WORLD[Terreno + grid]
    LOOP --> AGENTS[Chico, zombis y perro]
    LOOP --> BUILD[Muros, recursos y casa]
    LOOP --> FX[Hogueras, particulas y efectos]

    WORLD --> FLOW[Flow field y colisiones]
    AGENTS --> FLOW
    BUILD --> FLOW

    LOOP --> RENDER[Three.js + postproceso]
    RENDER --> UI
```

La arquitectura es **host-authoritative** en cooperativo: el anfitrión simula zombis, muros, recursos, perro, casa y suministros; los invitados envían intenciones (`dir`, `build`, `throw`, `pick`, `feedDog`) y reciben snapshots con el estado autoritativo.

El **chat y los emotes** viajan como eventos (`chat`, `emote` y `sys`): el invitado los envía al anfitrión, este valida y limita su frecuencia y los reemite a toda la sala. El texto se limpia, se recorta a 80 caracteres y se muestra con burbuja sobre el personaje.

```mermaid
sequenceDiagram
    participant H as Anfitrion
    participant P as PeerJS
    participant G as Invitado

    G->>H: hello (sala + contrasena)
    H->>G: welcome + init (semilla, grid, jugadores, perro)
    loop Cada ~66 ms
        H->>G: state (jugadores, zombis, recursos, perro, casa)
    end
    G->>H: dir / build / throw / pick / feedDog
    G->>H: chat / emote
    H->>G: chat / emote / sys (a todos)
    H->>H: valida y simula
    H->>G: state actualizado
```

### Flujo de una partida

1. En el menú se elige dificultad, tamaño de mapa, modificadores, clima, profesión y semilla.
2. El anfitrión usa la semilla indicada o sortea una y genera el terreno.
3. El chico aparece en el centro del terreno, con la costa al sureste y una zona despejada a su alrededor.
4. Los zombis aparecen en los bordes norte/oeste del terreno en el mapa Pequeño, o alrededor del jugador en Grande/XL, y el flow field calcula su ruta evitando el agua.
5. El jugador tala árboles, recoge leña, construye muros, hogueras y defensas, y administra comida.
6. Cada 5 minutos cierra una vela del mercado del móvil y da una ventaja pequeña y directa: no caen objetos del cielo.
7. A los 10 minutos se desbloquea la casa refugio.
8. La cadena de cinco mundos se recorre con portales. El inventario, las armas, la munición, los datos de ballena, la casa, el perro y el barco se conservan al cambiar de mundo; la fabricación de palos en curso termina al cruzar. Desde el segundo mundo se pueden desplegar dos torretas. Al completar el mundo 5 con el refugio y 15 bajas, la siguiente vela abre la **Etapa 2**: llegada a la costa, desbloqueo del barco y mar de las ballenas. La run termina al caer o al zarpar al horizonte.

## Generación del mundo

<img src="docs/terrain-schema.svg" alt="Pipeline y distribución del terreno" width="100%">

### Algoritmo de montañas

1. **Semilla por partida**. La semilla se guarda en el anfitrión y se comparte con los invitados para que todos vean el mismo mundo.
2. **Cordilleras repartidas**. Se sortean varias elipses inclinadas por sectores del mapa, con radios, alturas y dientes distintos. Ya no hay montañas fijas en las esquinas.
3. **Esquinas procedurales**. Cada esquina tiene aproximadamente un 30 % de probabilidad de recibir un macizo; puede quedar libre o con montaña.
4. **Perfil geológico**. La altura combina la elipse de la cordillera, una cresta angular y ruido ridged multiescala para producir pendientes variables y picos definidos.
5. **Zona de aparición despejada**. Una máscara radial protege el centro del terreno y deja espacio para construir; el mar ocupa los 3 chunks del este y del sur.
6. **Campo de altura**. Se muestrea a 4 muestras por celda en el mapa pequeño y a 2 en Grande/XL.
7. **Consulta rápida**. `hAt(x, z)` interpola bilinealmente el campo; la IA y las colisiones no recorren montañas una por una.

### Biomas y vegetación

1. **Campo de vegetación**. Dos ruidos de baja frecuencia (`forestAt`) definen parcelas de bosque, linderos y claros; la densidad de árboles y matorral sale de ese campo y no de un reparto uniforme.
2. **Límites naturales**. La vegetación evita la playa y el agua, no supera el límite arbóreo (mitad de la altura máxima) y descarta pendientes fuertes: los árboles forman bosques y dejan praderas abiertas.
3. **Suelo por bioma**. El terreno se tiñe de verde profundo en el bosque y de tono seco en los claros, además de roca y nieve según altura y pendiente.
4. **Laderas**. Las zonas altas y empinadas se pueblan con rocas instanciadas (una sola draw call) en lugar de árboles.
5. **Relieve limpio**. El ruido de detalle se atenúa en los llanos para que las praderas sean transitables y las montañas conserven sus crestas.

### LOD y densidad

| Mapa | Celdas | Chunks de terreno | LOD cerca | LOD medio | LOD borde | Triángulos de terreno |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pequeño | 112 × 112 | 16 (4×4) | 48 segmentos | 32 | 16 | por medir |
| Grande | 144 × 144 | 36 (6×6) | 32 segmentos | 24 | 16 | ~42k |
| XL | 192 × 192 | 81 (9×9) | 16 segmentos | 12 | 8 | ~42k |

- Cada tamaño ocupa un cuadrado de 7×7, 9×9 o 12×12 chunks: el terreno es 4×4, 6×6 o 9×9 y el mar cubre los 3 chunks del este y del sur.
- Todos los chunks del terreno se cargan de golpe (**16/36/81**); no hay streaming ni huecos de carga. El mar es un único plano de agua y no genera chunks.
- Cada chunk cubre 16 celdas y se reconstruye como máximo **2 veces por frame** cuando cambia el LOD.
- La densidad cerca del jugador es mayor que la resolución original del terreno.
- El terreno usa colores por vértice: arena y dunas en el Valle, montañas antiguas en los picos y paletas propias en Ceniza, Escarcha, Cavernas y Abismo.

## Sistemas de juego

### Supervivencia

- Vida máxima inicial de 100; sube +25 en los hitos de 5, 10 y 15 minutos.
- El hambre baja con el tiempo y acelera al avanzar la partida.
- El chico puede moverse manualmente con WASD en el esquema nuevo. En el esquema clásico conserva la huida y la tala automáticas.
- Comer restaura hambre y vida, y da velocidad extra temporal.

### Muerte, último aliento y fases

- **Último aliento**: cada golpe letal tiene un **10 %** de salvarte con un 15 % de vida, 3,2 s de invulnerabilidad y un banner dorado. El HUD muestra el estado 🫀 y el resumen de la partida cuenta los últimos alientos.
- **Secuencia de muerte**: si el último aliento no llega, la partida no corta en seco. Entra una fase final de 3,6 s con barras cinematográficas, viñeta, cuenta atrás y el estado de la run antes de abrir el resumen.
- **Fases anunciadas**: La Horda muestra un banner por cada una de sus tres fases, los jefes anuncian su aparición y su furia al 50 % de vida, y cada mundo nuevo presenta su fase con un banner tras el portal. El HUD añade un chip 🔥 con la fase de La Horda activa.
- En cooperativo, la secuencia de muerte y los banners se replican desde el anfitrión; un compañero puede reanimar a un jugador caído manteniendo **E** a su lado, y mientras espera la cámara sigue a un compañero vivo con **Q/E** para cambiar de objetivo.

### Arsenal y progresión

- El equipo inicial es limitado: palos, pistola con **10 balas** y escopeta con **2 cartuchos**, además de 1 comida, 1 venda y 6 palos. Ya no se empieza con granadas, molotov ni rifle.
- Los objetos ofensivos se desbloquean por nivel de run: **granada** en el Nivel 2 (5 min) y **molotov + rifle** en el Nivel 3 (10 min). Mientras están bloqueados se ven atenuados y con 🔒 en la barra rápida, el selector de armas y la mochila.
- La **mochila** del móvil (tecla <kbd>I</kbd>) muestra los objetos que llevas, sus cantidades y tres huecos libres; los objetos bloqueados aparecen con su nivel de desbloqueo.
- Al subir de nivel, el aviso de nivel indica qué se acaba de desbloquear (granada, molotov o rifle); la segunda torreta llega con el Nivel 2 o al entrar en el segundo mundo.

### Noche de horda y defensas

- Cada **cinco oleadas** llega la Noche de horda: la luz baja, el mapa se oscurece con una viñeta azul y un banner anuncia la fase 1 de 3. Las fases 2 y 3 mantienen la oscuridad y suman brutos, escupidores y blindados.
- Al terminar la tercera fase **amanece**: la horda se retira y deja +12 🪵, +6 🔫 y +1 🩹. El aviso se replica en cooperativo.
- **Torreta**: 20 🪵, recarga de colocación 22 s. En el Nivel 1 solo se permite una; desde el Nivel 2 se desbloquea la segunda. Cargador de 12 balas, cadencia de 0,7 s, 2 de daño por disparo y munición común del equipo. **Alcance según mapa**: 9,5 en Pequeño, 12 en Grande y 14,5 en XL; el círculo rojo de colocación muestra ese radio.
- La torreta **se calienta** al disparar seguido: al llegar al 100 % se ventila 2,2 s y echa vapor. Al vaciar el cargador recarga 2,8 s.
- Contrapesos: los **soldados** eligen la torreta como objetivo y le disparan (7 de daño por impacto); cualquier zombi pegado a menos de 1,3 m la golpea. Las barricadas siguen frenando y recibiendo daño.
- **Mantenimiento**: cerca de una torreta o barricada dañada aparece 🔨 Reparar en la consola (4 🪵 = +35 ❤️). La casa mantiene su reparación de 5 🪵 = +60 ❤️. En cooperativo, el anfitrión valida la reparación usando la posición del jugador que pulsa.

### Heridas, vendas e infección

- Mordeduras, cargas del jefe, escupitajos, disparos y fuego amigo pueden abrir hasta **3 heridas**.
- Cada herida provoca sangrado continuo; el sangrado sube poco a poco y resta vida hasta que se venda.
- **K** o el botón 🩹 de la consola consume una venda: cierra una herida, corta el sangrado y reduce la infección.
- Las heridas sin tratar acumulan **infección**: a partir del 55 % aparece fiebre (más hambre) y del 75 % daño lento. Los avisos muestran 🩸 y 🤒 en el HUD.
- Las vendas se obtienen de la clínica (2), del esqueleto de ballena (1) y de la caja de suministros (1). Se guardan con la partida y se sincronizan en cooperativo.

### Muros y zombis

- Cada muro cuesta 3 de madera y tiene 160 puntos de vida; piedra y metal suben a 360 y 720. Los bloques son más finos que el personaje y se conectan solos con vigas cuando hay muros vecinos, con pequeñas variaciones de altura que forman estructuras procedurales.
- Se pueden dibujar trazos libres, líneas rectas o colocar bloques con la rueda.
- Los zombis atacan muros cuando su ruta queda bloqueada.
- La horda se adapta: si el jugador rinde bien, sube la capacidad; si va justo, se relaja.
- Los choques rápidos entre zombis pueden hacer daño en cadena y la separación evita que se apilen.

**Tipos de infectado**

| Tipo | Color | Rasgos | Aparición |
| --- | --- | --- | --- |
| Caminante | Verde claro | Equilibrado; presión base y 9 de daño por segundo a muros. | Marea y cacería |
| Corredor | Verde lima | Rápido y frágil; alcanza al jugador y castiga muros a 7/s. | Cacería |
| Bruto | Verde oscuro | Lento, mucha vida y daño; castiga muros a 16/s. | Asedio |
| Soldado | Verde oliva | Casco, chaleco y pistola; detecta a 22 m, dispara entre 3,2 y 11 m y prioriza torretas cercanas. Sus disparos contra ti abren un minijuego de reflejos. | Patrulla armada pasados ~100 s |

**IA y oleadas**

- La vista usa línea de visión por rejilla: muros y árboles bloquean la detección.
- **Disparo en cámara lenta**: cuando un soldado te dispara en solitario, el mundo baja al 16 % de velocidad y la cámara tiembla mientras una bala luminosa recorre la línea de tiro en 3 s. El HUD muestra «¡ESQUIVA!», una barra de tiempo y los botones A/D: pulsa una de las dos teclas o toca un lado para hacer una esquiva lateral; si no reaccionas, la bala impacta con daño alto y herida. Mientras dura el minijuego el resto de disparos pasa de largo, y el movimiento normal queda bloqueado.
- El ruido atrae: disparos (18 m), palos (10 m), tala (8 m), construcción (7 m) y ladridos (9 m). El zombi investiga el último punto y recuerda al objetivo 2,6 s. El grito del chillón alerta a todos los infectados en 18 m.
- Sin objetivo deambulan por el mapa; los corredores animan con `Run` y el resto con `Walk`.
- Las oleadas se anuncian en pantalla y alternan **Marea**, **Cacería**, **Asedio**, **Patrulla armada** y **La Horda** cada cinco oleadas, cada una con su composición. La Horda es un evento de tres fases: **avanzadilla** de caminantes y corredores, **asedio** con brutos, blindados y escupidores, y **estampida final** con soldados, chillones y el resto de la horda.
- Cada composición elige su punto de aparición: frente amplio, dos flancos, cerco a la casa, patrulla única o cerco completo.
- El director acorta el intervalo entre oleadas y aumenta el número con el tiempo; el soldado entra pasada la primera fase y el escupidor, el chillón y el blindado se suman con la partida avanzada y en La Horda tardía.
- Las animaciones GLB cubren caminar, correr, reposo, ataque, daño y muerte, y se sincronizan en cooperativo.


### Perro compañero

<img src="docs/dog-ai.svg" alt="Radios y estados del perro" width="100%">

| Propiedad | Valor |
| --- | ---: |
| Vida | 60 |
| Hambre | 100 |
| Radio de seguimiento | 1.8 – 3.3 |
| Correa máxima | 6.5 |
| Radio de agresión | 5.5 |
| Mordida | 2 de daño cada 0.7 s |
| Daño por zombi | 8 cada 0.85 s |
| Alimentación | 1 comida: +40 hambre, +15 vida |
| Manzanas | Hasta 3 por minuto; las lleva en la boca y las entrega al dueño |

```mermaid
stateDiagram-v2
    [*] --> Ataca
    Ataca --> Sigue: sin amenaza cercana
    Sigue --> Ataca: zombi dentro de 5.5
    Sigue --> Recoge: manzana en el suelo y cupo libre
    Recoge --> Reparte: recoge la manzana en la boca
    Reparte --> Sigue: se la entrega al dueño
    Ataca --> Vuelve: distancia al jugador mayor a 6.5
    Vuelve --> Sigue: dentro de 3.3
    Sigue --> Herido: vida bajo 30 %
    Ataca --> Herido: impactos de zombi
    Herido --> Sigue: alimentado
    Herido --> Muerto: vida = 0
    Ataca --> Muerto: impactos suficientes
    Muerto --> [*]
```

- El ataque usa un impulso suave de cabeza, cuerpo y patas, con bloqueo breve para evitar el vaivén constante.
- El perro es aproximadamente un **58 %** de su tamaño de prototipo original, claramente más pequeño que el chico.
- El HUD muestra vida, saciedad y estado: Sigue, Ataca, Quieto, Recoge, Herido, Hambriento o Cayó. El chip de orden tiene color e icono por modo y un chevron que indica que se puede pulsar.
- **Ayuda con manzanas**: con el modo Ataca activo, si no hay enemigos busca comida en el suelo, la coge con la boca (se ve la manzana), la lleva hasta el jugador y desaparece al entregarla. El límite es de 3 manzanas por minuto.
- El chip de orden hace un pequeño rebote cuando el perro ataca, recoge, entrega o cambia de modo, y muestra una manzana junto al texto mientras la lleva.
- En cooperativo, el anfitrión simula al perro y los invitados interpolan posición, orientación, mordisco y manzana en la boca.

### Hogueras

- Se construyen con el botón 🔥 de la consola: **15 🪵** y un máximo de **3** por partida.
- **Eliges el sitio**: aparece un fantasma con anillo verde/rojo; clic para colocar, clic derecho o `Esc` para cancelar.
- Se colocan en zona llana y libre; ya no se generan solas en el mapa.
- Aparecen con una animación de crecimiento y polvo. La primera hoguera de cada perfil muestra una cinemática corta explicando que ilumina y no cura.
- Modelo de piedras, troncos, brasas y tres llamas animadas.
- `PointLight` cálida con parpadeo suave y partículas de chispas y humo.
- No curan por sí solas: son refugio visual y ambiental. La hoguera será estación de crafteo en el bloque de supervivencia del roadmap.

### Leña y palos

- Antes los palos solo salían al talar árboles (+2 por árbol).
- Ahora el mundo reparte **16 montones de leña iniciales** y añade uno nuevo cada **2.2 s** hasta un máximo de **40**.
- El **62 %** aparece junto a árboles; el resto en claros transitables.
- Cada leña recogida da **+2 🪵 de madera**, no palos.
- Los palos se fabrican desde el último hueco de la barra rápida (<kbd>0</kbd> o botón 🥢 Fabricar): **2 🪵 → 3 🥢** en **3 s**, con cuenta atrás y relleno visual en el propio slot. En cooperativo el anfitrión valida y descuenta la madera.

### Cola de acciones

- Con la cola activada (por defecto), cada clic sobre leña, comida, munición, un botiquín, un árbol o el refugio añade una orden a la lista escalonada de arriba a la derecha; el chico las resuelve en orden.
- **Atacar y mover** quedan fuera de la cola: son control directo. Todo lo demás que implique desplazarse o trabajar se apila sin cancelar lo que ya estaba en marcha.
- Cada objetivo pendiente muestra un **anillo gris pulsante** en el suelo (también en el árbol o en la puerta de la casa); la tarjeta activa se marca como «Ahora» y las demás como «En espera».
- Pulsa una tarjeta para cancelar esa orden o el ✕ de la cabecera para vaciar la cola. Cancelar la orden activa detiene también la acción del chico. Los objetos que desaparecen o caen a un agujero se retiran solos.
- La cola se pausa mientras caminas con WASD o ejecutas una orden manual de movimiento; al quedar libre, retoma la siguiente. Un objetivo imposible se descarta tras un reintento.
- En **Ajustes → Juego → Cola de acciones** puedes desactivarla: vuelve la recogida inmediata, una orden por clic. En cooperativo, los invitados siguen enviando una orden por clic.

### Mercado y velas

- Cada 5 minutos cierra una vela del mercado del móvil.
- En verde: +20 🪵, +1 🍎 y +8 ❤️ al equipo. En rojo: +1 💣 y +1 🔥.
- Ya no caen objetos del cielo: la ventaja es directa y pequeña.
- El botón 📱 de la esquina inferior derecha muestra precio, gráfico, cuenta atrás y previsión del bonus, con badge e icono de aviso.
- El modo `?btcdemo=1` acelera las velas para probar el sistema.

#### Miedo y codicia: el clima del mercado

El móvil muestra un **índice de miedo/codicia (0–100)** que resume la vela, la tendencia y la volatilidad. No es solo un número: se conecta con el mundo en tiempo real.

- **Mercado en codicia**: la niebla se abre, la luz se enfría y aparece una viñeta dorada; suben los avisos de **suministro aéreo** y el mercader cobra menos madera.
- **Mercado en miedo**: la niebla se cierra, la luz cae y la viñeta se tiñe de rojo; el mercader sube de precio y es más probable que aparezca una **estampida** de zombis.
- **Clima del mundo + BTC**: la lluvia inclina las velas demo a la baja y aumenta su volatilidad; la noche también empuja ventas. Cada estado climático añade un extra al cerrar la vela: lluvia +3 🪵, noche +4 ❤️, niebla +1 🍎.
- La barra de recursos lleva un **chip BTC** con precio, porcentaje y color según el signo de la vela.
- Los cambios de zona del índice (miedo extremo, miedo, neutral, codicia, codicia extrema) llegan como aviso al móvil con una frase de contexto, como un pequeño telediario del mercado.

### Móvil: mercado, mochila, mapa y avisos

- **Mochila**: rejilla de 12 huecos con los objetos que llevas, cantidades y huecos vacíos; granada, molotov y rifle aparecen bloqueados con su nivel hasta desbloquearse.
- **Mapa de recursos**: vista cenital generada con la semilla del mundo, con mar/lava, altura, muros, POIs, refugio, hogueras, portal, jugadores y perro.
- **Semilla visible** con botón de copiar al portapapeles, también en Notas; sirve para compartir el mismo mundo.
- **Avisos**: historial de eventos, oleadas, portales, heridas y mercader, con contador de no leídos en el icono y botón de limpiar.
- **Galería**: cada foto del visor se guarda como miniatura (hasta 8).
- **Interfaz ampliada**: pantalla de móvil más grande (hasta 460 × 880), una sola columna y tipografías mayores en mercado, notas, mochila y avisos; los textos largos parten de línea en lugar de comprimirse o duplicar columnas.
- **Mercado con historia**: el widget de inicio ya muestra el estado del mercado y su frase; dentro de la app hay barra de miedo/codicia con marcador, palabra del momento, relato corto y el efecto del clima sobre la próxima vela.
- El fondo del móvil y los mensajes de Ballena/Sistema cambian según el mundo (Valle, Ceniza, Escarcha, Cavernas o Abismo).

### Progresión y cronología

| Momento | Qué ocurre |
| --- | --- |
| 0 min | Empiezas en el Valle con palos, pistola (10 balas), escopeta (2 cartuchos), 1 comida, 1 venda, 6 palos y una sola torreta. |
| 5 min | Nivel 2: granada y segunda torreta. Primera vela de mercado. |
| 10 min | Nivel 3: rifle y molotov. Se desbloquea la casa refugio (300 🪵). El primer portal ya es posible con la casa construida y 15 bajas. |
| 15 min | Nivel 4: +25 de vida máxima. Cada vela con el portal listo avanza un mundo. |
| 15–30 min | Recorrido de los cinco mundos; el último exige refugio y 15 bajas para abrir la costa. |
| ~30 min | Etapa 2: cinemáticas encadenadas de llegada a la costa, desbloqueo del barco (500 🪵) y navegación por el archipiélago. |
| Etapa 2 | Puerto, islas, ballenas, tiburones de arrecife y cazadores, balsas, ballena alterada y jefes marinos (tiburón colosal y kraken). El final es «Zarpar al horizonte» o caer. |

> El barco **no tiene temporizador propio**: no se desbloquea a los 5 minutos. Los 5 minutos son la primera vela y el Nivel 2. El barco pertenece a la Etapa 2 y solo aparece tras completar la Etapa 1 (los cinco mundos). La casa pertenece a la Etapa 1 y se desbloquea a los 10 minutos por 300 🪵.

### Barco, navegación y ballenas

- **Tres niveles**: 🛶 Bote de remos (500 🪵, 2 plazas, radar 52 m, casco 60), ⛵ Velero (750 🪵 + 40 🥢, 4 plazas, radar 64 m, casco 90) y 🚢 Goleta (1100 🪵 + 80 🥢 + 3 datos de ballena, 4 plazas, radar 78 m, casco 130 y farol). El barco se desbloquea al abrir la Etapa 2, tras completar los cinco mundos; la casa (300 🪵) es siempre más barata.
- El menú se abre con <kbd>O</kbd> o la tarjeta ⛵ de la consola, situada encima de la casa y con el mismo formato (icono, estado, coste y barra de progreso). En solitario, <kbd>V</kbd> cerca del muelle sube al barco y <kbd>WASD</kbd> navega; <kbd>E</kbd> o el botón «Saquear» recoge el botín de islas y restos flotantes. El botón de atraque solo funciona cerca del muelle; lejos, usa la baliza si el casco está crítico. En cooperativo, zarpar mantiene el final de run existente. La llegada a la costa avisa de que se conservan inventario, perro y jugadores.
- **Tutorial de navegación**: cinco pasos en el panel de objetivo del HUD (navegar, saquear, usar el cañón, probar el arpón y volver al muelle) con pistas de teclas y avance automático. Se guarda por navegador y se reinicia desde «Consejos de inicio» en Ajustes.
- **Astillero del muelle**: al abrir la Etapa 2 el cartel de hito cambia a «Astillero · Construye el barco · 500 de madera · Menú O». El casco aparece en el agua con andamio, sin velas, bandera ni cañones, bobeando en el muelle pero sin poder embarcarse hasta pagar su construcción; al terminarlo el cartel pasa a «Barco listo · Zarpa con V».
- **Cambio de modo al embarcar**: el HUD de supervivencia se oculta y entra una interfaz náutica propia con casco, bodega, rumbo en grados, velocidad, radar circular con islas, ballenas, tiburones, balsas, jefes y barrido, lista de amenazas cercanas, objetivo dinámico y barra de jefe. Con el casco por debajo del 40 % el objetivo indica rumbo cardinal y distancia al puerto seguro. La primera zarpada de la partida tiene una cinemática corta de mar abierto.
- **Cañón de cubierta**: <kbd>F</kbd> o el botón «Cañón» dispara al peligro más cercano en 34 m. Los tiburones y las balsas pueden hundirse y sueltan botín a la bodega; la ballena alterada y los jefes aguantan varios impactos.
- **Arpón de cubierta**: <kbd>G</kbd> o el botón «Arpón» busca una presa en 20 m, lanza una línea visual y repele al objetivo: hiere tiburones y balsas, los aleja del casco y anula sus mordiscos o abordajes durante unos segundos. Recarga en 1,6 s y también golpea a jefes y a la ballena alterada.
- **Red de abordaje**: <kbd>C</kbd> o el botón «Red» disponible desde el Velero (barco Nv.2). Despliega un anillo de red de 6 s que frena a los tiburones al 45 %, impide sus mordiscos y evita que las balsas salten a la cubierta; al desplegarla también suelta a la balsa que ya esté amarrada. Recarga en 16 s.
- **Puesto de vigilancia**: exclusivo de la Goleta (barco Nv.3). Dibuja chevrones en el borde del radar para hasta tres amenazas que todavía están fuera de alcance, muestra «Vigía · …» en el evento marino cuando se acercan y dispara el arpón automáticamente a presas a menos de 13 m cada 3,6 s. La cubierta muestra un chip «Vigía» con la recarga del apoyo automático.
- La tripulación, el perro y la cámara suben al barco; las islas tienen colisión, hay estela, balanceo con las olas, dos pequeños cañones en la cubierta y un farol en la goleta.
- **Casco y averías**: chocar contra una isla resta vida al casco (las rocas hacen más daño). A 0 el barco se hunde y se pierde toda la bodega: si ya visitaste el puerto seguro reapareces a su lado con el casco al 45 % para volver a puerto; si no, vuelves al muelle. Se repara en el menú del barco con madera. Cada cierto tiempo de navegación puede entrar una **tormenta marina**: lluvia, 28 % menos de velocidad y 4 puntos de casco cada 6 s.
- **Eventos marinos**: además de la tormenta, un **banco de niebla** reduce el alcance del radar un 38 % y cubre la vista; una **marea de restos** deja cuatro cajas flotantes por vela que se saquean con <kbd>E</kbd> y entran en la bodega.
- **Amenazas marinas**: cinco tiburones —de arrecife y cazadores con cicatrices y ojo rojo— patrullan alrededor de los arrecifes, y dos balsas de zombis derivan en mar abierto. Si navegas cerca, persiguen al barco; al alcanzarlo muerden el casco (−7 el de arrecife, −9 el cazador). Las **balsas abordan la cubierta**: se amarran al casco 5,5 s, roban una unidad de bodega por segundo y golpean el casco (−2 por segundo) hasta que las destruyes de un cañonazo con <kbd>F</kbd>; si las dejas, se retiran tras llevarse parte del botín. Los cazadores detectan a más distancia y nadan más rápido; cada cierto tiempo se suma un tiburón nuevo hasta un máximo de seis. Una **ballena alterada** de color oscuro y ojo rojo patrulla mar abierto y embiste cada 12 s (−12 de casco) si te acercas a menos de 32 m. Todas aparecen en el radar y en el sonar, y el HUD de navegación muestra la amenaza más cercana cuando no hay tormenta ni niebla.
- **Tiburones de orilla**: en solitario, si el superviviente se queda junto al agua lejos del muelle, una aleta aparece en la orilla, avisa y muerde (−9 de vida) si no se aleja a tiempo. Se retira 26 s y no acecha durante navegación ni en cooperativo.
- **Jefes marinos**: tras un tiempo de navegación emerge un **tiburón colosal** o un **kraken del abismo**, con aviso, rugido y barra de vida propia. Persiguen y embisten (hasta −22 de casco según su vida restante), se curan la distancia tras cada ataque y sueltan +2 datos de ballena, madera, comida y datos de bodega al ser derrotados con el cañón. El modo desarrollador permite invocarlos con el botón «Jefe marino».
- **Puerto seguro**: una sexta isla con muelle, caseta y farol. Al atracar descarga la bodega, entrega botín directo y repara el casco una vez por vela. Queda registrado como último puerto visitado: al hundirte reapareces a su lado con el casco al 45 % para volver sin perder la run, y su posición se marca con un anillo cian en el radar aunque quede fuera de alcance. Se marca en cian en el sonar y en el mapa del móvil.
- **Taller de puerto**: con el barco navegando junto al puerto seguro, <kbd>O</kbd> abre el menú del barco con el taller activo: reparación completa del casco en 8 s por su coste en madera y mejoras de nivel en 14 s por el coste normal. Si el barco se hunde o atracas durante el trabajo, el taller se cancela y devuelve los recursos; el muelle sigue reparando y mejorando al instante.
- **Reparación de emergencia**: <kbd>R</kbd> o el botón 🛠️ consume 4 🪵 de la bodega y recupera 20 de casco, con 12 s de enfriamiento. **Baliza de rescate**: <kbd>B</kbd> o 🆘 solo con el casco por debajo del 32 %; vuelve al muelle conservando la bodega a cambio de la mitad de la madera y deja el casco al 20 %.
- **Bodega**: 30/45/60 unidades según nivel. El botín de islas y restos flotantes se guarda a bordo y se descarga automáticamente al atracar. Cada isla y cada resto se saquea una vez por vela y se regenera al cambiar la vela.
- **Seis islas de cuatro tipos** con recompensas distintas: arena (madera, comida y palos), roca (madera, palos y munición), ruina (madera, vendas, munición y datos de ballena) y puerto (botín variado, descarga y reparación). Se marcan en el sonar y en el mapa del móvil.
- **Tres manadas de ballenas** animadas con cola, aleta y surtidores. Si el barco las acosa, se sumergen y el índice baja; al cambiar la vela migran a nuevas aguas.
- **App ballena.btc**: sonar con distancia y rumbo, dos escaneos por vela, +1 dato por manada y un índice decreciente al repetir la misma manada (+8, +6, +4 y +2 según cuántas veces se haya escaneado). El índice añade madera al cerrar la vela en verde; los datos son requisito de la goleta.
- El barco, su nivel, el casco, los datos y el índice se guardan en la partida y se sincronizan en cooperativo; las islas y manadas se regeneran con la semilla del mundo.

### Casa refugio

- Se desbloquea a los 10 minutos.
- Cuesta 300 de madera y se coloca arrastrando el icono de casa al mapa.
- Los zombis no pueden atacar al chico dentro, pero la casa recibe daño y puede derrumbarse.
- Reparación: 5 de madera por +60 de vida.
- La casa se vuelve translúcida cuando el jugador está dentro.
- **Modo refugio automático**: con la casa construida, un clic sobre ella (clic izquierdo en esquema nuevo o derecho en clásico) activa una ruta automática si el jugador está a menos de 8,5 m. El chico rodea la pared, atraviesa la puerta y termina dentro sin apuntar al hueco; cualquier movimiento manual, esquiva, tala u orden de movimiento cancela la ruta.
- **Miedo a la luz**: las hogueras (radio 4,8 m) y las luces colocadas (radio proporcional a su alcance, entre 3,2 y 6,6 m) hacen retroceder a los infectados normales. Los jefes son inmunes.

### Cooperativo

> Se abre con el botón **Cooperativo online** del menú principal, encima del selector de dificultad. Permite crear una sala o unirse con nombre y contraseña; después, la sala de espera configura mapa y dificultad y el anfitrión inicia la partida.

- Salas privadas con nombre y contraseña; hasta 4 jugadores.
- Lobby con anfitrión, invitados y botón de inicio.
- **Estado listo** por jugador en la sala de espera; el anfitrión ve cuántos están preparados antes de comenzar y el botón de inicio pulsa cuando todos están listos.
- **Expulsar invitados**: el anfitrión puede quitar a un jugador ocupado desde el lobby con el botón ✕; el invitado vuelve al formulario de sala con el aviso.
- El anfitrión elige **mapa y dificultad en el lobby**; la configuración se comparte con los invitados y se aplica al iniciar.
- **Revancha**: al terminar la partida la sala sigue abierta; el anfitrión lanza otra run con los mismos jugadores desde la pantalla final y el invitado espera o sale de la sala.
- **Marcas de equipo**: el botón de diana del chat marca un punto del terreno (anillo, columna y nombre durante 4,5 s) visible para toda la sala; límite de una marca cada 1,2 s y solo en tierra.
- **Invitación**: el anfitrión puede reabrir los datos de sala y contraseña desde el botón ✉ de la barra online durante la partida.
- El estado del perro, terreno, horda, muros, casa y suministros viaja por snapshots.
- **Reanimar compañeros**: al acercarte a un jugador caído aparece el botón 🫀; mantén <kbd>E</kbd> (o el botón) 2,2 s para revivirlo con el 40 % de vida. El anfitrión valida distancia y estado para evitar reanimaciones a distancia.
- **Espectador**: si caes y queda algún compañero vivo, la cámara le sigue; <kbd>Q</kbd>/<kbd>E</kbd> o el chip 👁️ cambian de compañero espectado, arrastrando se gira la cámara y el chip muestra el tiempo y las bajas de la run.
- **Reconexión**: si se pierde la conexión, el invitado reintenta automáticamente dos veces; el anfitrión reserva su puesto 60 s y restaura posición, vida, hambre y nivel. Si la ventana caduca, el puesto se libera.
- Los palos lanzados pueden herir a otros jugadores: fuego amigo activado.
- Indicador minimalista arriba en pantalla con latencia en ms y estabilidad de la conexión (estable, irregular o inestable).
- **Chat de equipo** con Enter, mensajes limitados a 80 caracteres y burbuja sobre el personaje.
- **Emotes** de saludo, sí, no y ánimo con clips GLB disponibles (`Working`, `Jump`, `Punch`), gestos de cabeza procedurales para sí/no y atajos Z/X/C/G.
- **Avisos rápidos** de ayuda y zombis con H, 🆘 y 🧟, reenviados por el anfitrión a toda la sala.
- El anfitrión valida y limita la frecuencia de chat y emotes; los mensajes de sistema avisan de conexiones y salidas.

## Controles

| Acción | Esquema nuevo | Esquema clásico |
| --- | --- | --- |
| Mover al chico | <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> | Clic derecho en el mapa |
| Atacar / interactuar | Clic izquierdo | Clic izquierdo |
| Esquivar una bala | <kbd>A</kbd> o <kbd>D</kbd> durante el disparo en cámara lenta, o toca un lado | Igual |
| Recoger objetos del suelo | Clic izquierdo sobre el objeto: con la cola activa se apila a la derecha; si no, el chico corre hasta él y solo lo recoge al tocarlo | Igual |
| Mover cámara | Clic derecho y arrastrar | Clic derecho |
| Zoom del mapa | Ctrl + rueda, <kbd>+</kbd>/<kbd>−</kbd>, botones +/− o pellizco táctil | Igual |
| Colocar muros | Clic central o rueda | Clic izquierdo sobre el terreno |
| Cambiar material o borrar muro | Botón de material o <kbd>M</kbd> | Igual |
| Cambiar arma | <kbd>1</kbd> palos · <kbd>2</kbd> pistola | Igual |
| Fabricar palos | <kbd>0</kbd> o botón 🥢 Fabricar de la barra rápida (2 🪵 → 3 🥢 · 3 s) | Igual |
| Recargar | <kbd>R</kbd> | <kbd>R</kbd> |
| Dar de comer al chico | <kbd>F</kbd> | <kbd>F</kbd> |
| Vendar una herida | <kbd>K</kbd> o botón 🩹 de la consola | Igual |
| Revivir a un compañero | Mantener <kbd>E</kbd> junto al caído o botón 🫀 | Igual |
| Marcar un punto (cooperativo) | Botón 🎯 de la barra de chat: marca el terreno bajo el cursor | Igual |
| Abrir el móvil | <kbd>J</kbd> o botón 📱 | Igual |
| Abrir la mochila | <kbd>I</kbd> o app Mochila del móvil | Igual |
| Barco y navegación | <kbd>O</kbd> o tarjeta ⛵ de la consola (encima de la casa) menú del barco · junto al puerto seguro <kbd>O</kbd> abre el taller (reparar 8 s o mejorar 14 s) · <kbd>V</kbd> cerca del muelle sube/baja · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> navega · <kbd>E</kbd> saquear isla o restos flotantes · <kbd>F</kbd> cañón · <kbd>G</kbd> arpón · <kbd>C</kbd> red de abordaje · <kbd>R</kbd> reparar a bordo · <kbd>B</kbd> baliza de rescate | Igual (sin navegación libre) |
| Construir hoguera | Botón 🔥 de la consola (15 🪵) y clic en el suelo | Igual |
| Dar de comer al perro | Botón del perro o clic sobre él | Igual |
| Modo vista | <kbd>V</kbd> | <kbd>V</kbd> |
| Pausa | <kbd>Esc</kbd> o <kbd>P</kbd> | <kbd>Esc</kbd> o <kbd>P</kbd> |
| Chat de equipo | <kbd>Enter</kbd> para escribir | Igual |
| Emotes | <kbd>Z</kbd> saludar · <kbd>X</kbd> sí · <kbd>C</kbd> no · <kbd>G</kbd> ánimo | Igual |
| Aviso rápido | <kbd>H</kbd> pedir ayuda | Igual |

Los controles, el audio y la accesibilidad se pueden ajustar desde el engranaje de la portada o de la pausa.

## Accesibilidad y ajustes

- **Escala de interfaz**: 100 %, 115 % o 130 % para HUD, avisos y botones de juego.
- **Reducir movimiento**: cámara sin suavizado, sin sacudidas de cámara ni de árboles y sin animaciones de interfaz.
- **Alto contraste**: paneles casi opacos, texto reforzado y bordes visibles en tema claro y oscuro.
- **Controles remapeables** y esquemas nuevo, clásico o personalizado.
- **Modo desarrollador local**: se abre desde la pantalla de pausa con el botón «Modo desarrollador» y la contraseña; el panel permite modo dios, recursos, niveles, mundos, barco, navegación, hordas, jefes, pausa, cambiar el aspecto del personaje entre aventurero y clásico y **colocación manual con fantasma** de casa, hoguera, trampa, barricada, torreta y luz. La casa se coloca gratis haciendo clic en el suelo y el resto usa sus modos normales de colocación. La sesión queda guardada solo en este navegador.
- **Subtítulos de eventos**: los avisos de suministro, nivel, casa, perro y victoria/derrota se muestran como texto legible.
- **Audio**: mezclador general/música/efectos y silencio persistente.
- Las preferencias se guardan en `muros-prefs` v2 (audio, controles, idioma, mapa, dificultad, clima, modificadores, nombre, tutorial, cola de acciones y accesibilidad) y el progreso en `muros-progress` (récords y victorias por dificultad y mapa).

## Mapas y rendimiento

| Mapa | Tamaño | Estilo de carga |
| --- | ---: | --- |
| Pequeño | 112 × 112 (7×7 chunks) | Terreno 4×4 y mar en los 3 chunks del este y del sur; 16 chunks de tierra cargados de golpe. |
| Grande | 144 × 144 (9×9 chunks) | Terreno 6×6 y mar en L; 36 chunks de tierra de golpe y cámara que sigue al jugador. |
| XL | 192 × 192 (12×12 chunks) | Terreno 9×9 y mar en L; 81 chunks de golpe, LOD 16/12/8 y densidad de árboles y objetos ajustada para rendimiento. |

> Árboles por partida: **60 en Pequeño, 128 en Grande y 200 en XL**, repartidos por los claros y bosques del campo de vegetación.

### Optimizaciones aplicadas

- **LOD por chunks** con reconstrucción limitada por frame.
- **Frustum culling** y bounding spheres recalculadas tras deformar el terreno.
- **InstancedMesh** para partículas.
- **Object pooling** para muros fantasma y partículas.
- **Materiales y geometrías compartidas** en árboles, piedras, muros y hogueras.
- **Cap de pixel ratio**: 2 en Pequeño/Grande y 1.75 en XL.
- **Campo de altura cacheado**: la IA consulta alturas en O(1).
- **Contador de FPS** discreto en gris y negro en el borde derecho del HUD (solo durante la partida).
- **Monitor `?perf=1`** que amplía ese contador con milisegundos, draw calls, triángulos y chunks.

### Benchmarks orientativos

Medidos en Node con el bloque real de generación del terreno, sin GPU:

| Mapa | Generación del campo de altura | Triángulos de terreno |
| --- | ---: | ---: |
| Pequeño | por medir con `?perf=1` | por medir |
| Grande | por medir con `?perf=1` | ~42k |
| XL | por medir con `?perf=1` | ~42k |

Los tiempos deben re-medirse tras el rediseño de mapas; los triángulos son la estimación de la malla de terreno completa. El overlay `?perf=1` es la referencia para medir el frame rate real en el navegador.

### Protocolo de baseline

1. Abrir `muros-3d/index.html?perf=1` en Pequeño, Grande y XL.
2. Jugar 2 minutos por mapa sin pausas.
3. Anotar FPS medio, frame time, draw calls, triángulos y chunks del overlay.
4. Repetir en un equipo de escritorio y un móvil de gama media.
5. Guardar los resultados con fecha, navegador, GPU y resolución.

Pendiente de ejecución manual: requiere navegador y GPU reales; no se puede medir desde Node.

## Guía de estilo visual

| Área | Regla |
| --- | --- |
| Paleta | Base piedra `#e8e4d9` / `#1d242c`; acento ámbar `#f2a134`; peligro rojo `#e5484d`; curación verde `#6ee7a8`. |
| Escala | 1 celda = 0.5 unidades; chico 0.95; perro 58 % del chico; zombi 1.12. |
| Presupuesto | Props ≤ 500 triángulos; personajes ≤ 10k; terreno ≤ 120k visibles; draw calls ≤ 150 en XL. |
| Animación | Movimiento con impulso suave, sin vaivenes largos; sacudidas de árbol ≤ 0.22 s y de cámara ≤ 0.5 s, solo en impactos. |
| UI | Esquinas de 9–18 px, tipografía del sistema, emoji como icono y textos en español/inglés. |
| Nombres | Runtime `muros-3d/index.html`; assets `assets/<categoría>/<nombre>.<ext>`, sin espacios ni mayúsculas. |
| Legal | Cada asset externo registra autoría, licencia y fuente antes de integrarse. |

## Pipeline de assets y licencias

1. Modelar o editar en Blender.
2. Exportar glTF/GLB con escala en metros y pivote en el suelo.
3. Optimizar con gltf-transform o Draco/meshopt y revisar el conteo de triángulos.
4. Registrar autoría y licencia en la tabla de esta sección.
5. Integrar como archivo en `assets/` o embebido en base64 en el runtime autocontenido.
6. Validar carga, LOD y rendimiento en Pequeño, Grande y XL.

| Asset | Fuente | Licencia | Estado |
| --- | --- | --- | --- |
| Three.js r170 | threejs.org | MIT | Integrado |
| PeerJS 1.5.4 | peerjs.com | MIT | Integrado |
| GLB de personajes y zombis | Embebidos en el runtime | Propios/CC0 | Embebido en base64 |
| Kenney Survival Kit, Food Kit y Tower Defense Kit | kenney.nl | CC0 1.0 | Integrado: leña, hoguera, valla, cofre, manzana y torreta |
| Quaternius Bullets Pickup y First Aid Kit | poly.pizza | CC0 | Integrado: munición y botiquín |
| Quaternius Character Animated (Poly Pizza) | poly.pizza | CC0 1.0 | Integrado: personaje aventurero alternativo, seleccionable en Modo desarrollador → Aspecto |
| Kenney Pirate Kit 2.1 | kenney.nl | CC0 1.0 | Evaluado; referencia visual y fuente opcional |
| Quaternius LowPoly Ship Pack | opengameart.org / quaternius.com | CC0 | Evaluado; alternativa no integrada |
| Poly Pizza (barcos) | poly.pizza | CC0/mixta por modelo | Evaluado; solo props verificados |
| SVG del README | Propios | Uso del proyecto | Terminado |

## Matriz de pruebas

| Caso | Pequeño | Grande | XL |
| --- | --- | --- | --- |
| Solitario: inicio, victoria, derrota y reinicio | Pendiente | Pendiente | Pendiente |
| Cooperativo 2 jugadores con latencia moderada | Pendiente | Pendiente | Pendiente |
| Cooperativo 4 jugadores y cierre del anfitrión | Pendiente | Pendiente | Pendiente |
| Cooperativo: lobby listo, chat, emotes, avisos y límites | Pendiente | Pendiente | Pendiente |
| Cooperativo: revivir, espectador y reconexión de invitados | Pendiente | Pendiente | Pendiente |
| Barco: navegación, puerto, reparación, baliza, tiburones, balsas y ballena alterada | Pendiente | Pendiente | Pendiente |
| Progresión: casa 300, cinco mundos y apertura de la Etapa 2 | Pendiente | Pendiente | Pendiente |
| Crafteo: leña da madera y fabricación de palos con cuenta atrás (2 🪵 → 3 🥢 · 3 s) | Pendiente | Pendiente | Pendiente |
| Props: munición, comida, leña, botiquín, hoguera, torreta, valla y cofre con modelos GLB | Pendiente | Pendiente | Pendiente |
| Ajustes: escala, contraste, movimiento y audio | Pendiente | — | — |
| Táctil y ventanas estrechas | Pendiente | — | — |
| Navegadores: Chrome, Edge, Firefox y Safari | Pendiente | Pendiente | Pendiente |

## Estructura del proyecto

```text
intento/
├─ README.md                    Esta guía
├─ docs/                        Arte y esquemas del README
│  ├─ whales.jpg                Portada del README
│  ├─ hero.svg
│  ├─ hud.svg
│  ├─ terrain-schema.svg
│  ├─ dog-ai.svg
│  └─ roadmap.svg
├─ muros-3d/                    Proyecto ejecutable
│  ├─ index.html                Runtime autocontenido: motor, UI, assets GLB y lógica
│  ├─ src/                      Módulos TypeScript del proceso de refactorización
│  │  ├─ config.ts              Constantes, paletas y dificultades
│  │  ├─ terrain.ts             Terreno modular y alturas
│  │  ├─ grid.ts                Grid, ocupación y flow field
│  │  ├─ player.ts              Lógica del superviviente
│  │  ├─ zombies.ts             Horda y colisiones
│  │  ├─ weapons.ts             Palos y pistola
│  │  ├─ pickups.ts             Comida y munición
│  │  ├─ effects.ts             Partículas y trazadoras
│  │  ├─ walls.ts               Muros y previsualización
│  │  ├─ trees.ts               Árboles y tala
│  │  ├─ hud.ts                 HUD modular
│  │  ├─ game.ts                Orquestación de la versión modular
│  │  └─ main.ts                Entrada de la versión modular
│  ├─ package.json              Scripts y dependencias
│  ├─ tsconfig.json             Configuración TypeScript estricta
│  ├─ robots.txt                Rastreo y sitemap
│  ├─ sitemap.xml               Sitemap para buscadores
│  ├─ og.png                    Imagen social 1200×630
│  └─ vercel.json               Build estático y cabeceras para Vercel
└─ muros-zombis-offline.html    Variante offline del juego
```

> La build actual publica `muros-3d/index.html` como runtime principal. `muros-3d/src/` se conserva como base de la refactorización modular.

## Puesta en marcha

Requisitos: Node.js 18 o superior y un navegador con WebGL2.

```bash
cd muros-3d
npm install
npm run dev
```

Para publicar:

```bash
cd muros-3d
npm run build
```

La build copia `index.html`, `robots.txt`, `sitemap.xml` y `og.png` a `muros-3d/dist/`. En Vercel, `muros-3d/vercel.json` ya apunta a `dist`, añade cabeceras de seguridad y cachea la imagen social.

### Analítica y SEO

- **Vercel Web Analytics:** el HTML carga `/_vercel/insights/script.js` fuera de localhost. Hay que activar **Web Analytics** en el panel del proyecto de Vercel para que empiece a recoger visitas.
- **SEO:** título y descripción orientados a búsqueda, canonical a `https://wallsbtc.vercel.app/`, Open Graph y Twitter Card con `og.png` (1200×630), datos estructurados `VideoGame`/`WebApplication`, `robots.txt` y `sitemap.xml`.
- Al cambiar el idioma, el `<html lang>` y el `<title>` se actualizan en cliente.

### Parámetros de desarrollo

| Parámetro | Efecto |
| --- | --- |
| `?perf=1` | Amplía el contador de FPS con milisegundos, draw calls, triángulos y chunks. |
| `?shadows=0` | Desactiva las sombras del sol (las sombras de contacto siguen activas). |
| `?shadows=1` | Fuerza las sombras del sol también en móviles pequeños. |
| `?btcdemo=1` | Acelera las velas del mercado para probar los bonus. |
| `?wood=500` | Empieza con madera extra. |
| `?house=60` | Cambia el tiempo de desbloqueo de la casa. |
| `?mstep=60` | Cambia el intervalo de los hitos de nivel. |

## Validación técnica

Comprobaciones realizadas durante el desarrollo:

- **Sintaxis**: el bloque principal de `muros-3d/index.html` compila sin errores de parseo.
- **Terreno**: probado en los tres tamaños de mapa y varias semillas; las esquinas alternan entre libres y con montaña.
- **Hogueras**: colocación elegida con fantasma, animación de aparición y cinemática de primera vez; coste y límite de 3.
- **Perro**: simulación de ataque, muerte por impactos, alimentación y seguimiento; se mantiene dentro del radio objetivo.
- **Rendimiento**: presupuesto de triángulos y benchmark de generación incluidos arriba.

La validación de frame rate final debe hacerse en el navegador con `?perf=1`, porque depende de la GPU y del tamaño de ventana.

## Roadmap

> **Solo pendientes.** Lo ya implementado se documenta en «Características» y «Sistemas de juego»; no se repite aquí.

**Dirección:** campaña en dos etapas (terrenal y mar), cinco mundos, solitario o cooperativo de hasta 4 jugadores, low-poly isométrico. El mar es la segunda mitad de la campaña, no un final alternativo.

### Prioridad actual

1. **Cerrar la Etapa 2 (mar)**: reaparición en puerto, amenazas marinas mayores, sectores de mar abierto, economía marina y cooperativo marítimo.
2. **Cooperativo completo**: migración o recuperación de host, espectador avanzado y tolerancia a latencia.
3. **Rendimiento**: medir mar y XL con `?perf=1`; generación y chunks en Worker; instancing, pooling, LOD sin costuras y postproceso adaptable.
4. **Supervivencia y construcción profundas**: moodles completos, rasgos y habilidades por uso, crafteo por estaciones y fortalezas con integridad, permisos y asedios.

### Etapa 2 pendiente (mar)

- [ ] POIs y peligros adicionales en islas; sectores de mar abierto con vuelta a puerto sin perder la run.
- [ ] Economía marina cerrada: precios y escáner compartido en cooperativo.
- [ ] **Cooperativo marítimo**: tripulación compartida, timón alterno y saqueo coordinado de islas.
- [ ] Medir el mar contra la línea base terrenal con `?perf=1`.

### Supervivencia y mundo

- [ ] **Moodles completos**: sed, fatiga, pánico, temperatura y suciedad, con tooltips y penalizaciones claras (hambre, dolor, sangrado e infección ya están en el HUD).
- [ ] **Salud**: desinfectante y estados avanzados del perro.
- [ ] **Rasgos y habilidades por uso**: rasgos positivos y negativos al crear el personaje, y habilidades que suben al usar armas y herramientas.
- [ ] **Objetos**: durabilidad, kits de reparación, cantimplora, botiquín y comida que caduca.
- [ ] **Crafteo por estaciones**: hoguera, banco de carpintería y mesa de trabajo, con ingredientes, tiempo y ruido.
- [ ] **Clima en declive**: frío, apagón, agua, generador ruidoso, recolector de lluvia y velas.
- [ ] **Clima y presets por bioma**: clima propio de cada zona y presets de mapa; los biomas de pradera, bosque, roca/nieve y costa ya se generan y tiñen el terreno.
- [ ] **Transición entre mundos**: cinemática breve, variantes de enemigos y recursos por mundo, y props de entorno reutilizables.
- [ ] **Subsuelo**: túneles físicos, techo de cueva, más capas y biomas, minerales, crafteo subterráneo y mapa del subsuelo.
- [ ] **Móvil**: teléfono en cooperativo con mercado autoritativo, mensajes compartidos, cartera/compras y mercado profundo con alertas; navegación accesible.
- [ ] **Historia**: premisa, campaña en dos etapas, diálogos y NPCs, facciones, eventos de mundo y lore coleccionable con decisiones que cambian aliados, base o final.

### Construcción, física y combate

- [ ] **Piezas**: cimiento, muro, puerta, ventana, suelo, escalera y techo con snapping, rotación y vista previa.
- [ ] **Integridad estructural** y colapso parcial; **Tótem de refugio** con permisos y mantenimiento por vela.
- [ ] **Puertas y cerraduras**, props destructibles, trampas y defensas, y asedios que eligen el punto débil.
- [ ] **Física**: empuje real, balística con rebote y fricción, objetos arrastrables, escombros y túneles con inercia.
- [ ] **Personajes**: 4–6 supervivientes nuevos, dos variantes de perro, skins y habilidades pasivas.
- [ ] **Ambiente sonoro reactivo**: capas de viento, lluvia y cueva que respondan al bioma y al clima.

### Cooperativo, rendimiento y release

- [ ] **Migración o recuperación de host** si el anfitrión se cae, y **predicción/interpolación local** para reducir el retraso percibido.
- [ ] **Espectador avanzado**: zoom, seguimiento manual con clic en el mundo y resumen detallado al terminar la reanimación (cámara libre y resumen básico ya están).
- [ ] **XL**: campo de altura y chunks en Worker, pooling, fusión de chunks lejanos, InstancedMesh para vegetación, culling y resolución dinámica.
- [ ] **Red**: snapshots optimizados para XL y 4 jugadores.
- [ ] **Meta**: skins, cosméticos y motivos para rejugar (logros y desbloqueos de arsenal ya están).
- [ ] **Accesibilidad y plataformas**: teclado completo, lector de pantalla, gamepad y subtítulos de eventos sonoros.
- [ ] **Release**: pipeline de assets y licencias con LOD, compresión y pantallas de carga; equilibrio de recursos, precios y curva de dificultad; matriz de pruebas en 3 escritorios, 2 portátiles y 2 móviles, y checklist de calidad.
- [ ] **Post-lanzamiento**: temporadas, nuevos mundos y editor de mapas.

### Cómo mantener este roadmap

- Lo completado se retira de aquí y se resume en «Características» o «Sistemas de juego».
- Cada pendiente debe indicar qué se mide (jugabilidad, rendimiento o red) para poder marcarlo como hecho.

## Créditos

- **Three.js**: motor de render 3D.
- **PeerJS**: transporte WebRTC para el cooperativo.
- **Binance**: datos públicos de velas BTCUSDT.
- **Modelos GLB**: personajes, zombis y props low-poly embebidos en base64 dentro del runtime.
- **Assets 3D integrados (CC0)**: Kenney Survival Kit, Food Kit y Tower Defense Kit; Quaternius Bullets Pickup y First Aid Kit.
- **Arte y esquemas del README**: SVG y Mermaid creados para el proyecto.

Proyecto privado (`"private": true`). No se distribuye como paquete de npm.
