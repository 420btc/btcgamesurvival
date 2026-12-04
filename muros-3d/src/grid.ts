import { CELL, DIRS, HALF, N, type Dir } from './config';
import { Terrain } from './terrain';

export const EMPTY = 0;
export const WALL = 1;
export const TREE = 2;

export type CellKind = typeof EMPTY | typeof WALL | typeof TREE;

export interface CellPoint {
  x: number;
  y: number;
}

/**
 * Grid del mundo, ocupación, vida de muros y flow-field hacia el chico.
 */
export class Grid {
  readonly cells = new Uint8Array(N * N);
  readonly wallHp = new Float32Array(N * N);
  /** Coste de llegada al chico desde cada celda (Dijkstra). */
  readonly flow = new Float32Array(N * N).fill(1e9);
  dirty = true;

  constructor(private readonly terrain: Terrain) {}

  reset(): void {
    this.cells.fill(EMPTY);
    this.wallHp.fill(0);
    this.flow.fill(1e9);
    this.dirty = true;
  }

  clamp(v: number): number {
    return Math.max(0, Math.min(N - 1, Math.floor(v / CELL + HALF)));
  }

  index(x: number, z: number): number {
    return this.clamp(x) + this.clamp(z) * N;
  }

  centerX(i: number): number {
    return (i % N - HALF + 0.5) * CELL;
  }

  centerZ(i: number): number {
    return (((i / N) | 0) - HALF + 0.5) * CELL;
  }

  /** Vecino transitable según las reglas del juego original. */
  neighbor(x: number, y: number, dir: Dir): number {
    const nx = x + dir[0];
    const ny = y + dir[1];
    if (nx < 0 || ny < 0 || nx >= N || ny >= N) return -1;
    const n = nx + ny * N;
    if (this.cells[n] === TREE) return -1;
    // En diagonal también bloquean las dos celdas ortogonales contiguas.
    if (dir[2] > 1 && (this.cells[n] || this.cells[nx + y * N] || this.cells[x + ny * N])) return -1;
    return n;
  }

  /** Línea de celdas entre dos puntos (Bresenham). */
  line(a: CellPoint, b: CellPoint): number[] {
    const out: number[] = [a.x + a.y * N];
    let x = a.x;
    let y = a.y;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const nx = Math.abs(dx);
    const ny = Math.abs(dy);
    const sx = Math.sign(dx);
    const sy = Math.sign(dy);
    for (let ix = 0, iy = 0; ix < nx || iy < ny; ) {
      if ((0.5 + ix) / nx < (0.5 + iy) / ny) {
        x += sx;
        ix++;
      } else {
        y += sy;
        iy++;
      }
      out.push(x + y * N);
    }
    return out;
  }

  computeFlow(x: number, z: number): void {
    this.flow.fill(1e9);
    const start = this.index(x, z);
    const queue: number[] = [start];
    const inQueue = new Uint8Array(N * N);
    this.flow[start] = 0;
    inQueue[start] = 1;

    for (let head = 0; head < queue.length; head++) {
      const c = queue[head];
      inQueue[c] = 0;
      const cx = c % N;
      const cy = (c / N) | 0;
      for (const d of DIRS) {
        const n = this.neighbor(cx, cy, d);
        if (n < 0) continue;
        const wallPenalty = this.cells[n] === WALL ? 6 : 1;
        const weight = this.flow[c] + d[2] * wallPenalty * (1 + 2.2 * this.terrain.elevation[n]);
        if (weight < this.flow[n]) {
          this.flow[n] = weight;
          if (!inQueue[n]) {
            inQueue[n] = 1;
            queue.push(n);
          }
        }
      }
    }
  }
}
