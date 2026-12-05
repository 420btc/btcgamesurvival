<div align="center">
  <img src="docs/hero.svg" alt="Muros y Ballenas: supervivencia isométrica 3D" width="100%">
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

El proyecto combina un render 3D ligero con sistemas de juego clásicos: pathfinding por flow field, muros destructibles, recursos, un mercado del móvil con velas de Bitcoin de 5 minutos (datos públicos o modo demo) y una base cooperativa P2P para hasta cuatro jugadores, hoy sin entrada en el menú principal.

La dirección de diseño toma la supervivencia sistémica de Project Zomboid (moodles, heridas, profesiones y crafteo), la construcción de fortalezas de Rust (materiales, integridad, permisos y mantenimiento) y la presión de los infectados de DayZ (ruido, aggro por vista, infectados militares y eventos), adaptadas a runs de varias velas, a una cadena de cinco mundos que desemboca en el mar de las ballenas y al estilo low-poly.

La versión publicada es un **runtime autocontenido** en `muros-3d/index.html`: incluye el motor, la interfaz, los modelos GLB en base64 y la lógica del juego. La carpeta `muros-3d/src/` conserva módulos TypeScript del proceso de refactorización.

> El mundo se genera de nuevo en cada partida. Las montañas, árboles y ramas cambian de posición; las hogueras las construyes tú.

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
| Supervivencia | Vida, hambre, velocidad temporal al comer, niveles cada 5 minutos y muerte permanente de la partida. |
| Muros dibujables | Traza líneas con el ratón o coloca bloques con la rueda: madera (1 🪵 · 40 de aguante), piedra (2 🪵 · 110) o metal (4 🪵 · 240). Puedes reparar muros dañados con el mismo material (1 🪵 = +40), mejorarlos pagando la diferencia o borrarlos con 🧹 recuperando su coste. |
| Horda adaptativa | La capacidad de zombis crece con el tiempo y se ajusta al rendimiento del jugador: presión cuando va bien, respiro cuando va justo. |
| Zombis variados | Caminante, corredor, bruto, soldado armado, escupidor, chillón y blindado, cada uno con color, tamaño, vida, daño y equipo propios. En el último mundo aparece un jefe final: **El Muro** o **La Ballena**. |
| Oleadas dirigidas | Marea, cacería, asedio, patrulla armada y La Horda en tres fases, con composición propia, aviso en pantalla y escala de dificultad. |
| Flow field | Los zombis calculan rutas hacia el superviviente más cercano evitando árboles y muros, y penalizando los desniveles. |
| Armas | Palos balísticos, pistola, escopeta de cono y rifle de precisión, con recarga y munición propia. |
| Terreno procedural | Cordilleras repartidas por el mapa, picos con nieve, laderas de roca y zona central despejada. |
| LOD por chunks | El terreno se divide en chunks de 16 celdas con tres niveles de detalle para sostener el rendimiento. |
| Recursos | Madera de árboles, comida, munición y ramas de palo repartidas por el mundo. |
| Puntos de interés | 2–3 puestos por partida (tienda, clínica, comisaría y depósito) con una caja de botín que se saquea al acercarse: comida, curación, munición o madera. |
| Perro compañero | Sigue, ataca, vuelve, recibe daño, se alimenta y puede morir. Tiene HUD y estado propio. |
| Hogueras | Se construyen con 15 🪵 (máximo 3) **eligiendo el sitio** con un fantasma de colocación; aparecen con animación, luz cálida, chispas y humo; no curan. |
| Luces fijas | Menú con tecla <kbd>U</kbd> o botón 💡: tres temperaturas (cálida, fría y ámbar), intensidad y alcance ajustables, hasta 6 luces de 8 🪵. Se colocan con fantasma, se guardan con la partida y se sincronizan en cooperativo. |
| Iluminación y nitidez | Antialiasing MSAA real en el render target (hasta 4 muestras), menos desenfoque de bordes, luz hemisférica de relleno y un contraluz cálido para dar volumen al low-poly. |
| Mercado del móvil | Velas de 5 min: en verde +20 🪵, +1 🍎 y +8 ❤️; en rojo +1 💣 y +1 🔥. Sin objetos cayendo del cielo. |
| Objetivo de run | Explora cinco mundos (Valle, Ceniza, Escarcha, Cavernas y Abismo). Cada vela da una pequeña ventaja de mercado y el portal exige refugio y bajas. El mar de las ballenas es la Etapa 2 planificada. |
| Refugio | Casa desbloqueable a los 10 minutos por 500 de madera, con reparación y protección real. |
| Audio procedural | Música y efectos generados con WebAudio; volumen general, música y efectos, y silencio persistente. Se retiró el viento ambiental. |
| Cooperativo | Base P2P de hasta 4 jugadores con lobby, ping, chat y emotes; queda fuera del menú principal actual hasta la Fase 9. |
| Mapas | Pequeño, Grande y XL con generación por chunks y seguimiento de cámara. |
| Monitor de rendimiento | Overlay opcional con FPS, milisegundos, draw calls, triángulos y chunks activos. |
| Bitácora visual | Chip arriba a la derecha con la hora del día, la era actual, el progreso de los cinco mundos y el barco de la Etapa 2; se abre al pasar el cursor o tocar. |
| Menú principal | Portada con emblema, lore de las dos etapas y carruseles por pasos (dificultad, mapa, modificadores y clima) con confirmación ✕/✓; ajustes de tema, idioma y controles arriba a la derecha. |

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

1. En el menú se elige dificultad, tamaño de mapa, modificadores y clima.
2. El anfitrión sortea una semilla y genera el terreno.
3. El chico aparece en la zona central despejada.
4. Los zombis aparecen en el borde en el mapa Pequeño, o alrededor del jugador en Grande/XL, y el flow field calcula su ruta.
5. El jugador tala árboles, recoge ramas, construye muros, hogueras y defensas, y administra comida.
6. Cada 5 minutos cierra una vela del mercado del móvil y da una ventaja pequeña y directa: no caen objetos del cielo.
7. A los 10 minutos se desbloquea la casa refugio.
8. La cadena de cinco mundos se recorre con portales. La run arcade termina al caer o al cerrar el último mundo; el escape por mar es un final alternativo actual y la transición prevista a la Etapa 2.

## Generación del mundo

<img src="docs/terrain-schema.svg" alt="Pipeline y distribución del terreno" width="100%">

### Algoritmo de montañas

1. **Semilla por partida**. La semilla se guarda en el anfitrión y se comparte con los invitados para que todos vean el mismo mundo.
2. **Cordilleras repartidas**. Se sortean varias elipses inclinadas por sectores del mapa, con radios, alturas y dientes distintos. Ya no hay montañas fijas en las esquinas.
3. **Esquinas procedurales**. Cada esquina tiene aproximadamente un 30 % de probabilidad de recibir un macizo; puede quedar libre o con montaña.
4. **Perfil geológico**. La altura combina la elipse de la cordillera, una cresta angular y ruido ridged multiescala para producir pendientes variables y picos definidos.
5. **Zona central despejada**. Una máscara radial protege el punto de aparición y deja espacio para construir.
6. **Campo de altura**. Se muestrea a 4 muestras por celda en el mapa pequeño y a 2 en Grande/XL.
7. **Consulta rápida**. `hAt(x, z)` interpola bilinealmente el campo; la IA y las colisiones no recorren montañas una por una.

### LOD y densidad

| Mapa | Celdas | Chunks activos | LOD cerca | LOD medio | LOD borde | Triángulos de terreno |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pequeño | 80 × 80 | 25 | 48 segmentos | 32 | 16 | ~74k |
| Grande | 160 × 160 | 100 | 32 segmentos | 24 | 16 | ~75k |
| XL | 256 × 256 | 121 | 32 segmentos | 24 | 16 | ~86k |

- Cada chunk cubre 16 celdas y se reconstruye como máximo **2 veces por frame** cuando cambia el LOD.
- Los chunks nuevos se crean por cercanía, hasta **6 por frame** en XL.
- La densidad cerca del jugador es mayor que la resolución original del terreno.
- El terreno usa colores por vértice: arena y dunas en el Valle, montañas antiguas en los picos y paletas propias en Ceniza, Escarcha, Cavernas y Abismo.

## Sistemas de juego

### Supervivencia

- Vida máxima inicial de 100; sube +25 en los hitos de 5, 10 y 15 minutos.
- El hambre baja con el tiempo y acelera al avanzar la partida.
- El chico puede moverse manualmente con WASD en el esquema nuevo. En el esquema clásico conserva la huida y la tala automáticas.
- Comer restaura hambre y vida, y da velocidad extra temporal.

### Muros y zombis

- Cada muro cuesta 1 de madera y tiene 40 puntos de vida.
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
| Soldado | Verde oliva | Casco, chaleco y pistola; detecta a 22 m y dispara entre 3,2 y 11 m. | Patrulla armada pasados ~100 s |

**IA y oleadas**

- La vista usa línea de visión por rejilla: muros y árboles bloquean la detección.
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

```mermaid
stateDiagram-v2
    [*] --> Sigue
    Sigue --> Ataca: zombi dentro de 5.5
    Ataca --> Sigue: sin amenaza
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
- El HUD muestra vida, saciedad y estado: Sigue, Ataca, Herido, Hambriento o Cayó.
- En cooperativo, el anfitrión simula al perro y los invitados interpolan posición, orientación y mordisco.

### Hogueras

- Se construyen con el botón 🔥 de la consola: **15 🪵** y un máximo de **3** por partida.
- **Eliges el sitio**: aparece un fantasma con anillo verde/rojo; clic para colocar, clic derecho o `Esc` para cancelar.
- Se colocan en zona llana y libre; ya no se generan solas en el mapa.
- Aparecen con una animación de crecimiento y polvo. La primera hoguera de cada perfil muestra una cinemática corta explicando que ilumina y no cura.
- Modelo de piedras, troncos, brasas y tres llamas animadas.
- `PointLight` cálida con parpadeo suave y partículas de chispas y humo.
- No curan por sí solas: son refugio visual y ambiental. La hoguera será estación de crafteo en la Fase 4.

### Ramas y palos

- Antes los palos solo salían al talar árboles (+2 por árbol).
- Ahora el mundo reparte **16 ramas iniciales** y añade una nueva cada **2.2 s** hasta un máximo de **40**.
- El **62 %** aparece junto a árboles; el resto en claros transitables.
- Cada rama recogida da **+2 palos**.

### Mercado y velas

- Cada 5 minutos cierra una vela del mercado del móvil.
- En verde: +20 🪵, +1 🍎 y +8 ❤️ al equipo. En rojo: +1 💣 y +1 🔥.
- Ya no caen objetos del cielo: la ventaja es directa y pequeña.
- El botón 📱 de la esquina inferior derecha muestra precio, gráfico, cuenta atrás y previsión del bonus, con badge e icono de aviso.
- El modo `?btcdemo=1` acelera las velas para probar el sistema.

### Casa refugio

- Se desbloquea a los 10 minutos.
- Cuesta 500 de madera y se coloca arrastrando el icono de casa al mapa.
- Los zombis no pueden atacar al chico dentro, pero la casa recibe daño y puede derrumbarse.
- Reparación: 5 de madera por +60 de vida.
- La casa se vuelve translúcida cuando el jugador está dentro.

### Cooperativo

> La base P2P sigue en el runtime, pero el botón de online está fuera del menú principal actual; se reactivará al cerrar la Fase 9.

- Salas privadas con nombre y contraseña; hasta 4 jugadores.
- Lobby con anfitrión, invitados y botón de inicio.
- **Estado listo** por jugador en la sala de espera; el anfitrión ve cuántos están preparados antes de comenzar.
- El anfitrión elige **mapa y dificultad en el lobby**; la configuración se comparte con los invitados y se aplica al iniciar.
- El estado del perro, terreno, horda, muros, casa y suministros viaja por snapshots.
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
| Mover cámara | Clic derecho y arrastrar | Clic derecho |
| Zoom del mapa | Ctrl + rueda, <kbd>+</kbd>/<kbd>−</kbd>, botones +/− o pellizco táctil | Igual |
| Colocar muros | Clic central o rueda | Clic izquierdo sobre el terreno |
| Cambiar material o borrar muro | Botón de material o <kbd>M</kbd> | Igual |
| Cambiar arma | <kbd>1</kbd> palos · <kbd>2</kbd> pistola | Igual |
| Recargar | <kbd>R</kbd> | <kbd>R</kbd> |
| Dar de comer al chico | <kbd>F</kbd> | <kbd>F</kbd> |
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
- **Tema de interfaz**: automático, claro u oscuro, con botón rápido arriba a la derecha del menú y selector en Ajustes.
- **Reducir movimiento**: cámara sin suavizado, sin sacudidas de cámara ni de árboles y sin animaciones de interfaz.
- **Alto contraste**: paneles casi opacos, texto reforzado y bordes visibles en tema claro y oscuro.
- **Controles remapeables** y esquemas nuevo, clásico o personalizado.
- **Subtítulos de eventos**: los avisos de suministro, nivel, casa, perro y victoria/derrota se muestran como texto legible.
- **Audio**: mezclador general/música/efectos y silencio persistente.
- Las preferencias se guardan en `muros-prefs` v2 (audio, controles, idioma, mapa, dificultad, clima, modificadores, tema, nombre, tutorial y accesibilidad) y el progreso en `muros-progress` (récords y victorias por dificultad y mapa).

## Mapas y rendimiento

| Mapa | Tamaño | Estilo de carga |
| --- | ---: | --- |
| Pequeño | 80 × 80 | Terreno completo con chunks de alta densidad. |
| Grande | 160 × 160 | Cámara que sigue al jugador y LOD variable. |
| XL | 256 × 256 | Streaming de chunks cercanos y límite de horda para sostener el frame rate. |

### Optimizaciones aplicadas

- **LOD por chunks** con reconstrucción limitada por frame.
- **Frustum culling** y bounding spheres recalculadas tras deformar el terreno.
- **InstancedMesh** para partículas.
- **Object pooling** para muros fantasma y partículas.
- **Materiales y geometrías compartidas** en árboles, piedras, muros y hogueras.
- **Cap de pixel ratio**: 2 en Pequeño/Grande y 1.5 en XL.
- **Campo de altura cacheado**: la IA consulta alturas en O(1).
- **Monitor `?perf=1`** con FPS, milisegundos, draw calls, triángulos y chunks.

### Benchmarks orientativos

Medidos en Node con el bloque real de generación del terreno, sin GPU:

| Mapa | Generación del campo de altura | Triángulos de terreno |
| --- | ---: | ---: |
| Pequeño | ~35–65 ms | ~74k |
| Grande | ~35–60 ms | ~75k |
| XL | ~95–130 ms | ~86k |

Los valores varían según la máquina y la semilla. El overlay `?perf=1` es la referencia para medir el frame rate real en el navegador.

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
| GLB de personajes y zombis | Pendiente de documentar | Pendiente | Embebido en base64 |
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
| Ajustes: escala, contraste, movimiento y audio | Pendiente | — | — |
| Táctil y ventanas estrechas | Pendiente | — | — |
| Navegadores: Chrome, Edge, Firefox y Safari | Pendiente | Pendiente | Pendiente |

## Estructura del proyecto

```text
intento/
├─ README.md                    Esta guía
├─ docs/                        Arte vectorial y esquemas del README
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
| `?perf=1` | Muestra el overlay de rendimiento. |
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

<img src="docs/roadmap.svg" alt="Roadmap por fases: cimientos, vertical slice, mundo, supervivencia, fortalezas, jefes, historia, XL, cooperativo y lanzamiento" width="100%">

Este roadmap es la guía viva del proyecto. La regla principal es **cerrar una fase antes de abrir la siguiente**, salvo dependencias técnicas que se puedan preparar en paralelo. Cada fase incluye objetivos, tareas, criterios de aceptación y notas para solitario y cooperativo.

La dirección a partir de la Fase 4 es clara: **supervivencia sistémica inspirada en Project Zomboid**, **infección y aggro inspirados en DayZ** y **construcción de fortalezas inspirada en Rust**, dentro de un runtime low-poly en Three.js y con los muros como centro del progreso. No se busca simular PZ ni DayZ al 100 %: se toman sus ideas legibles (moodles, heridas, profesiones, crafteo, mundo en declive, ruido, infectados armados y eventos) y se adaptan a runs de varias velas y a la cadena de mundos.

Las Fases 4 y 5 pueden tener prototipos técnicos en paralelo, pero se consideran cerradas solo al cumplir su definición de hecho.

Estados: **Hecho**, **Parcial**, **Pendiente**, **Futuro**. Prioridades: **P0** bloquea la base, **P1** define el juego, **P2** amplía y pule.

### Narrativa lineal: dos etapas

La campaña se cuenta en dos etapas cerradas y consecutivas. No hay atajos ni finales que compitan entre sí: **para navegar hay que sobrevivir primero en tierra**.

| Etapa | Nombre | Punto de entrada | Contenido | Salida |
| --- | --- | --- | --- | --- |
| 1 | Mundos terrenales | Run actual | Valle → Ceniza → Escarcha → Cavernas → Abismo: muros, refugio, recursos, jefes y portales | El último portal abre la costa y desbloquea la Etapa 2 |
| 2 | Mundo marino | Playa y embarcadero | Barcos de 3 niveles, archipiélago, ballenas-índice, tormentas y economía del móvil | Fase principal de la campaña; no es un final |

Reglas de la narrativa:

- **Progresión lineal:** la Etapa 2 no se abre por atajos. Se desbloquea al cerrar la cadena terrenal (último jefe y portal). El mar es la recompensa y el nuevo mundo, no una pantalla de victoria.
- **El escape actual cambia de significado:** la Fase 1.7 (barco y final alternativo) queda como base técnica y tutorial de navegación. En campaña, zarpar pasa a ser la transición a la Etapa 2; la run arcade conserva la victoria actual como cierre.
- **Una sola prioridad:** la Etapa 1 debe estar pulida —mecánicas, equilibrio y rendimiento— antes de abrir el desarrollo extensivo del mar. El contenido marino se diseña ahora y se implementa después del hito H0.
- **Coherencia de tono:** la etapa marítima mantiene la sátira del móvil y el mercado, pero la economía ahora sirve para navegar más lejos, no para recibir objetos del cielo.
- **Nomenclatura:** «Etapa» es la estructura narrativa; «Fase» e «hito» son unidades de desarrollo. La Etapa 1 agrupa la run terrenal (Fases 0–1.10) y su pulido; la Etapa 2 agrupa los hitos H0–H5.

**Hilo narrativo (canon):**

1. **Valle de arena** — el chico despierta en una costa de arena. Aprende a talar, a levantar muros y a encender su primera hoguera: nada viene dado.
2. **Ceniza y Escarcha** — el mundo se apaga. Las velas del móvil son la única señal de vida y cada portal abre una tierra peor.
3. **Cavernas y Abismo** — el descenso revela que el mar de las ballenas no es un mito, sino el destino al que llevan los tres mundos de superficie.
4. **Etapa 2 · Mar de las ballenas** — la costa es la salida. El archipiélago, los barcos y el índice de ballenas convierten el final de la Etapa 1 en el comienzo del verdadero mundo.

Los tres mundos de superficie, las dos capas subterráneas y el mar forman una sola línea temporal; no son contenido intercambiable ni escenarios nuevos sin relación entre sí.

**Hitos de la Etapa 1 (gate H0):**

| Hito | Fases | Qué se valida | Estado |
| --- | --- | --- | --- |
| E1-A · Base jugable | 0–1 | Tutorial, run completa y sin errores de consola | Parcial |
| E1-B · Rejugabilidad | 1.5 | Tres formas de afrontar la run y modificadores útiles | Parcial |
| E1-C · Mundos | 1.6 y 1.10 | Cinco mundos, portales y tema correcto al viajar | Hecho |
| E1-D · Móvil y mercado | 1.9 | Abrir/cerrar, navegador, bonus por vela y coop pendiente | Parcial |
| E1-E · Cierre y pulido (H0) | Todas | Balance 35–55 %, baseline `?perf=1`, matriz de pruebas y QA | Pendiente |

### Referencias de diseño

**Project Zomboid — supervivencia legible**

| Idea original | Adaptación a Muros y Ballenas |
| --- | --- |
| Moodles de hambre, sed, fatiga, pánico, dolor, temperatura y sangrado | Iconos compactos con tooltip y penalizaciones claras; el chico y el perro tienen estados propios. |
| Heridas, vendajes e infección | Cortes y mordiscos con sangrado, vendas, desinfectante y riesgo de infección con aviso. |
| Profesiones y rasgos | 6–8 arquetipos con ventaja, desventaja y equipo inicial; se elige al empezar. |
| Habilidades por uso | Carpintería, puntería, cuerpo a cuerpo, cocina, forrajeo y cuidado del perro. |
| Crafteo por estaciones | Hoguera, banco de carpintería y mesa de trabajo; recetas con ingredientes y tiempo. |
| Mundo en declive | Apagón de luz y agua, generador ruidoso, recolector de lluvia y velas. |
| Ruido y sigilo | Correr, disparar y construir atrae hordas; agacharse reduce el ruido. |
| Loot y puntos de interés | Casas, tienda, clínica y comisaría con tablas de botín. |
| Radio, TV y notas | Narrativa ambiental, pistas y avisos de eventos durante las velas. |

**DayZ — infección, ruido y mundo hostil**

| Idea original | Adaptación a Muros y Ballenas |
| --- | --- |
| Infectados que se alertan por vista y sonido y persiguen | Aggro por línea de visión y ruido, memoria breve del último avistamiento, investigación y deambular. **Implementado.** |
| Disparos y armas ruidosas atraen hordas; los supresores atraen menos | Disparar, talar, construir y los ladridos generan ruido con radio propio; los supresores quedan para más adelante. **Implementado el ruido.** |
| Infectados militares con chaleco, casco y arma | Soldado con equipo y pistola que aparece pasada la primera fase de la partida. **Implementado.** |
| Variedad de infectados por entorno | Siete tipos con tintes, gear y reglas propias: caminante, corredor, bruto, soldado, escupidor, chillón y blindado. **Implementado.** |
| Heridas, sangrado y condición de ropa y armas | Vendajes, desinfectante y deterioro de equipo en la Fase 4. |
| Infección por heridas mal tratadas, no por mordisco | Riesgo de infección al curar mal una herida, con aviso, fiebre y tratamiento. |
| Estamina, peso y temperatura | Resistencia al correr, peso del inventario y frío por bioma en la Fase 4. |
| CLE y eventos dinámicos: helicópteros, convoyes y zonas militares | Tablas de botín por POI y eventos anunciados por radio en las Fases 3 y 7. |
| Construcción de bases y reparación de ruinas | Muros por materiales, tótem de refugio y mantenimiento en la Fase 5. |
| Día/noche y clima dinámico | Ciclo de luz y tormentas que cambian la visibilidad y el comportamiento de los infectados en la Fase 4. |

**Rust — construcción y asedio**

| Idea original | Adaptación a Muros y Ballenas |
| --- | --- |
| Plan de construcción y martillo | Ya existe el trazo y la vista previa; se añaden piezas, rotación y mejora de material. |
| Madera → piedra → metal | Muros por niveles con vida, coste, reparación y peso. |
| Tool cupboard | **Tótem de refugio**: reclama un área, da permisos a compañeros y cobra mantenimiento. |
| Integridad estructural | Las piezas necesitan soporte; si cae la base, se derrumba una sección. |
| Puertas, cerraduras y airlocks | Puertas, candados, doble puerta y muros de sacrificio. |
| Soft/hard side y asedios | Los zombis atacan la pieza más débil y abren brechas; sin PvP con explosivos. |
| Upkeep y decadencia | Mantenimiento por vela y decadencia si falta material; sin wipes mensuales. |

**Fuera de alcance por ahora:** vehículos, ciudad enorme, NPCs simulados al detalle, armas de fuego realistas, PvP con explosivos y servidores masivos. Se prioriza que cada sistema se lea en pantalla y quepa en el presupuesto low-poly.

Referencias: [Project Zomboid Build 42](https://projectzomboid.com/blog/features-overview-build-42-20/) · [PZwiki Survival Guide](https://pzwiki.net/wiki/Survival_Guide) · [DayZ Infected Wiki](https://dayz.fandom.com/wiki/Infected) · [DayZ Update 1.29 y plan 2026](https://dayz.com/article/game-update/DayZ-Update-129) · [Rust Base Building Guide](https://rustly.com/guides/rust-base-building-guide/). Las cifras de DayZ y Rust cambian con los parches: aquí se usan como inspiración de diseño, no como valores finales.

### Resumen de fases

| Fase | Objetivo | Solitario | Cooperativo | Prioridad | Estado |
| --- | --- | --- | --- | --- | --- |
| 0. Cimientos | Fuente única, audio, tutorial, objetivo, accesibilidad y QA base | Base compartida | Base compartida | P0 | Parcial |
| 1. Vertical slice | Una run completa, divertida y rejugable | Foco principal | Compatible | P1 | Parcial |
| 1.5. Opciones y rejugabilidad | Arsenal, trampas, eventos, modificadores y modo infinito | Foco principal | Compartido | P1 | Parcial |
| 2. Assets y contenido | Estilo, personajes, zombis, perro, entorno, UI y audio | Foco principal | Contenido compartido | P1 | Parcial |
| 3. Mundo y mapas | Biomas, más mapas, semillas, POIs y mejor terreno | Foco principal | Mismo mundo para todos | P1-P2 | Parcial |
| 4. Supervivencia profunda | Moodles, heridas, profesiones, crafteo, loot y clima | Foco principal | Estados compartidos | P1 | Parcial |
| 5. Construcción y fortalezas | Materiales, piezas, integridad, permisos, mantenimiento y asedios | Foco principal | Permisos compartidos | P1 | Parcial |
| 6. Personajes, jefes y destrucción | Nuevos supervivientes, especiales, jefes, mundo roto y animaciones | Foco principal | Contenido compartido | P1 | Parcial |
| 7. Historia, diálogos y mundo vivo | Historia de las dos etapas, NPCs, facciones y eventos | Foco principal | Historia compartida | P2 | Pendiente |
| 8. XL y rendimiento | Worker, streaming, pooling, batching y presupuestos | Base compartida | Snapshots optimizados | P1 | Parcial |
| 9. Cooperativo robusto | Reconexión, predicción, delta y validación | Paridad | Foco principal | P2 | Parcial |
| Etapa 2. Mundo marino (tras H0) | Transición costera, barcos de 3 niveles, ballenas-índice y archipiélago | Foco principal | Contenido compartido | P1 | Pendiente (diseño listo) |
| 10. Meta, retención y lanzamiento | Desbloqueos, logros, pulido, PWA y release | Ambos | Ambos | P2 | Pendiente |
| Post-lanzamiento | Nuevos biomas, eventos y herramientas | Ambos | Ambos | P3 | Futuro |

### Estado actual

Lo que ya existe y sirve como base:

- [x] Terreno procedural con cordilleras repartidas, esquinas aleatorias, colores geológicos y LOD por chunks.
- [x] Superviviente, hambre, niveles, árboles, madera, comida, munición y palos recogibles.
- [x] Horda adaptativa con flow field, colisiones y muros destructibles.
- [x] Cuatro tipos de zombi (caminante, corredor, bruto y soldado armado) con color y equipo propios.
- [x] Jefes de prueba **El Muro** y **La Ballena**: aparecen al entrar en el último mundo (uno de los dos por partida). El Muro aplasta el suelo, carga rompiendo muros y se enfurece al 50 %; la Ballena sobrevuela los muros, bombardea desde el aire con daño en área, destruye muros y casa, y también se enfurece al 50 %. Ambos anuncian su llegada en cooperativo.
- [x] IA de infectados con vista, ruido, memoria del objetivo, deambular y separación.
- [x] Oleadas dirigidas (marea, cacería, asedio, patrulla armada y La Horda) con anuncio, puntos de aparición y dificultad creciente.
- [x] Animaciones GLB de ataque, daño y muerte de zombi, sincronizadas en cooperativo.
- [x] Cuatro armas con recarga y munición propia: palos, pistola, escopeta de cono y rifle de precisión con perforación.
- [x] Granadas con daño en área y trampas de pinchos que dañan y ralentizan, con sincronización en cooperativo.
- [x] Cóctel molotov con fuego persistente que quema muros de madera, barricadas que frenan a los infectados y torreta automática que gasta munición y puede ser destruida.
- [x] Defensas con límite y recarga tipo tower defense: 2 torretas (20 s), 4 barricadas (12 s) y 6 trampas (7 s), ordenadas de más a menos efectiva en la barra rápida con contador de límite y cuenta atrás.
- [x] Mejora de 1 de 3 al cambiar de vela y modo infinito tras la victoria con récord local por dificultad y mapa.
- [x] Eventos aleatorios (suministro aéreo, manada errante, apagón y mercader ambulante) y modificadores de partida (horda doble, sin suministros y jefe temprano) con multiplicador de puntuación. La niebla deja de ser modificador: pasa a **clima siempre activo** con selector de iconos (niebla, lluvia y noche).
- [x] Perro compañero con seguimiento, ataque, alimentación, daño, muerte, HUD y órdenes (seguir, quedarse, atacar y buscar suministros).
- [x] Sigilo que reduce ruido y velocidad con indicador, y esquiva con invulnerabilidad breve y coste de hambre.
- [x] Hogueras construibles (15 🪵, máximo 3) con elección de sitio, animación de aparición, luz, partículas y cinemática de primera colocación.
- [x] Mercado del móvil con velas de 5 min y bonus directos; sin objetos cayendo del cielo.
- [x] Botón 📱 grande en la esquina inferior derecha, sin mercado ni reloj en el HUD, con badge, cambio de icono y pulso cuando hay avisos.
- [x] Menú principal con portada, carruseles confirmables y tema auto/claro/oscuro.
- [x] Cuenta con usuario/contraseña y guardado manual en la nube (Upstash Redis): perfil, lista de partidas con su misión siguiente, cargar y borrar; máximo 10 guardados, compresión gzip con checksum y copia de seguridad, y sin escrituras automáticas por acción.
- [x] Casa refugio, reparación y protección.
- [x] Base P2P para 4 jugadores con anfitrión autoritativo, hoy sin entrada en el menú principal (ver Fase 9).
- [x] Indicador de ping y estabilidad de conexión durante el cooperativo.
- [x] Chat de equipo, emotes con animación y avisos rápidos con burbujas sobre el personaje.
- [x] Lobby con estado listo, configuración de mapa/dificultad y avisos de sistema al conectar o salir.
- [x] Audio procedural con mezclador de volumen, música, efectos y silencio persistente; sin capa de viento ambiental.
- [x] Objetivo de run con cadena de mundos, victoria, derrota y resumen de estadísticas.
- [x] Resumen de resultados con tiempo, velas, oleadas, zombis, nivel, recursos, perro, dificultad, mapa, récord y victorias.
- [x] Tutorial contextual de primera partida (madera, muros y objetivo) con opción de reinicio.
- [x] Accesibilidad base: escala de interfaz, reducir movimiento, alto contraste y avisos legibles.
- [x] Preferencias y progreso separados en `muros-prefs` v2 y `muros-progress`, con migración de ajustes, audio, controles, idioma, mapa, tutorial y récords.
- [x] Tres tamaños de mapa: Pequeño, Grande y XL con chunks.
- [x] Overlay de rendimiento `?perf=1` y parámetros de desarrollo.
- [x] Documentación visual y esquemas técnicos.

Lo que falta para considerarlo un juego completo:

- [ ] Pipeline de assets reproducible y registro de licencias.
- [ ] Curva de dificultad validada con partidas reales.
- [x] Siete tipos de infectados, soldados armados, jefes grandes y jefe de evento.
- [ ] Más variedad de personajes, perro y entorno.
- [ ] Supervivencia profunda al estilo Project Zomboid: moodles, heridas, profesiones y crafteo.
- [x] Construcción con materiales, reparación, mejora y borrado de muros.
- [ ] Piezas de construcción, integridad estructural, tótem y mantenimiento.
- [x] Mundo destructible básico (muros, árboles, casa y cráteres), jefes y cámara de impacto.
- [ ] Puertas y props destructibles, y animaciones de construcción, alimentación y perro.
- [ ] Historia, diálogos, facciones y finales.
- [x] Puntos de interés con botín, sincronizados en cooperativo.
- [ ] Etapa 2 (mundo marino): transición costera, barcos de 3 niveles, archipiélago y ballenas-índice.
- [ ] Escáner de ballenas en el móvil y economía del mar integrada con la supervivencia.
- [ ] Rendimiento marino medido contra la línea base terrenal.
- [ ] Biomas y mapas seleccionables.
- [ ] Más opciones de juego: revivir en cooperativo, rol de espectador y desbloqueos meta (ver Fase 1.5).
- [ ] XL optimizado en generación, memoria, draw calls y red.
- [ ] Cooperativo con reconexión y mayor tolerancia a latencia.
- [ ] Meta-progresión, logros y motivos para volver a jugar.
- [ ] Accesibilidad, localización y soporte táctil/gamepad.
- [ ] Proceso de release y checklist de calidad.

### Fase 0 — Cimientos y consolidación

**Objetivo:** que el proyecto sea fácil de mantener, medir y ampliar antes de añadir más contenido.

- [x] Elegir una **fuente única de runtime**: decidido `muros-3d/index.html` autocontenido como fuente de verdad y `muros-3d/src/` como referencia de la refactorización. El build copia ese HTML a `dist/index.html`.
- [x] Crear un **pipeline de assets**: flujo Blender → glTF/GLB → optimización → `assets/` o embebido → registro de licencias documentado en el README; falta integrar nuevos assets externos.
- [x] Definir una **guía de estilo**: paleta, escala, presupuesto de polígonos, animaciones permitidas y nombres de archivos.
- [x] Añadir **audio**: música y efectos de muros, golpes, mordidas, hoguera, pasos y UI; mezclador con volumen general, música y efectos. El viento ambiental se retiró por cansino.
- [x] Añadir **onboarding**: tutorial contextual, primer objetivo, explicación de controles y primer cambio de vela.
- [x] Definir la **condición de victoria** y la estructura de una run (ver decisiones abiertas).
- [x] Añadir **ajustes y accesibilidad**: escala de UI, reducir movimiento, remapeo, subtítulos de eventos y alternativas de color.
- [x] Separar **preferencias** de **progreso**: todo se guarda en `muros-prefs` v2 y `muros-progress`, con migración automática de las claves antiguas.
- [x] Crear una **matriz de pruebas** para solitario, cooperativo, mapas y navegadores.
- [ ] Medir una **línea base de rendimiento** con `?perf=1` en escritorio y móvil (protocolo listo; falta ejecución manual en navegador).

**Definición de hecho:** una persona nueva puede abrir el juego, entender el objetivo, completar el tutorial, cambiar ajustes y cerrar la partida sin errores de consola ni bloqueos.

**Solitario:** el tutorial y los ajustes son la primera experiencia.
**Cooperativo:** el anfitrión comparte la configuración; los invitados reciben tutorial resumido y ajustes propios.

### Fase 1 — Vertical slice solitario

**Objetivo:** convertir el prototipo en una partida completa y repetible en solitario.

- [x] Estructurar la run en **actos** ligados a velas e hitos, con dificultad creciente (primera versión: cada vela es un acto y la dificultad escala con el tiempo).
- [x] Añadir un **objetivo final**: completar la cadena de mundos (primera versión: 3 velas; hoy: cinco mundos y el jefe del último).
- [x] Ampliar la **pantalla de resultados** con tiempo, velas, oleadas, kills, recursos, nivel, perro, dificultad, mapa, récord y victorias. Los desbloqueos quedan para la Fase 10.
- [x] Implementar **victoria y derrota** con reinicio rápido y resumen de progreso.
- [x] Añadir un **élite o jefe** de final de run con patrón propio (El Muro: golpe sísmico, carga destructora; La Ballena: asedio aéreo con bombas que rompen muros; ambos se enfurecen al 50 %).
- [ ] Equilibrar hambre, madera, palos, munición, curación y presión de la horda.
- [ ] Validar la **curva de dificultad** en Fácil, Medio y Difícil con varias partidas.
- [x] Integrar el **tutorial** dentro del primer acto, sin menús separados innecesarios.
- [x] Añadir **guardado de progreso meta** separado de la run (mejor tiempo y victorias por dificultad y mapa en `muros-progress`).
- [x] Añadir **estadísticas locales**: récord y victorias por cada combinación de dificultad y mapa, visibles en la tarjeta de resultados.

**Definición de hecho:** se puede jugar una run de principio a fin, ganar o perder con claridad, entender por qué y volver a intentarlo con una estrategia distinta.

**Solitario:** prioridad absoluta.
**Cooperativo:** la estructura de actos debe funcionar con 2–4 jugadores, pero el balance de co-op se ajusta en la Fase 9.

### Fase 1.5 — Opciones, arsenal y rejugabilidad

**Objetivo:** que cada partida ofrezca decisiones nuevas y ganas de repetir. Es la respuesta directa al “es aburrido”: más formas de jugar, no solo más enemigos.

- [x] Cuatro armas con cambio rápido (palos, pistola, escopeta y rifle) y munición propia para las de fuego.
- [x] Añadir **escopeta** (cono corto, brutal contra grupos) con munición y sonido propios.
- [x] Añadir **rifle** (precisión y perforación) con munición y sonido propios.
- [x] Añadir **granadas**: daño en área, ruido alto y riesgo de dañar muros propios, con sincronización en cooperativo.
- [x] Añadir **cócteles molotov**: fuego persistente y propagación a muros de madera.
- [x] Añadir **trampas de pinchos** colocables que dañan y ralentizan a los infectados, con sincronización en cooperativo.
- [x] Añadir **barricadas** colocables que frenen a los infectados.
- [x] Añadir **torreta automática** que gaste munición y pueda ser destruida.
- [x] Añadir **esquiva/rodar** con invulnerabilidad breve y coste de hambre.
- [x] Añadir **agacharse/sigilo** para reducir ruido y velocidad, con indicador de visibilidad.
- [x] Añadir **órdenes al perro**: seguir, quedarse, atacar objetivo y buscar suministros.
- [x] Añadir **mejora al cambiar de vela**: elegir 1 de 3 (vida, munición, madera, granadas, perro, daño o velocidad).
- [x] Añadir **eventos aleatorios**: caja de suministros aérea, mercader, apagón y manada errante.
- [x] Añadir **modificadores de partida** (horda doble, sin suministros y jefe temprano) con multiplicador de récord.
- [x] Añadir **clima siempre activo** (niebla por defecto, lluvia procedural y noche) con selector pequeño de iconos en el menú; no afecta al récord. La noche enciende una **linterna automática** que sigue el punto del cursor y el zombi apuntado —no la orientación de la cámara—, con haz visible en la niebla, y abre la niebla para explorar mejor.
- [x] Añadir **modo infinito** tras la victoria, con oleadas crecientes, mejoras por vela y récord local por dificultad y mapa.
- [ ] Añadir **revivir compañeros caídos** en cooperativo y rol de espectador.
- [ ] Añadir **desbloqueos meta** por victorias: armas, mutadores y skins del perro.

**Definición de hecho:** hay al menos tres formas distintas de afrontar una run (armas, trampas/sigilo o torreta), los modificadores cambian la partida y el jugador quiere repetir para probar otra combinación.

**Solitario:** todas las opciones deben ser útiles sin compañeros.
**Cooperativo:** roles complementarios, revivir y modificadores elegidos en el lobby.

### Fase 1.6 — Portales y mundos (en curso)

**Objetivo:** romper la repetición con un viaje real entre escenarios: cada vela abre una grieta y la run avanza a un mundo distinto, con otro ambiente, otra niebla y otros peligros.

- [x] Tres mundos de superficie: **Valle**, **Ceniza** y **Escarcha**, con color de cielo, niebla, luces y tinte de post-proceso propios.
- [x] Reglas por mundo: Ceniza acelera a los infectados; Escarcha los frena pero les da más vida.
- [x] Portal visual (anillo cian con núcleo) y transición a pantalla completa con remolino.
- [x] **Velas y mundos encadenados**: cada vela abre el siguiente mundo; la cadena actual es Valle → Ceniza → Escarcha → Cavernas → Abismo y se gana tras el último mundo.
- [x] El viaje conserva recursos, arsenal, casa, perro, jugadores y dificultad; el jefe final aparece en el último mundo.
- [x] Sincronización en cooperativo: el invitado ve el portal, recibe el nuevo mapa y el mundo autoritativo del anfitrión.
- [ ] Túneles físicos entre mapas con colisión y física de empuje al cruzar.
- [ ] Variantes de enemigos y recursos exclusivos por mundo.
- [ ] Transición cinemática breve (cámara hacia el portal) antes de cargar el mundo.

**Definición de hecho:** una run completa atraviesa los cinco mundos, cada uno se siente distinto y el jugador entiende que la vela es la llave del siguiente mundo.

### Fase 1.7 — Mar, barco y final alternativo (hecho)

**Objetivo:** dar una vía de escape narrativa y un final distinto que no dependa de llegar al último mundo.

- [x] **Costa real en el este del mapa**: el terreno desciende a una playa y el mar se extiende más allá del borde del mapa.
- [x] **Agua animada sin lag**: un único plano con shader propio (olas en vértices, normales, fresnel, brillos, espuma de orilla, niebla y tinte por mundo). Sin reflejos ni texturas externas: 1 draw call.
- [x] La arena se tiñe en la playa y el fondo mojado, con transición suave desde el terreno.
- [x] **Zombis, perro, muros, trampas y edificios no entran al agua**; los caminos y las oleadas la evitan.
- [x] **Embarcadero y barco**: se desbloquea al primer cambio de vela y cuesta 120 🪵.
- [x] **Final alternativo**: al zarpar, el equipo sube al barco, la cámara lo sigue mar adentro y la horda se queda en la orilla. Se registra la puntuación y la victoria como final "Escape por el mar".
- [x] Sincronización cooperativa del barco y de la cinemática de escape (anfitrión autoritativo).
- [x] El barco se balancea con las mismas olas que el shader (física de flotación visual).

**Definición de hecho:** el jugador entiende que el mar es una salida real, puede elegir escapar antes de cerrar la cadena de mundos y la partida termina con una pantalla de final propia.

> **Nota de narrativa (Etapa 2):** esta fase es la base técnica del mar. En la campaña final, el escape deja de ser un final y se convierte en la transición a la Etapa 2; la pantalla de victoria se conserva para la run arcade. Ver «Etapa 2 — Mundo marino».

### Fase 1.8 — Física (propuesta)

**Objetivo:** que el mundo reaccione con impulso y masa, no solo con animaciones.

- [ ] **Empuje real**: explosiones, cargas del Muro y golpes aplican impulso a zombis, jugadores y objetos; los que caen al agua profunda se hunden.
- [ ] **Balística compartida**: palos, granadas, molotov y bombas de la Ballena con rebote, fricción y daño por impacto (ya hay base de vuelo y dispersión).
- [ ] **Objetos arrastrables**: barricadas y cajas de los POI se pueden empujar y volcar; el barco empuja restos flotantes.
- [ ] **Túneles con momento**: entrar a un túnel conservando velocidad, cámara con inercia y salida con impulso.
- [ ] **Escombros**: los muros destruidos lanzan piezas con física simple que dañan un instante.
- [ ] **Buoyancy del jugador**: nadar/bracear con flotación, fatiga y rescate en la orilla (si se decide abrir el agua al juego).

### Fase 1.9 — Móvil pixel art y mercado (en curso)

**Objetivo:** retirar el cartel 3D de Bitcoin y convertir el mercado en un objeto de juego: un móvil 2D pixel art abierto como menú, con apps y un navegador propio.

- [x] **Móvil 2D pixel art** con carcasa, bisel, muesca, barra de estado, pantalla de inicio, iconos de píxeles y botón de cerrar.
- [x] **Navegador "mercado.btc"**: precio en vivo o demo, cambio de la vela, gráfico de línea, cuenta atrás y previsión de la bonificación.
- [x] **Apps secundarias**: mensajes con humor, cámara con visor pixel art y notas con los requisitos del portal y las bajas.
- [x] **Sin objetos cayendo del cielo**: se eliminan cruces, comida, bolas rojas y el cartel 3D. Cada vela de 5 min da una ventaja pequeña y directa: verde +20 🪵, +1 🍎 y +8 ❤️; rojo +1 💣 y +1 🔥.
- [x] El móvil se abre con `J` o con el botón grande 📱 de la esquina inferior derecha, pausa la simulación en solitario y respeta el movimiento reducido. El botón muestra badge y cambia de icono cuando hay novedades.
- [ ] **Bandeja de notificaciones dentro del móvil**: historial de avisos y tono propio; el badge exterior ya existe.
- [ ] **Teléfono en cooperativo**: mercado autoritativo del anfitrión, mensajes compartidos y llamadas entre jugadores.
- [ ] **Galería de fotos**: guardar capturas del visor, selfies con el perro y fondo de pantalla desbloqueable.
- [ ] **Más páginas del navegador**: noticias del mundo, tutorial interactivo, mapa de recursos y guía del refugio.
- [ ] **Cartera y compras**: moneda de partida, compra de suministros pequeños y límite para no romper el equilibrio.
- [ ] **Market profundo**: historial de velas, máximos/mínimos, alertas de precio y rachas; siempre con bonus pequeños.
- [ ] **Contenido por mundo**: fondos, apps y mensajes distintos en Valle, Ceniza y Escarcha.
- [ ] **Accesibilidad del móvil**: navegación completa por teclado, foco visible, lector de pantalla y alto contraste.
- [ ] **Rendimiento**: congelar el gráfico y los timers del móvil cuando está cerrado y limitar el redibujado al abrirlo.

**Definición de hecho:** el jugador puede jugar una run entera sin ver el antiguo cartel 3D, entiende el mercado desde el móvil y el teléfono se siente como un objeto del juego, no como un panel de depuración.

### Fase 1.10 — Subsuelo y Valle de arena (hecho)

**Objetivo:** ampliar la cadena de mundos con un sistema subterráneo de dos capas y convertir el mundo inicial en una costa de arena con montañas del estilo antiguo.

- [x] **Valle de arena**: el llano del mundo inicial usa la paleta de arena de la playa y las montañas altas conservan el suelo antiguo (pradera, roca y nieve).
- [x] **Cadena de cinco mundos**: Valle → Ceniza → Escarcha → Cavernas → Abismo, con el portal como llave de cada salto.
- [x] **Cavernas y Abismo**: roca oscura, niebla cerrada, luces cálida y violeta, y el mar convertido en un lago de lava con shader propio.
- [x] **Setas gigantes** como fuente de madera en el subsuelo, sin arbustos verdes, y **cristales luminosos** decorativos.
- [x] **Portal de descenso**: anillo ámbar y rótulo "Descendiendo" al entrar en Cavernas o Abismo.
- [x] **Sin barco en el subsuelo**: el embarcadero y el barco se ocultan y no se puede escapar por la lava.
- [x] **Dificultad escalada**: los zombis de Cavernas y Abismo tienen más vida y velocidad propia.
- [x] **Tema por mundo en los chunks**: el color del terreno se regenera con el destino al viajar, no se queda el del mundo anterior.
- [ ] **Túneles físicos** entre capas, con descenso por cueva y cámara con inercia.
- [ ] **Techo de cueva** o cámara que oculte el cielo, gotas de agua y ecos propios.
- [ ] **Más capas y biomas subterráneos** (cristal, hongos, ruinas enanas) con recursos y enemigos propios.
- [ ] **Minerales y crafteo subterráneo**: piedra, cristal y aleaciones con recetas nuevas.
- [ ] **Mapa del subsuelo** en el móvil y brújula para volver a la salida.

**Definición de hecho:** el jugador reconoce el Valle por su arena, entiende que Cavernas y Abismo son un descenso real y puede completar la cadena de cinco mundos sin que el tema visual se quede pegado al mundo anterior.

### Etapa 2 — Mundo marino (fase principal, planificada)

> Estado: **Pendiente**. Diseño cerrado en este documento; implementación bloqueada por el hito **H0** (cierre y pulido de la Etapa 1). No confundir con la «Fase 2 — Assets y contenido»: **Etapa** es narrativa; **hito** es desarrollo.

**Objetivo:** convertir el mar en la segunda mitad real de la campaña. Tras cerrar los mundos terrenales, el jugador llega a una costa, construye un barco, explora el archipiélago y entiende la economía de las ballenas desde el móvil. No es un final alternativo: es la fase que abre el juego.

**Regla de prioridad:** no se empieza el desarrollo extensivo del mar hasta que la Etapa 1 cumpla su definición de hecho. Antes solo se permiten prototipos técnicos aislados, pruebas de rendimiento y este diseño.

#### 2.1 Transición y playa

- [ ] El último portal de la cadena terrenal desemboca en una **llegada costera** con cinemática breve (cámara, sonido y rótulo «Etapa 2 · El mar»).
- [ ] La playa es el punto de entrada: embarcadero, primer cobertizo y tutorial de navegación.
- [ ] La run conserva recursos, mejoras, perro y jugadores; el mar se guarda como nuevo estado de campaña.
- [ ] En cooperativo, la transición la manda el anfitrión y los invitados ven la misma secuencia.
- [ ] La victoria arcade actual se mantiene como final de run; en campaña, el cierre terrenal desbloquea el mar.

#### 2.2 Construcción de barcos en 3 niveles

Sistema único de construcción naval que reutiliza la cuadrícula, la vista previa, la madera, la reparación y la autoridad del anfitrión. Cada nivel se construye por **componentes de madera visibles** (casco, cubierta, mástil, vela, timón, bodega y cabina); no es una tienda de modelos, es una mejora por etapas.

| Nivel | Barco | Coste inicial | Componentes de madera | Plazas | Vida | Velocidad | Carga | Acceso |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Bote de remos (económico) | 60 🪵 + 8 palos | 6 piezas: casco, 2 bancos, 2 remos y estiba | 1–2 | 120 | 4.0 | 2 | Costa y aguas someras; tutorial |
| 2 | Velero de casco (medio) | 150 🪵 + 20 palos + 2 telas | 12 piezas: casco, cubierta, mástil, vela, timón y bodega | 4 | 260 | 6.0 | 6 | Islas cercanas y medias |
| 3 | Goleta de lujo | 320 🪵 + 45 palos + 5 telas + 3 cristales | 20 piezas: casco reforzado, doble cubierta, 2 mástiles, velas, timón, cabina, farol y soporte de escáner | 4 | 450 | 7.5 | 10 | Mar abierto y migración de ballenas |

Reglas:

- **Mismo lenguaje visual:** prismas y cajas low-poly con la paleta del juego, ≤3.000 triángulos por barco y un solo material/atlas. Sin texturas fotorrealistas.
- **Compatibilidad:** misma moneda, previsualización válida/no válida, reparación con madera y sincronización de red que los muros.
- **Progresión:** el nivel 2 pide el embarcadero reparado; el nivel 3 pide el escáner y al menos 3 avistamientos verificados. No se compra con dinero real ni se salta con atajos.
- **Daño y hundimiento:** el barco tiene vida, se repara en el embarcadero y, si se hunde, vuelve al último puerto perdiendo parte de la carga (nunca la run).
- **Valores iniciales:** costes, velocidad y vida son punto de partida para el balance de H2, no cifras finales.

#### 2.3 Evaluación de assets de barcos low poly

Búsqueda y evaluación de kits públicos (revisión: 2026-12). Criterios: licencia comercial, presupuesto de triángulos, un solo material/atlas, estilo low-poly y facilidad para integrarlo en el runtime autocontenido.

| Fuente | Licencia | Qué aporta | Encaje | Decisión |
| --- | --- | --- | --- | --- |
| [Kenney Pirate Kit 2.1](https://kenney.nl/assets/pirate-kit) | CC0 1.0 | 70 piezas: barcos con vela, botes, islas, fuertes y props; un material | Muy alto: silueta y proporciones ideales para los 3 niveles | **Referencia visual y fuente externa recomendada**; los barcos jugables se construyen proceduralmente con el sistema actual |
| [Quaternius LowPoly Ship Pack](https://opengameart.org/content/lowpoly-ship-pack) | CC0 | Barcos low-poly variados (veleros, pirata, crucero) | Medio: estilos y escalas dispares; requiere recorte | Alternativa si se necesita una malla externa |
| [Poly Pizza · barcos](https://poly.pizza/search/boat) | CC0/mixta por modelo | Modelos sueltos de Kenney, Quaternius y Google Poly | Bajo para runtime: licencia y calidad variable por pieza | Solo para props verificados uno a uno |

**Selección:** los tres barcos se construyen con el sistema procedural existente (cajas, prismas y la paleta actual) para garantizar compatibilidad, licencia propia y cero peso extra. Kenney Pirate Kit queda como referencia de siluetas y como fuente CC0 si más adelante se decide usar mallas; Quaternius y Poly Pizza no entran al runtime sin revisión individual.

#### 2.4 Ballenas como Bitcoin

La economía del mar es satírica y coherente con el título: las ballenas no se cazan, se **escuchan**. Cada avistamiento confirmado es un «bloque» que mueve el índice del móvil.

- **Herramienta:** nueva app del móvil **«ballena.btc»** con escáner de proximidad (ping de sonar), cámara de avistamiento y cartera de datos. Sustituye al mercado BTC en la Etapa 2 sin borrar el mercado terrenal.
- **Bucle:** navegar → detectar una manada → escanear sin embestir → sube el índice → al cierre de vela (5 min) el mercado da una ventaja pequeña (madera, comida, reparación o datos) → desbloquear aguas y barcos mejores.
- **Reglas:** máximo 2 escaneos por vela, rendimiento decreciente y bonus ≤20 % de los ingresos de una vela. Si se acosa a la manada, se sumerge: el índice cae y la vela cierra en rojo.
- **Progresión:** la goleta de lujo exige datos de ballena; la economía no sustituye la supervivencia (comida, madera y reparaciones siguen saliendo de islas y costa).
- **Cooperativo:** el anfitrión es autoritativo; los escaneos se comparten y el índice se sincroniza.
- **Anti-abuso:** sin compras reales, sin duplicar datos al reconectar y con índice acotado por vela.

#### 2.5 Archipiélago y contenido marino

- [ ] 3 tipos de isla (arena, roca y ruina) con recursos, POIs y peligros costeros.
- [ ] Eventos: banco de niebla, tormenta, marea de restos y migración de ballenas.
- [ ] Amenazas: tiburones y ballenas alteradas, zombis que llegan en balsas y tormentas que dañan el barco.
- [ ] Puertos seguros con embarcadero y reparación; mapa del archipiélago en el móvil.
- [ ] El mar abierto se genera por sectores y se puede volver al puerto sin perder la run.

#### 2.6 Rendimiento del entorno marino

El mar debe rendir **igual o mejor** que los mundos terrenales. Presupuesto inicial:

| Sistema | Técnica | Límite |
| --- | --- | --- |
| Agua | Shader propio actual (`seaMat`), olas en vértices, niebla y espuma en el mismo material | 1–2 draw calls |
| Islas | Mallas low-poly por sector con LOD y niebla; sin texturas externas | ≤25 draw calls visibles |
| Ballenas | `InstancedMesh` + animación por vértices; sin esqueletos ni luces | ≤2 draw calls y ≤3 manadas |
| Barco | Malla procedural reutilizada; partículas en pool | ≤10 draw calls |
| Cámara y lógica | Paso fijo, actualización por distancia y pausa fuera de pantalla | Sin picos > 80 ms |
| Móvil | Calidad media, pixel ratio limitado y gráfico congelado al cerrar | 30 fps estables |

Validación: misma semilla y tamaño de mapa, ruta de 5 minutos con `?perf=1` y comparación contra la línea base terrenal. Se acepta si el mar mantiene el FPS medio y el p95 de frame time no empeora.

#### Hitos de desarrollo de la Etapa 2

| Hito | Alcance | Pruebas de funcionalidad | Equilibrio | Rendimiento | DoD |
| --- | --- | --- | --- | --- | --- |
| H0 · Cierre terrenal | Etapa 1 pulida | Run completa de 5 mundos, guardado y coop | 3 dificultades, win rate objetivo 35–55 % | Baseline con `?perf=1` | Sin bloqueos ni errores; el mar solo se desbloquea al cerrar |
| H1 · Transición y playa | Llegada costera y tutorial | Portal → costa, recursos y coop | Sin pico de dificultad | Carga ≤3 s extra | El jugador entiende que empieza la Etapa 2 |
| H2 · Barcos 3 niveles | Construcción, daño y reparación | Cada nivel se construye, repara y sincroniza | Retorno de coste en 2–4 velas; cada nivel +40 % de alcance | ≤3.000 triángulos por barco | Los 3 niveles son útiles y compatibles |
| H3 · Ballenas y escáner | App, índice y bonus | Escanear → índice → cierre de vela | Bonus ≤20 %; sin bucle infinito | Escáner sin coste de frame | El bucle se explica en una vela |
| H4 · Archipiélago | Islas, eventos y amenazas | Viaje, puerto, hundimiento y vuelta | Recursos suficientes sin farmeo | Sectores estables | El mar tiene variedad y riesgo |
| H5 · Cierre marino | Pulido y release | Matriz de pruebas y coop 4 | Curva final validada | Mar ≥ terreno | Criterios de éxito cumplidos |

#### Criterios de éxito de la Etapa 2

| Criterio | Métrica verificable |
| --- | --- |
| Progresión intuitiva | ≥80 % de testers llega al mar sin ayuda; el objetivo de la Etapa 2 se ve en el HUD tras la transición; no hay callejones sin salida |
| Barcos low poly y compatibles | ≤3.000 triángulos, un material, misma moneda, vista previa, reparación y red que los muros; licencia registrada |
| Economía de ballenas integrada | El escáner se usa cada 2–3 velas, los bonus no superan el 20 % de ingresos y la goleta exige datos; ningún bug permite duplicar |
| Rendimiento marino | FPS medio ≥ terreno, p95 de frame ≤16,6 ms en escritorio y ≤33 ms en móvil, ≤120 draw calls y ≤250 MB de memoria |

**Definición de hecho:** un jugador cierra la Etapa 1, llega a la costa, construye los tres barcos, entiende el índice de ballenas desde el móvil y navega el archipiélago sin que el rendimiento caiga respecto a tierra.

### Fase 2 — Assets y contenido

**Objetivo:** dar variedad visual y sonora sin romper el estilo ni el rendimiento.

| Categoría | Assets necesarios | Prioridad |
| --- | --- | --- |
| Personajes | Variantes del chico, colores y animaciones de idle, carrera, daño y muerte | P1 |
| Zombis | Siete tipos con color, tamaño y gear propios (base jugable); pendientes variantes por bioma | P1 |
| Perro | Dos o tres razas o skins, animaciones de ataque, alerta y muerte | P1 |
| Entorno | Árboles, rocas, hogueras, ruinas, campamentos y huesos de ballena | P1 |
| Biomas | Pradera, bosque, roca/nieve y costa | P2 |
| UI | Set de iconos, paneles, tipografía y estados de habilidad | P1 |
| Audio | Música, ambiente, golpes, mordidas, pasos, fuego y UI | P0-P1 |
| Optimización | Mallas LOD, atlas de texturas, compresión Draco/meshopt | P1 |
| Legal | Registro de autoría, licencia y fuente de cada asset | P0 |

Tareas:

- [x] Crear la guía visual y el registro de licencias.
- [ ] Modelar y animar las variantes de personajes y zombis (los cuatro tipos de zombi ya tienen gear y clips base).
- [ ] Añadir al menos dos variantes de perro y sus animaciones.
- [ ] Crear un set de props de entorno reutilizables.
- [ ] Añadir un hito visual: **esqueleto de ballena** como punto de interés.
- [ ] Crear iconos y estados visuales que falten en el HUD.
- [x] Incorporar música y efectos con mezclador y opción de silencio (audio procedural; falta ampliar con más sonidos de criaturas).
- [ ] Optimizar cada asset con LOD y compresión antes de integrarlo.
- [ ] Añadir pantallas de carga o fundidos para assets externos.

**Definición de hecho:** todos los assets cargan, respetan la guía de estilo, están licenciados y no superan el presupuesto de rendimiento.

### Fase 3 — Mundo, biomas y más mapas

**Objetivo:** que cada partida se sienta distinta y que el mundo tenga lugares memorables.

- [ ] Añadir **biomas** por humedad, altura y pendiente: pradera, bosque, roca/nieve y costa.
- [ ] Mezclar biomas con transiciones suaves y props coherentes.
- [ ] Añadir **mapas seleccionables** con semilla visible y botón de copiar semilla.
- [ ] Crear presets de mapa: Valle, Bosque denso, Costa y Altiplano.
- [x] Añadir **puntos de interés** (primera versión): tienda, clínica, comisaría y depósito con caja de botín sincronizada; faltan ruinas, campamento, torre de vigilancia y esqueleto de ballena.
- [ ] Añadir un **mapa de vista previa** generado a partir de la semilla.
- [ ] Mejorar el terreno: erosión, estratos, bandas de roca, acantilados y pendientes más creíbles.
- [ ] Resolver **costuras de LOD** con faldones o unión de bordes.
- [ ] Hacer que la colocación de muros y árboles tenga en cuenta la pendiente; las hogueras ya validan zona llana.
- [ ] Revisar la navegación en pendientes y la seguridad de los puntos de aparición.
- [ ] Añadir variantes de clima o iluminación por bioma.

**Definición de hecho:** varias semillas por bioma son jugables, los POIs se alcanzan, no hay apariciones bloqueadas y el mapa de vista previa coincide con el mundo.

**Solitario:** los biomas condicionan la estrategia de recursos.
**Cooperativo:** todos reciben la misma semilla y el mismo mapa.

### Fase 4 — Supervivencia profunda, objetos y profesiones

**Objetivo:** convertir el prototipo en un sandbox de supervivencia legible: necesidades, heridas, objetos y crafteo con decisiones, inspirado en Project Zomboid pero con runs de varias velas y una cadena de mundos.

- [ ] Añadir **moodles**: hambre, sed, fatiga, dolor, pánico, temperatura, sangrado y suciedad, con tooltip y penalizaciones claras.
- [ ] Implementar **salud e infección**: cortes, mordiscos y sangrado; vendas, desinfectante y riesgo de infección con aviso; estados propios del perro.
- [ ] Añadir **profesiones y rasgos**: Carpintero, Veterinario, Exmilitar, Cocinero, Manitas y Superviviente, con ventaja, desventaja y equipo inicial.
- [ ] Crear **habilidades por uso**: carpintería, puntería, cuerpo a cuerpo, cocina, forrajeo y cuidado del perro; subir de nivel desbloquea recetas y mejoras.
- [ ] Añadir **objetos y durabilidad**: armas con condición, kits de reparación, cantimplora, botiquín y comida que caduca.
- [ ] Implementar **crafteo por estaciones**: hoguera, banco de carpintería y mesa de trabajo; recetas con ingredientes, tiempo y ruido.
- [x] Repartir **loot y POIs** (primera versión): 2–3 puestos por partida con tienda, clínica, comisaría y depósito; cada uno tiene una caja de botín con comida, curación, munición o madera, sincronizada en cooperativo.
- [ ] Añadir **clima y mundo en declive**: lluvia, frío, apagón de luz y agua; generador ruidoso, recolector de lluvia y velas.
- [x] Conectar **ruido de acciones**: disparos (18 m), palos (10 m), tala (8 m), construcción (7 m), ladridos (9 m) y grito del chillón (18 m).
- [ ] Añadir **sigilo**: agacharse reduce el ruido y la velocidad, con pasos de radio propio e indicador de visibilidad.
- [ ] Equilibrar necesidades, precios y ritmo para runs de varias velas y cinco mundos.

**Definición de hecho:** se puede sobrevivir con varias estrategias (cazar, craftear, atrincherarse o comerciar), cada necesidad tiene feedback claro y ninguna carencia bloquea la run sin alternativa.

**Solitario:** foco absoluto; los sistemas deben ser legibles sin tutoriales largos.
**Cooperativo:** estados individuales por jugador y recursos compartidos con validación del anfitrión.

### Fase 5 — Construcción y fortalezas (Rust)

**Objetivo:** hacer de los muros el sistema central de progresión y defensa, con materiales, piezas, integridad y mantenimiento.

- [ ] Añadir **piezas de construcción**: cimiento, muro, puerta, ventana, suelo, escalera y techo, con snapping, rotación y vista previa.
- [x] Implementar **materiales**: madera → piedra → metal con vida (40/110/240), coste (1/2/4 🪵), color propio, reembolso al borrar y sincronización de material en cooperativo.
- [x] Añadir **reparación, mejora y borrado**: el mismo material repara 40 de aguante por 1 🪵, un material superior mejora el muro pagando la diferencia y el modo 🧹 lo borra devolviendo su coste; todo sincronizado en cooperativo.
- [ ] Añadir **integridad estructural**: las piezas necesitan soporte y un colapso parcial si cae la base.
- [ ] Crear el **Tótem de refugio**: reclama un área, da permisos a compañeros y cobra mantenimiento por vela en madera o piedra; sin pago, decadencia.
- [ ] Añadir **puertas y cerraduras**: abrir/cerrar, dueño, permisos de co-op y zombis que las golpean.
- [ ] Añadir **trampas y defensas**: pinchos, barricadas, refuerzos y sacos de arena, con colocación previsualizada.
- [ ] Implementar **asedios**: la horda elige la pieza más débil, abre brechas y rodea la base; eventos de asedio al cambiar de vela.
- [ ] Mejorar la **UX de construcción**: plano, multi-pieza, deshacer, contador de materiales y modo táctil.
- [ ] Persistir la base entre velas o partidas si se decide en la fase.

**Definición de hecho:** una base de 50+ piezas resiste varias oleadas, el mantenimiento importa y el co-op puede construir con permisos sin duplicar materiales.

**Solitario:** la base compite por recursos con el consumo diario.
**Cooperativo:** permisos por tótem y construcción simultánea sin conflictos.

### Fase 6 — Personajes, jefes, destrucción y animaciones

**Objetivo:** subir la variedad y el espectáculo sin salir del low-poly ni romper el rendimiento.

- [ ] Añadir **nuevos supervivientes** (4–6) con modelo o skin propia, habilidad pasiva y línea de presentación.
- [x] Base de **zombis especiales**: caminante, corredor, bruto y soldado armado con color, equipo y reglas de aparición propios.
- [x] Añadir **escupidor, chillón y blindado**: escupido ácido telegrafiado con daño en área, grito que alerta a la horda en 18 m y armadura que resiste palos y perro pero cae ante las balas.
- [x] **Director de oleadas** con cinco composiciones (marea, cacería, asedio, patrulla armada y La Horda) y anuncio en pantalla. La Horda se despliega en tres fases con pausa entre oleadas.
- [x] Dos **jefes grandes** alternativos en el último mundo: **El Muro**, bruto que rompe bases con golpe sísmico en área, carga destructora y enfurecimiento al 50 %; y **La Ballena**, asedio aéreo que sobrevuela muros, lanza bombas de área que destruyen muros y casa, y se enfurece al 50 %.
- [x] **Jefe de evento La Horda** en tres fases: avanzadilla, asedio y estampida final, con avisos propios, oleadas en pausa durante el evento y reanudación del ritmo al terminar.
- [x] **Mundo destructible básico**: muros por material, árboles, casa derrumbable, cráteres y escombros.
- [ ] Añadir **puertas, props y colapsos**: puertas golpeables, cajas y barriles, y colapso parcial de estructuras.
- [x] Mejorar las **animaciones de zombi**: clips GLB de caminar, correr, reposo, ataque, daño y muerte.
- [ ] Extender las animaciones a construcción, alimentación, supervivientes y perro, con transiciones cortas.
- [x] Pulir **impacto y cámara**: sangre low-poly, polvo, escombros y sacudidas de cámara opcionales en golpes sísmicos, bombas de La Ballena, derrumbe de la casa y bola roja; «reducir movimiento» las desactiva.
- [ ] Añadir **sonido de criaturas y jefes**: rugidos, pasos pesados y música por fase.
- [ ] Medir el presupuesto de cada enemigo y jefe en los tres mapas.

**Definición de hecho:** cada enemigo nuevo se lee, se puede contrarrestar y no rompe el presupuesto; los jefes tienen fases claras y las animaciones no se ven bugeadas.

**Solitario:** los jefes deben ser justos sin compañeros.
**Cooperativo:** los jefes escalan con el número de jugadores y el perro sigue siendo útil.

### Fase 7 — Historia, diálogos, facciones y mundo vivo

**Objetivo:** dar un motivo narrativo a las velas y a la cadena de mundos, y un mundo que reaccione a las decisiones.

- [ ] Escribir la **premisa**: el chico, el perro, las ballenas y el evento de cuarentena; introducción y cierre.
- [ ] Escribir la **campaña en dos etapas** (terrenal y marina) con objetivos y giros; la estructura está cerrada en «Narrativa lineal: dos etapas» y la Etapa 2 es la fase principal, no un final.
- [ ] Añadir **diálogos y NPCs**: supervivientes en POIs, trueques, misiones simples y barks; texto en español e inglés.
- [ ] Añadir **facciones y reputación**: colonos, militares y saqueadores con consecuencias en el mapa y los precios.
- [ ] Añadir **eventos de mundo**: helicóptero, tormenta, apagón, caravana y asedio, anunciados por radio.
- [ ] Repartir **lore coleccionable**: cintas, diarios, notas y huesos de ballena.
- [ ] Hacer **rejugable la narrativa**: decisiones que cambian aliados, base o final.

**Definición de hecho:** una run cuenta una historia comprensible, la transición a la Etapa 2 se entiende y el jugador puede explicar qué pasó y por qué.

**Solitario:** la historia principal y los NPCs deben funcionar sin compañeros.
**Cooperativo:** decisiones compartidas por votación o por el anfitrión.

### Fase 8 — XL y rendimiento

**Objetivo:** sostener mapas XL y cooperativo sin tirones, con presupuestos medibles.

#### Problemas actuales de XL

| Área | Situación actual | Objetivo |
| --- | --- | --- |
| Generación del campo de altura | Se ejecuta en el hilo principal | Mover a Web Worker con buffers transferibles |
| Creación de chunks | Hasta 6 por frame | Presupuesto por tiempo, no solo por cantidad |
| Reconstrucción de LOD | Hasta 2 por frame | Pooling y reutilización de buffers |
| Draw calls | Un chunk por malla | Fusionar chunks lejanos y reducir materiales |
| Props | Árboles y rocas individuales | Instancing y culling por distancia |
| Memoria | Chunks y geometrías se crean y destruyen | Pool y límite de memoria por zona |
| Red XL | Snapshots completos a 15 Hz | Delta, cuantización y área de interés |
| Postproceso | Desenfoque radial a pantalla completa | Calidad adaptativa en equipos lentos |

Tareas:

- [ ] Perfilar XL con `?perf=1`, DevTools y un inspector WebGL.
- [ ] Mover la generación del campo de altura a un Worker.
- [ ] Construir geometría de chunks en Worker o por tiempo presupuestado.
- [ ] Implementar pooling de geometrías y materiales.
- [ ] Fusionar chunks lejanos en mallas mayores.
- [ ] Aplicar `InstancedMesh` a árboles, rocas y arbustos.
- [ ] Añadir faldones o stitching para eliminar costuras de LOD.
- [ ] Añadir culling por distancia y área de interés.
- [ ] Añadir resolución dinámica o presets de calidad.
- [ ] Reducir el coste del postproceso en calidad baja.
- [ ] Medir memoria gráfica y liberar chunks no visibles.
- [ ] Optimizar snapshots de red para XL y 4 jugadores.
- [ ] Ejecutar la matriz de pruebas de rendimiento con 3 equipos de escritorio, 2 portátiles y 2 móviles.

**Presupuestos objetivo:**

| Métrica | Objetivo |
| --- | --- |
| Frame rate | 60 fps en escritorio; 30 fps en móvil |
| Tiempo de frame | 16.6 ms / 33 ms |
| Triángulos de terreno | ≤ 120k |
| Draw calls en XL | ≤ 150 |
| Chunks nuevos | ≤ 6 por frame, ajustados por tiempo |
| Reconstrucción LOD | ≤ 2 por frame |
| Generación XL | Sin bloquear el hilo principal más de un frame |
| Memoria gráfica | ≤ 250 MB |
| Snapshot de red | 15 Hz con delta y cuantización |

**Definición de hecho:** una partida XL de 4 jugadores se mantiene dentro del presupuesto, sin tirones visibles ni fugas de memoria, en la matriz de pruebas.

### Fase 9 — Cooperativo robusto

**Objetivo:** que el cooperativo sea tan fiable como el modo solitario.

- [ ] Añadir reconexión al anfitrión tras una caída breve.
- [ ] Diseñar migración de host o, como mínimo, recuperación de partida.
- [ ] Añadir predicción e interpolación para el jugador local.
- [ ] Implementar snapshots delta y cuantización de posiciones.
- [ ] Añadir área de interés para no enviar todo el mapa XL.
- [ ] Validar todas las órdenes de invitados en el anfitrión.
- [x] Límites de frecuencia y validación básica en chat y emotes; falta extenderlos al resto de órdenes.
- [x] Sincronizar pausa, victoria y derrota; el invitado recibe un tutorial resumido al conectar.
- [ ] Definir propiedad y comportamiento del perro con varios jugadores.
- [x] Añadir ping, chat de texto, emotes y avisos rápidos de equipo.
- [x] Lobby con estado listo, cambio de mapa y dificultad desde la sala.
- [ ] Probar 2 y 4 jugadores con latencia, pérdida de paquetes y cierre de host.
- [ ] Decidir si se necesita relay o servidor dedicado opcional.

**Definición de hecho:** una partida cooperativa sobrevive a una desconexión breve, no duplica recursos, no acepta órdenes inválidas y mantiene una experiencia fluida con latencia moderada.

**Solitario:** el código de red no debe afectar al modo local.
**Cooperativo:** misma simulación, mismas reglas y misma dificultad base.

### Fase 10 — Meta, retención, pulido y lanzamiento

**Objetivo:** dar motivos para volver, pulir la experiencia y publicar.

- [ ] Árbol de desbloqueos: armas, mejoras, variantes de perro y mapas.
- [ ] Logros locales y recompensas cosméticas.
- [ ] Reto diario o semanal con semilla fija.
- [ ] Semillas compartibles por URL.
- [x] Mejor tiempo y victorias por dificultad y mapa.
- [ ] Estadísticas por modo (solo/cooperativo), por jugador y por arma.
- [ ] Progresión compartida en cooperativo.
- [ ] Guardado local exportable e importable en JSON.
- [ ] Replays o resumen de la última partida y opción de foto.
- [ ] Localización completa español/inglés y estructura para más idiomas.
- [ ] Soporte de gamepad y controles táctiles con zonas de 48 px.
- [ ] Repaso de accesibilidad: movimiento, contraste, escala y subtítulos.
- [ ] PWA y modo offline cuando sea posible.
- [ ] Pruebas de regresión en los tres mapas y ambos modos.
- [ ] Rendimiento final en escritorio y móvil.
- [ ] Página de presentación, capturas reales y tráiler.
- [ ] Política de privacidad y términos si hay datos externos.
- [ ] Checklist de release firmado.

**Definición de hecho:** el jugador entiende qué desbloquea, conserva su progreso, la build es reproducible, no hay errores críticos y el material de presentación está listo.

### Post-lanzamiento

**Objetivo:** mantener el juego vivo sin romper la base.

- [ ] Nuevos biomas y mapas.
- [ ] Eventos estacionales con semillas especiales.
- [ ] Nuevas facciones, jefes y variantes de perro o zombi.
- [ ] Herramientas de modding o mapas personalizados, si el alcance lo permite.
- [ ] Correcciones de balance basadas en datos y feedback.
- [ ] Nuevos retos cooperativos y contenido narrativo adicional.

### Backlog priorizado

1. **P0 — Medir la línea base de rendimiento en navegador** (preferencias y progreso ya separados).
2. **P1 — Etapa 1 completa (H0):** balance y curva de dificultad; es el gate del mar.
3. **P1 — Fase 1.5:** escopeta/rifle, granadas, trampas, eventos, modificadores, modo infinito y revivir en co-op.
4. **P1 — Fases 2–3:** assets base, esqueleto de ballena, biomas, semillas y más POIs.
5. **P1 — Fase 5:** piezas, integridad, tótem, puertas, trampas y mantenimiento.
6. **P1 — Fase 4:** moodles, heridas, profesiones y crafteo por estaciones.
7. **P1 — Fase 4:** clima, apagones, sigilo y equilibrio de necesidades.
8. **P1 — Fase 6 restante:** puertas/props destructibles, animaciones de construcción/perro, sonidos de criaturas y presupuestos.
9. **P2 — Fase 7:** campaña de dos etapas, diálogos, facciones y transición al mar.
10. **P2 — Fases 8–9:** XL en Worker, pooling, reconexión y snapshots delta.
11. **P2 — Fase 10:** meta, logros, accesibilidad final y lanzamiento.

### Presupuestos y métricas

| Métrica | Cómo se mide | Objetivo |
| --- | --- | --- |
| FPS y frame time | `?perf=1` + DevTools | 60 escritorio / 30 móvil |
| Triángulos de terreno | Overlay y benchmark | ≤ 120k |
| Draw calls | Overlay | ≤ 150 en XL |
| Generación de terreno | Benchmark Node y perfil | Sin bloquear el frame |
| Memoria | DevTools Memory | ≤ 250 MB gráficos |
| Red | Tamaño de snapshots | Delta y cuantización |
| Jugabilidad | Playtest guiado | Terminar una run sin bloqueos |

### Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Runtime monolítico difícil de mantener | Alto | Elegir fuente única y migrar por módulos |
| XL consume CPU/GPU | Alto | Worker, pooling, batching y presupuestos |
| Cooperativo depende del host | Alto | Reconexión, migración o relay |
| Assets sin licencia | Alto | Registro y revisión antes de integrar |
| Supervivencia tipo PZ multiplica el alcance | Alto | Moodles mínimos, sin vehículos ni NPCs complejos |
| Construcción con integridad y permisos | Alto | Prototipo aislado con piezas simples; medir antes de ampliar |
| Narrativa y diálogos disparan el contenido | Alto | Dos etapas cortas, texto es/en y reutilizar POIs |
| Jefes y animaciones cuestan rendimiento | Medio | Presupuesto por enemigo, clips cortos y LOD |
| Alcance demasiado grande | Alto | Fases, DoD y una sola fase activa |
| Balance frustrante | Medio | Playtests, telemetría local y ajustes por dificultad |
| Costuras visuales de LOD | Medio | Faldones, stitching y pruebas de cámara |

### Decisiones abiertas

| Decisión | Opciones | Cuándo cerrarla |
| --- | --- | --- |
| Fuente de runtime | `muros-3d/index.html` o migración a Vite/TypeScript | **Cerrada en Fase 0:** `muros-3d/index.html` es la fuente única; `muros-3d/src/` queda como referencia modular |
| Condición de victoria | Completar la cadena de mundos, reparar baliza, escapar o defensa final | **Cerrada:** cinco mundos y cerrar el último en la run arcade; en campaña, el cierre terrenal desbloquea la Etapa 2 marina |
| Mundo marino | Final alternativo o fase principal | **Cerrada:** fase principal de la campaña; el escape actual pasa a ser la transición |
| Dirección de arte | Low-poly/voxel actual o GLB más detallado | **Cerrada:** low-poly estilizado con GLB simples y voxel; sin assets fotorrealistas |
| Profundidad de supervivencia | Moodles mínimos o simulador tipo Project Zomboid | Fase 4 |
| Construcción | Piezas simples o estructura voxel completa | Fase 5 |
| Infección | Arcade con aviso o muerte a los dos días | Fase 4 |
| Narrativa | Campaña lineal por etapas o eventos sistémicos | **Cerrada por diseño:** dos etapas lineales (terrenal → marino); la Etapa 2 es fase principal, no final. Implementación por hitos |
| Escala de cooperativo | P2P 4 jugadores o relay/servidor dedicado | Fase 9 |
| Soporte móvil | Completo, limitado o solo escritorio | Fase 10 |
| Persistencia | Solo local o cuenta/cloud opcional | Fase 10 |

### Próximos cinco pasos

- [ ] Medir la línea base de rendimiento en navegador; preferencias y progreso ya separados.
- [ ] **Cerrar la Etapa 1 (H0):** balance, curva de dificultad y rendimiento; es el gate que desbloquea el desarrollo marino.
- [ ] Fase 1.5 (lotes 1-4 hechos: escopeta, rifle, granadas, molotov, trampas, barricadas, torreta, sigilo, esquiva, órdenes al perro, mejoras por vela, modo infinito, eventos y modificadores): revivir en cooperativo con espectador y desbloqueos meta. **Fase 1.6:** portal y cinco mundos hechos; quedan túneles físicos y variantes por mundo. **Fase 1.7:** mar, barco y final alternativo hechos. **Fase 1.9:** móvil pixel art, navegador de mercado y bonificaciones por vela hechos; quedan notificaciones, coop, galería y más apps. **Fase 1.10:** Valle de arena y dos mundos subterráneos hechos; quedan túneles, techo de cueva, minerales y más capas. Siguiente: Fase 1.8 (física de empuje, escombros y balística compartida) y ampliar el móvil y el subsuelo. **Etapa 2:** diseño y hitos H0–H5 definidos; no se implementa hasta cerrar la Etapa 1.
- [ ] Fase 5 restante: piezas, integridad, tótem, puertas y mantenimiento (materiales y reparación ya hechos).
- [ ] Fase 4: moodles, heridas, crafteo por estaciones, clima y sigilo.

### Cómo mantener este roadmap

- Actualizar el estado al terminar cada tarea, no al empezar.
- Mantener una sola fase **En curso**.
- Cada tarea nueva debe tener criterio de aceptación y presupuesto técnico.
- Si una idea no pertenece a la fase activa, moverla al backlog, no al código.
- Revisar este documento al cerrar cada fase y ajustar prioridades con lo aprendido.

## Créditos

- **Three.js**: motor de render 3D.
- **PeerJS**: transporte WebRTC para el cooperativo.
- **Binance**: datos públicos de velas BTCUSDT.
- **Modelos GLB**: personajes embebidos en el runtime.
- **Kits evaluados**: Kenney Pirate Kit y Quaternius LowPoly Ship Pack (CC0), solo referencia visual; no integrados en el runtime.
- **Arte y esquemas del README**: SVG y Mermaid creados para el proyecto.

Proyecto privado (`"private": true`). No se distribuye como paquete de npm.
