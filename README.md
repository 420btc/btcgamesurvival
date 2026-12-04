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
    <img alt="Mapas" src="https://img.shields.io/badge/mapas-3-2f81f7">
    <img alt="Cooperativo" src="https://img.shields.io/badge/co--op-4%20jugadores-f2a134">
  </p>
</div>

---

## Qué es Muros y Ballenas

**Muros y Ballenas** es un juego de supervivencia isométrico en 3D hecho para navegador. El jugador protege a un chico de una horda de zombis levantando muros con la madera que consigue, mientras administra comida, munición, palos y un refugio que aparece a los 10 minutos.

El proyecto combina un render 3D ligero con sistemas de juego clásicos: pathfinding por flow field, muros destructibles, recursos, un ciclo de velas de Bitcoin con datos públicos o modo demo y cooperativo P2P para hasta cuatro jugadores.

La versión publicada es un **runtime autocontenido** en `muros-3d/index.html`: incluye el motor, la interfaz, los modelos GLB en base64 y la lógica del juego. La carpeta `muros-3d/src/` conserva módulos TypeScript del proceso de refactorización.

> El mundo se genera de nuevo en cada partida. Las montañas, hogueras, árboles y ramas cambian de posición.

## Contenido

- [Capturas y esquemas](#capturas-y-esquemas)
- [Características](#características)
- [Tecnologías y dependencias](#tecnologías-y-dependencias)
- [Arquitectura](#arquitectura)
- [Generación del mundo](#generación-del-mundo)
- [Sistemas de juego](#sistemas-de-juego)
- [Controles](#controles)
- [Mapas y rendimiento](#mapas-y-rendimiento)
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
| Muros dibujables | Traza líneas con el ratón o coloca bloques con la rueda. Cada bloque cuesta madera y los zombis lo rompen a golpes. |
| Horda adaptativa | La capacidad de zombis crece con el tiempo y se ajusta al rendimiento del jugador: presión cuando va bien, respiro cuando va justo. |
| Flow field | Los zombis calculan rutas hacia el superviviente más cercano evitando árboles y muros, y penalizando los desniveles. |
| Armas | Palos balísticos con perforación y onda al caer, o pistola hitscan con cargador y recarga. |
| Terreno procedural | Cordilleras repartidas por el mapa, picos con nieve, laderas de roca y zona central despejada. |
| LOD por chunks | El terreno se divide en chunks de 16 celdas con tres niveles de detalle para sostener el rendimiento. |
| Recursos | Madera de árboles, comida, munición y ramas de palo repartidas por el mundo. |
| Perro compañero | Sigue, ataca, vuelve, recibe daño, se alimenta y puede morir. Tiene HUD y estado propio. |
| Hogueras | Tres hogueras voxel por mapa con llama animada, luz cálida parpadeante, chispas y humo. |
| Cielo de Bitcoin | Velas de 5 minutos: 1 regalo al cambiar la vela; 2 si durante la vela el precio sube $100. |
| Refugio | Casa desbloqueable a los 10 minutos por 500 de madera, con reparación y protección real. |
| Audio procedural | Ambiente, música y efectos generados con WebAudio; volumen general, música y efectos, y silencio persistente. |
| Cooperativo | Salas privadas por nombre y contraseña, lobby y hasta 4 jugadores con anfitrión autoritativo. |
| Mapas | Pequeño, Grande y XL con generación por chunks y seguimiento de cámara. |
| Monitor de rendimiento | Overlay opcional con FPS, milisegundos, draw calls, triángulos y chunks activos. |

## Tecnologías y dependencias

| Capa | Tecnología | Uso en el proyecto |
| --- | --- | --- |
| Render 3D | Three.js `0.170` | Escena, cámara ortográfica, materiales, geometrías, luces, raycasting y render targets. |
| Lenguaje | TypeScript `5.6` | Tipos y módulos de `muros-3d/src/`; el runtime principal está en JavaScript dentro de `muros-3d/index.html`. |
| Build y servidor | Vite `6` | Servidor de desarrollo y previsualización. |
| Empaquetado | Script Node | `npm run build` copia el runtime autocontenido a `muros-3d/dist/`. |
| Red P2P | PeerJS `1.5.4` | Salas WebRTC, lobby, envío de estado del anfitrión y órdenes de los invitados. |
| Datos de mercado | WebSocket público de Binance | Velas de BTCUSDT de 5 minutos; incluye modo demo si no hay conexión. |
| Persistencia local | `localStorage` | Mejor marca, nombre, ajustes de controles, idioma y tamaño de mapa. |
| Despliegue | Vercel | Publicación estática de `dist/`. |
| Gráficos | SVG + Mermaid | Arte del README y diagramas de arquitectura y estados. |

### Plugins y dependencias

- **Sin plugins adicionales de Vite**: el proyecto no necesita transforms especiales para ejecutar el runtime.
- **PeerJS** se carga desde CDN y se usa solo cuando el jugador abre el cooperativo.
- **Three.js** se incluye dentro del runtime autocontenido; también está declarado como dependencia para la parte modular.
- **GLTFLoader y SkeletonUtils** se usan para los personajes GLB embebidos y sus animaciones.
- **@types/three** y **TypeScript** son dependencias de desarrollo; no se envían al navegador.
- **Sin backend propio**: no hay base de datos ni servidor de juego. El anfitrión mantiene el estado y lo replica por WebRTC.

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
    H->>H: valida y simula
    H->>G: state actualizado
```

### Flujo de una partida

1. Se elige dificultad y tamaño de mapa.
2. El anfitrión sortea una semilla y genera el terreno.
3. El chico aparece en la zona central despejada.
4. Los zombis aparecen en el borde en el mapa Pequeño, o alrededor del jugador en Grande/XL, y el flow field calcula su ruta.
5. El jugador tala árboles, recoge ramas, construye muros y administra comida.
6. Cada 5 minutos se activa una vela de Bitcoin y cae un suministro.
7. A los 10 minutos se desbloquea la casa refugio.
8. La partida termina cuando cae el último superviviente.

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
- El terreno usa colores por vértice: pradera, roca por pendiente y nieve en los picos.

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
- Los choques rápidos entre zombis pueden hacer daño en cadena.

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

- Tres hogueras voxel por mapa, colocadas de forma determinista a partir de la semilla.
- Modelo de piedras, troncos, brasas y tres llamas animadas.
- `PointLight` cálida con parpadeo suave.
- Partículas de chispas y humo reutilizando el pool de efectos.
- No curan por sí solas: son refugio visual y ambiental.

### Ramas y palos

- Antes los palos solo salían al talar árboles (+2 por árbol).
- Ahora el mundo reparte **16 ramas iniciales** y añade una nueva cada **2.2 s** hasta un máximo de **40**.
- El **62 %** aparece junto a árboles; el resto en claros transitables.
- Cada rama recogida da **+2 palos**.

### Suministro por vela

- Cada cambio de vela de 5 minutos lanza un suministro del cielo.
- **1 objeto** al cambiar la vela: una cruz de curación.
- **2 objetos** si durante la vela el precio llegó a subir $100: una cruz y una comida.
- Una caída de −100 durante la vela genera la bola roja y su cráter.
- El panel superior explica la dirección actual, la cuenta atrás, los regalos asegurados y el riesgo de bola.
- El modo `?btcdemo=1` acelera las velas para probar el sistema.

### Casa refugio

- Se desbloquea a los 10 minutos.
- Cuesta 500 de madera y se coloca arrastrando el icono de casa al mapa.
- Los zombis no pueden atacar al chico dentro, pero la casa recibe daño y puede derrumbarse.
- Reparación: 5 de madera por +60 de vida.
- La casa se vuelve translúcida cuando el jugador está dentro.

### Cooperativo

- Salas privadas con nombre y contraseña; hasta 4 jugadores.
- Lobby con anfitrión, invitados y botón de inicio.
- El anfitrión decide pausa, dificultad y mapa.
- El estado del perro, terreno, horda, muros, casa y suministros viaja por snapshots.
- Los palos lanzados pueden herir a otros jugadores: fuego amigo activado.
- Indicador minimalista arriba en pantalla con latencia en ms y estabilidad de la conexión (estable, irregular o inestable).

## Controles

| Acción | Esquema nuevo | Esquema clásico |
| --- | --- | --- |
| Mover al chico | <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> | Clic derecho en el mapa |
| Atacar / interactuar | Clic izquierdo | Clic izquierdo |
| Mover cámara | Clic derecho y arrastrar | Clic derecho |
| Colocar muros | Clic central o rueda | Clic izquierdo sobre el terreno |
| Cambiar arma | <kbd>1</kbd> palos · <kbd>2</kbd> pistola | Igual |
| Recargar | <kbd>R</kbd> | <kbd>R</kbd> |
| Dar de comer al chico | <kbd>F</kbd> | <kbd>F</kbd> |
| Dar de comer al perro | Botón del perro o clic sobre él | Igual |
| Modo vista | <kbd>V</kbd> | <kbd>V</kbd> |
| Pausa | <kbd>Esc</kbd> o <kbd>P</kbd> | <kbd>Esc</kbd> o <kbd>P</kbd> |

Los controles y el audio se pueden ajustar desde el engranaje de la portada o de la pausa.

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
│  └─ vercel.json               Build estático para Vercel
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

La build crea `muros-3d/dist/index.html`. En Vercel, `muros-3d/vercel.json` ya apunta a `dist`.

### Parámetros de desarrollo

| Parámetro | Efecto |
| --- | --- |
| `?perf=1` | Muestra el overlay de rendimiento. |
| `?btcdemo=1` | Acelera las velas de Bitcoin para probar los suministros. |
| `?wood=500` | Empieza con madera extra. |
| `?house=60` | Cambia el tiempo de desbloqueo de la casa. |
| `?mstep=60` | Cambia el intervalo de los hitos de nivel. |

## Validación técnica

Comprobaciones realizadas durante el desarrollo:

- **Sintaxis**: el bloque principal de `muros-3d/index.html` compila sin errores de parseo.
- **Terreno**: probado en los tres tamaños de mapa y varias semillas; las esquinas alternan entre libres y con montaña.
- **Hogueras**: tres hogueras válidas en las pruebas de colocación de los tres mapas.
- **Perro**: simulación de ataque, muerte por impactos, alimentación y seguimiento; se mantiene dentro del radio objetivo.
- **Rendimiento**: presupuesto de triángulos y benchmark de generación incluidos arriba.

La validación de frame rate final debe hacerse en el navegador con `?perf=1`, porque depende de la GPU y del tamaño de ventana.

## Roadmap

<img src="docs/roadmap.svg" alt="Roadmap por fases: cimientos, vertical slice, mundo y XL, cooperativo y lanzamiento" width="100%">

Este roadmap es la guía viva del proyecto. La regla principal es **cerrar una fase antes de abrir la siguiente**, salvo dependencias técnicas que se puedan preparar en paralelo. Cada fase incluye objetivos, tareas, criterios de aceptación y notas para solitario y cooperativo.

Estados: **Hecho**, **Parcial**, **Pendiente**, **Futuro**. Prioridades: **P0** bloquea la base, **P1** define el juego, **P2** amplía y pule.

### Resumen de fases

| Fase | Objetivo | Solitario | Cooperativo | Prioridad | Estado |
| --- | --- | --- | --- | --- | --- |
| 0. Cimientos | Fuente única, audio, tutorial, objetivo, accesibilidad y QA base | Base compartida | Base compartida | P0 | Parcial |
| 1. Vertical slice | Una run completa, divertida y rejugable | Foco principal | Compatible | P1 | Pendiente |
| 2. Assets y contenido | Estilo, personajes, zombis, perro, entorno, UI y audio | Foco principal | Contenido compartido | P1 | Parcial |
| 3. Mundo y mapas | Biomas, más mapas, semillas, POIs y mejor terreno | Foco principal | Mismo mundo para todos | P1-P2 | Parcial |
| 4. XL y rendimiento | Worker, streaming, pooling, batching y presupuestos | Base compartida | Snapshots optimizados | P1 | Parcial |
| 5. Cooperativo robusto | Reconexión, predicción, delta y validación | Paridad | Foco principal | P2 | Parcial |
| 6. Meta y retención | Desbloqueos, logros, retos y semillas diarias | Foco principal | Progresión compartida | P2 | Pendiente |
| 7. Pulido y lanzamiento | Accesibilidad, localización, táctil, PWA y release | Ambos | Ambos | P2 | Pendiente |
| 8. Post-lanzamiento | Nuevos biomas, eventos y herramientas | Ambos | Ambos | P3 | Futuro |

### Estado actual

Lo que ya existe y sirve como base:

- [x] Terreno procedural con cordilleras repartidas, esquinas aleatorias, colores geológicos y LOD por chunks.
- [x] Superviviente, hambre, niveles, árboles, madera, comida, munición y palos recogibles.
- [x] Horda adaptativa con flow field, colisiones y muros destructibles.
- [x] Armas de palos y pistola con recarga.
- [x] Perro compañero con seguimiento, ataque, alimentación, daño, muerte y HUD.
- [x] Hogueras voxel con luz y partículas.
- [x] Suministro por vela limitado a 1 o 2 objetos.
- [x] Casa refugio, reparación y protección.
- [x] Cooperativo P2P base para 4 jugadores con anfitrión autoritativo.
- [x] Indicador de ping y estabilidad de conexión durante el cooperativo.
- [x] Audio procedural con mezclador de volumen, música, efectos y silencio persistente.
- [x] Tres tamaños de mapa: Pequeño, Grande y XL con chunks.
- [x] Overlay de rendimiento `?perf=1` y parámetros de desarrollo.
- [x] Documentación visual y esquemas técnicos.

Lo que falta para considerarlo un juego completo:

- [ ] Pipeline de assets reproducible y registro de licencias.
- [ ] Tutorial, objetivo de partida y condición de victoria.
- [ ] Curva de dificultad validada con partidas reales.
- [ ] Más variedad de enemigos, personajes, perro y entorno.
- [ ] Biomas, mapas seleccionables y puntos de interés.
- [ ] XL optimizado en generación, memoria, draw calls y red.
- [ ] Cooperativo con reconexión y mayor tolerancia a latencia.
- [ ] Meta-progresión, logros y motivos para volver a jugar.
- [ ] Accesibilidad, localización y soporte táctil/gamepad.
- [ ] Proceso de release y checklist de calidad.

### Fase 0 — Cimientos y consolidación

**Objetivo:** que el proyecto sea fácil de mantener, medir y ampliar antes de añadir más contenido.

- [x] Elegir una **fuente única de runtime**: decidido `muros-3d/index.html` autocontenido como fuente de verdad y `muros-3d/src/` como referencia de la refactorización. El build copia ese HTML a `dist/index.html`.
- [ ] Crear un **pipeline de assets**: Blender o editor → glTF/GLB → optimización → carpeta `assets/` o embebido → registro de licencias.
- [ ] Definir una **guía de estilo**: paleta, escala, presupuesto de polígonos, animaciones permitidas y nombres de archivos.
- [x] Añadir **audio**: música ambiente, efectos de muros, golpes, mordidas, hoguera, pasos y UI; mezclador con volumen general, música y efectos.
- [ ] Añadir **onboarding**: tutorial contextual, primer objetivo, explicación de controles y primer cambio de vela.
- [ ] Definir la **condición de victoria** y la estructura de una run (ver decisiones abiertas).
- [ ] Añadir **ajustes y accesibilidad**: escala de UI, reducir movimiento, remapeo, subtítulos y alternativas de color.
- [ ] Separar **preferencias** de **progreso**: ajustes, idioma, controles, desbloqueos y estadísticas.
- [ ] Crear una **matriz de pruebas** para solitario, cooperativo, mapas y navegadores.
- [ ] Medir una **línea base de rendimiento** con `?perf=1` en escritorio y móvil.

**Definición de hecho:** una persona nueva puede abrir el juego, entender el objetivo, completar el tutorial, cambiar ajustes y cerrar la partida sin errores de consola ni bloqueos.

**Solitario:** el tutorial y los ajustes son la primera experiencia.
**Cooperativo:** el anfitrión comparte la configuración; los invitados reciben tutorial resumido y ajustes propios.

### Fase 1 — Vertical slice solitario

**Objetivo:** convertir el prototipo en una partida completa y repetible en solitario.

- [ ] Estructurar la run en **tres actos** ligados a velas o hitos, con dificultad creciente.
- [ ] Añadir un **objetivo final**: defender un punto, reparar una baliza, sobrevivir a una oleada o escapar.
- [ ] Añadir **pantalla de resultados** con tiempo, kills, recursos, perro y desbloqueos.
- [ ] Implementar **victoria y derrota** con reinicio rápido y resumen de progreso.
- [ ] Añadir un **élite o jefe** de final de run con patrón propio.
- [ ] Equilibrar hambre, madera, palos, munición, curación y presión de la horda.
- [ ] Validar la **curva de dificultad** en Fácil, Medio y Difícil con varias partidas.
- [ ] Integrar el **tutorial** dentro del primer acto, sin menús separados innecesarios.
- [ ] Añadir **guardado de progreso meta** separado de la run.
- [ ] Añadir **estadísticas locales** y mejores marcas por dificultad y mapa.

**Definición de hecho:** se puede jugar una run de principio a fin, ganar o perder con claridad, entender por qué y volver a intentarlo con una estrategia distinta.

**Solitario:** prioridad absoluta.
**Cooperativo:** la estructura de actos debe funcionar con 2–4 jugadores, pero el balance de co-op se ajusta en la Fase 5.

### Fase 2 — Assets y contenido

**Objetivo:** dar variedad visual y sonora sin romper el estilo ni el rendimiento.

| Categoría | Assets necesarios | Prioridad |
| --- | --- | --- |
| Personajes | Variantes del chico, colores y animaciones de idle, carrera, daño y muerte | P1 |
| Zombis | Caminante, corredor, bruto y una variante especial | P1 |
| Perro | Dos o tres razas o skins, animaciones de ataque, alerta y muerte | P1 |
| Entorno | Árboles, rocas, hogueras, ruinas, campamentos y huesos de ballena | P1 |
| Biomas | Pradera, bosque, roca/nieve y costa | P2 |
| UI | Set de iconos, paneles, tipografía y estados de habilidad | P1 |
| Audio | Música, ambiente, golpes, mordidas, pasos, fuego y UI | P0-P1 |
| Optimización | Mallas LOD, atlas de texturas, compresión Draco/meshopt | P1 |
| Legal | Registro de autoría, licencia y fuente de cada asset | P0 |

Tareas:

- [ ] Crear la guía visual y el registro de licencias.
- [ ] Modelar y animar las variantes de personajes y zombis.
- [ ] Añadir al menos dos variantes de perro y sus animaciones.
- [ ] Crear un set de props de entorno reutilizables.
- [ ] Añadir un hito visual: **esqueleto de ballena** como punto de interés.
- [ ] Crear iconos y estados visuales que falten en el HUD.
- [ ] Incorporar música y efectos con mezclador y opción de silencio.
- [ ] Optimizar cada asset con LOD y compresión antes de integrarlo.
- [ ] Añadir pantallas de carga o fundidos para assets externos.

**Definición de hecho:** todos los assets cargan, respetan la guía de estilo, están licenciados y no superan el presupuesto de rendimiento.

### Fase 3 — Mundo, biomas y más mapas

**Objetivo:** que cada partida se sienta distinta y que el mundo tenga lugares memorables.

- [ ] Añadir **biomas** por humedad, altura y pendiente: pradera, bosque, roca/nieve y costa.
- [ ] Mezclar biomas con transiciones suaves y props coherentes.
- [ ] Añadir **mapas seleccionables** con semilla visible y botón de copiar semilla.
- [ ] Crear presets de mapa: Valle, Bosque denso, Costa y Altiplano.
- [ ] Añadir **puntos de interés**: ruinas, campamento abandonado, torre de vigilancia y esqueleto de ballena.
- [ ] Añadir un **mapa de vista previa** generado a partir de la semilla.
- [ ] Mejorar el terreno: erosión, estratos, bandas de roca, acantilados y pendientes más creíbles.
- [ ] Resolver **costuras de LOD** con faldones o unión de bordes.
- [ ] Hacer que la colocación de muros, árboles y hogueras tenga en cuenta la pendiente.
- [ ] Revisar la navegación en pendientes y la seguridad de los puntos de aparición.
- [ ] Añadir variantes de clima o iluminación por bioma.

**Definición de hecho:** varias semillas por bioma son jugables, los POIs se alcanzan, no hay apariciones bloqueadas y el mapa de vista previa coincide con el mundo.

**Solitario:** los biomas condicionan la estrategia de recursos.
**Cooperativo:** todos reciben la misma semilla y el mismo mapa.

### Fase 4 — XL y rendimiento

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
- [ ] Crear una matriz de pruebas con 3 equipos de escritorio, 2 portátiles y 2 móviles.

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

### Fase 5 — Cooperativo robusto

**Objetivo:** que el cooperativo sea tan fiable como el modo solitario.

- [ ] Añadir reconexión al anfitrión tras una caída breve.
- [ ] Diseñar migración de host o, como mínimo, recuperación de partida.
- [ ] Añadir predicción e interpolación para el jugador local.
- [ ] Implementar snapshots delta y cuantización de posiciones.
- [ ] Añadir área de interés para no enviar todo el mapa XL.
- [ ] Validar todas las órdenes de invitados en el anfitrión.
- [ ] Añadir límites de frecuencia y protección básica contra spam.
- [ ] Sincronizar tutorial, pausa, victoria y derrota.
- [ ] Definir propiedad y comportamiento del perro con varios jugadores.
- [ ] Añadir ping, chat rápido o marcadores de comunicación.
- [ ] Añadir lobby con estado listo y cambio de mapa/dificultad.
- [ ] Probar 2 y 4 jugadores con latencia, pérdida de paquetes y cierre de host.
- [ ] Decidir si se necesita relay o servidor dedicado opcional.

**Definición de hecho:** una partida cooperativa sobrevive a una desconexión breve, no duplica recursos, no acepta órdenes inválidas y mantiene una experiencia fluida con latencia moderada.

**Solitario:** el código de red no debe afectar al modo local.
**Cooperativo:** misma simulación, mismas reglas y misma dificultad base.

### Fase 6 — Meta, progresión y retención

**Objetivo:** dar motivos para volver a jugar después de la primera victoria.

- [ ] Árbol de desbloqueos: armas, mejoras, variantes de perro y mapas.
- [ ] Logros locales y recompensas cosméticas.
- [ ] Reto diario o semanal con semilla fija.
- [ ] Semillas compartibles por URL.
- [ ] Estadísticas por mapa, dificultad y modo.
- [ ] Progresión compartida en cooperativo.
- [ ] Guardado local exportable e importable en JSON.
- [ ] Replays o resumen de la última partida.
- [ ] Opción de foto o captura del resultado.
- [ ] Revisar privacidad si se añaden analíticas.

**Definición de hecho:** el jugador entiende qué desbloquea, puede repetir un reto concreto y conserva su progreso entre sesiones.

### Fase 7 — Pulido, accesibilidad y lanzamiento

**Objetivo:** convertir el proyecto en un producto presentable.

- [ ] Localización completa español/inglés y estructura para más idiomas.
- [ ] Soporte de gamepad y controles táctiles con zonas de 48 px.
- [ ] Modo de movimiento reducido y alternativas de color.
- [ ] Escalado de UI y subtítulos.
- [ ] PWA y modo offline cuando sea posible.
- [ ] Pruebas de regresión en los tres mapas y ambos modos.
- [ ] Rendimiento final en escritorio y móvil.
- [ ] Página de presentación, capturas reales y tráiler.
- [ ] Política de privacidad y términos si hay datos externos.
- [ ] Checklist de release firmado.

**Definición de hecho:** build reproducible, partidas sin errores críticos, accesibilidad mínima cubierta y material de presentación listo.

### Fase 8 — Post-lanzamiento

**Objetivo:** mantener el juego vivo sin romper la base.

- [ ] Nuevos biomas y mapas.
- [ ] Eventos estacionales con semillas especiales.
- [ ] Más variantes de perro y zombis.
- [ ] Herramientas de modding o mapas personalizados, si el alcance lo permite.
- [ ] Correcciones de balance basadas en datos y feedback.
- [ ] Nuevos retos cooperativos.

### Backlog priorizado

1. **P0 — Fuente única de runtime** y build reproducible.
2. **P0 — Tutorial, objetivo y condición de victoria** (audio y ajustes de volumen listos).
3. **P0 — Pipeline de assets, guía de estilo y licencias.**
4. **P1 — Vertical slice solitario completo.**
5. **P1 — Perfilado de XL y generación en Worker.**
6. **P1 — Pooling, batching y reducción de draw calls.**
7. **P1 — Más assets: zombis, perro, entorno y huesos de ballena.**
8. **P1 — Biomas, mapas y semillas compartibles.**
9. **P2 — Reconexión y snapshots delta en cooperativo.**
10. **P2 — Meta-progresión, logros y retos.**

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
| Alcance demasiado grande | Medio | Fases, DoD y una sola fase activa |
| Balance frustrante | Medio | Playtests, telemetría local y ajustes por dificultad |
| Costuras visuales de LOD | Medio | Faldones, stitching y pruebas de cámara |

### Decisiones abiertas

| Decisión | Opciones | Cuándo cerrarla |
| --- | --- | --- |
| Fuente de runtime | `muros-3d/index.html` o migración a Vite/TypeScript | **Cerrada en Fase 0:** `muros-3d/index.html` es la fuente única; `muros-3d/src/` queda como referencia modular |
| Condición de victoria | Sobrevivir a 3 velas, reparar baliza, escapar o defensa final | Fase 0-1 |
| Dirección de arte | Low-poly/voxel actual o GLB más detallado | Fase 2 |
| Escala de cooperativo | P2P 4 jugadores o relay/servidor dedicado | Fase 5 |
| Soporte móvil | Completo, limitado o solo escritorio | Fase 7 |
| Persistencia | Solo local o cuenta/cloud opcional | Fase 6 |

### Próximos cinco pasos

- [x] Decidir la fuente única de runtime y documentar el build.
- [ ] Diseñar la condición de victoria y el flujo de una run.
- [ ] Añadir tutorial, objetivo y ajustes de accesibilidad (audio y volumen ya listos).
- [ ] Crear la guía de estilo y el pipeline de assets.
- [ ] Perfilar XL y mover la generación de altura a un Worker.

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
- **Arte y esquemas del README**: SVG y Mermaid creados para el proyecto.

Proyecto privado (`"private": true`). No se distribuye como paquete de npm.
