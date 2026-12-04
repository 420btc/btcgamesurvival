// Constantes y configuración global del juego.

export const N = 80; // celdas por lado
export const HALF = N / 2;
export const CELL = 0.5; // tamaño de celda en unidades de mundo
export const HILL_MAX = 3.3; // altura máxima de las montañas
export const MAX_TREES = 26;
export const WORLD_LIMIT = (N * CELL) / 2 - 0.1;

export type Dir = readonly [number, number, number];

// 8 direcciones: [dx, dy, coste]
export const DIRS: readonly Dir[] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

export interface LevelConfig {
  spawnStart: number;
  spawnRate: number;
  minInterval: number;
  speed: number;
  maxZombies: number;
  hunger: number;
  damage: number;
  zombieHp: number;
  wood: number;
  hillSlow: number;
}

// Fácil, Medio, Difícil
export const LEVELS: LevelConfig[] = [
  { spawnStart: 5, spawnRate: 0.01, minInterval: 1.8, speed: 0.7, maxZombies: 16, hunger: 0.6, damage: 8, zombieHp: 2, wood: 110, hillSlow: 0.8 },
  { spawnStart: 3.6, spawnRate: 0.016, minInterval: 1.1, speed: 0.85, maxZombies: 28, hunger: 0.85, damage: 12, zombieHp: 2, wood: 90, hillSlow: 0.55 },
  { spawnStart: 2.6, spawnRate: 0.024, minInterval: 0.6, speed: 1, maxZombies: 45, hunger: 1, damage: 14, zombieHp: 3, wood: 70, hillSlow: 0.35 },
];

export interface Palette {
  bg: number;
  ground: number;
  hill: number;
  grid: number;
  wall: number;
  boy: number;
  zombie: number;
  trees: [number, number, number];
  food: number;
  ammo: number;
  blood: number;
  dust: number;
  flash: number;
}

export const PALETTES: Record<'dark' | 'light', Palette> = {
  dark: {
    bg: 0x1d242c,
    ground: 0x2a3540,
    hill: 0x5d6874,
    grid: 0x3a4756,
    wall: 0xcdd6e0,
    boy: 0xffb347,
    zombie: 0x86c46f,
    trees: [0x2f8a5e, 0x3fa070, 0x5bc287],
    food: 0xff5a5f,
    ammo: 0x6fb7ff,
    blood: 0x4e8a3d,
    dust: 0x8a97a5,
    flash: 0xffd166,
  },
  light: {
    bg: 0xe8e4d9,
    ground: 0xd6ddcc,
    hill: 0xa9a08c,
    grid: 0xbcc7b4,
    wall: 0x3d4b5c,
    boy: 0xf28c28,
    zombie: 0x6aa84f,
    trees: [0x246b47, 0x2f8f5b, 0x49ad6e],
    food: 0xe63946,
    ammo: 0x2b6cb0,
    blood: 0x5d8f49,
    dust: 0x9aa08c,
    flash: 0xffb703,
  },
};

export function isDarkTheme(): boolean {
  const attr = document.documentElement.dataset.theme;
  return attr ? attr === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}
