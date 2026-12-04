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

La versión publicada es un **runtime autocontenido** en `index.html`: incluye el motor, la interfaz, los modelos GLB en base64 y la lógica del juego. La carpeta `src/` conserva módulos TypeScript del proceso de refactorización.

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
- [Ideas siguientes](#ideas-siguientes)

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
| Cielo de Bitcoin | Velas de 5 minutos: un suministro de 1 objeto al cambiar la vela, 2 si la vela es positiva. |
| Refugio | Casa desbloqueable a los 10 minutos por 500 de madera, con reparación y protección real. |
| Cooperativo | Salas privadas por nombre y contraseña, lobby y hasta 4 jugadores con anfitrión autoritativo. |
| Mapas | Pequeño, Grande y XL con generación por chunks y seguimiento de cámara. |
| Monitor de rendimiento | Overlay opcional con FPS, milisegundos, draw calls, triángulos y chunks activos. |

## Tecnologías y dependencias

| Capa | Tecnología | Uso en el proyecto |
| --- | --- | --- |
| Render 3D | Three.js `0.170` | Escena, cámara ortográfica, materiales, geometrías, luces, raycasting y render targets. |
| Lenguaje | TypeScript `5.6` | Tipos y módulos de la carpeta `src/`; el runtime principal está en JavaScript dentro de `index.html`. |
| Build y servidor | Vite `6` | Servidor de desarrollo y previsualización. |
| Empaquetado | Script Node | `npm run build` copia el runtime autocontenido a `dist/`. |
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
- **1 objeto** si la vela es neutra o negativa: una cruz de curación.
- **2 objetos** si la vela es positiva: una cruz y una comida.
- Una caída de −100 durante la vela genera la bola roja y su cráter.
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

Los controles se pueden reasignar desde el engranaje de la portada o de la pausa.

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
muros-3d/
├─ index.html                  Runtime autocontenido: motor, UI, assets GLB y lógica
├─ src/                        Módulos TypeScript del proceso de refactorización
│  ├─ config.ts                Constantes, paletas y dificultades
│  ├─ terrain.ts               Terreno modular y alturas
│  ├─ grid.ts                  Grid, ocupación y flow field
│  ├─ player.ts                Lógica del superviviente
│  ├─ zombies.ts               Horda y colisiones
│  ├─ weapons.ts               Palos y pistola
│  ├─ pickups.ts               Comida y munición
│  ├─ effects.ts               Partículas y trazadoras
│  ├─ walls.ts                 Muros y previsualización
│  ├─ trees.ts                 Árboles y tala
│  ├─ hud.ts                   HUD modular
│  ├─ game.ts                  Orquestación de la versión modular
│  └─ main.ts                  Entrada de la versión modular
├─ docs/                       Arte vectorial y esquemas del README
├─ package.json                Scripts y dependencias
├─ tsconfig.json               Configuración TypeScript estricta
├─ vercel.json                 Build estático para Vercel
└─ ../muros-zombis-offline.html Variante offline del juego
```

> La build actual publica `index.html` como runtime principal. `src/` se conserva como base de la refactorización modular.

## Puesta en marcha

Requisitos: Node.js 18 o superior y un navegador con WebGL2.

```bash
npm install
npm run dev
```

Para publicar:

```bash
npm run build
```

La build crea `dist/index.html`. En Vercel, `vercel.json` ya apunta a `dist`.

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

- **Sintaxis**: el bloque principal de `index.html` compila sin errores de parseo.
- **Terreno**: probado en los tres tamaños de mapa y varias semillas; las esquinas alternan entre libres y con montaña.
- **Hogueras**: tres hogueras válidas en las pruebas de colocación de los tres mapas.
- **Perro**: simulación de ataque, muerte por impactos, alimentación y seguimiento; se mantiene dentro del radio objetivo.
- **Rendimiento**: presupuesto de triángulos y benchmark de generación incluidos arriba.

La validación de frame rate final debe hacerse en el navegador con `?perf=1`, porque depende de la GPU y del tamaño de ventana.

## Ideas siguientes

- Biomas y transiciones de terreno entre cordilleras.
- Más variantes de perro y animaciones de reacción.
- Ajuste táctil específico para móviles y tablets.
- Semillas compartibles por URL.
- Replays locales de partidas.

## Créditos

- **Three.js**: motor de render 3D.
- **PeerJS**: transporte WebRTC para el cooperativo.
- **Binance**: datos públicos de velas BTCUSDT.
- **Modelos GLB**: personajes embebidos en el runtime.
- **Arte y esquemas del README**: SVG y Mermaid creados para el proyecto.

Proyecto privado (`"private": true`). No se distribuye como paquete de npm.
