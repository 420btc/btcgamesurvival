import * as THREE from 'three';
import { CELL, DIRS, N, type Palette } from './config';
import { TREE, type Grid } from './grid';
import type { Terrain } from './terrain';
import type { Zombie } from './zombies';

export interface BoyWorld {
  grid: Grid;
  terrain: Terrain;
  zombies: Zombie[];
  harvest: (cell: number) => boolean;
  onHarvest: (cell: number) => void;
}

/**
 * El chico: huye de los zombis, sube a las colinas y tala árboles.
 * La mayor parte de esta lógica es un port fiel del juego original.
 */
export class Boy {
  readonly mesh = new THREE.Group();
  readonly material: THREE.MeshLambertMaterial;

  x = CELL / 2;
  z = CELL / 2;
  hp = 100;
  hunger = 100;
  hurt = 0;
  bob = 0;

  private path: number[] | null = null;
  private goal = -1;
  private goal2 = -1;
  private work = 0;
  private rep = 0;
  private threatTimer = 0;

  constructor(
    private readonly world: BoyWorld,
    palette: Palette,
  ) {
    this.material = new THREE.MeshLambertMaterial({ color: palette.boy });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.55, 10), this.material);
    body.position.y = 0.3;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), this.material);
    head.position.y = 0.8;
    this.mesh.add(body, head);
  }

  reset(): void {
    this.x = CELL / 2;
    this.z = CELL / 2;
    this.hp = 100;
    this.hunger = 100;
    this.hurt = 0;
    this.bob = 0;
    this.path = null;
    this.goal = -1;
    this.goal2 = -1;
    this.work = 0;
    this.rep = 0;
    this.threatTimer = 0;
    this.material.emissive.setHex(0x000000);
    this.mesh.rotation.set(0, 0, 0);
    this.syncMesh();
  }

  syncMesh(): void {
    this.mesh.position.set(this.x, this.world.terrain.heightAt(this.x, this.z) + this.bob, this.z);
  }

  update(dt: number, time: number): void {
    this.threatTimer -= dt;
    if (this.threatTimer <= 0) {
      this.threatTimer = 0.15;
      const threat = this.findThreat();
      if (threat >= 0) {
        this.path = [threat];
        this.goal = -1;
        this.work = 0;
      }
    }

    if (this.work > 0) {
      this.work -= dt;
      this.bob = Math.abs(Math.sin(time * 14)) * 0.08;
      if (this.work <= 0) {
        const cell = this.goal2;
        if (this.world.harvest(cell)) this.world.onHarvest(cell);
        this.rep = 0;
      }
      return;
    }

    if (this.path && this.path.length) {
      const cell = this.path[0];
      if (this.world.grid.cells[cell]) {
        this.path = null;
        this.goal = -1;
        this.rep = 0;
      } else {
        const tx = this.world.grid.centerX(cell);
        const tz = this.world.grid.centerZ(cell);
        const dx = tx - this.x;
        const dz = tz - this.z;
        const distance = Math.hypot(dx, dz);
        const elevation = this.world.terrain.elevation[this.world.grid.index(this.x, this.z)];
        const step = Math.min(distance, 2.7 * (1 - 0.3 * elevation) * dt);
        if (distance > 0.001) {
          this.x += (dx / distance) * step;
          this.z += (dz / distance) * step;
          this.mesh.rotation.y = Math.atan2(dx, dz);
        }
        if (distance <= step + 0.001) this.path.shift();
        this.bob = Math.abs(Math.sin(time * 12)) * 0.1;
      }
    } else if (this.goal >= 0) {
      if (this.world.grid.cells[this.goal] === TREE) {
        this.work = 1.1;
        this.goal2 = this.goal;
        const tx = this.world.grid.centerX(this.goal);
        const tz = this.world.grid.centerZ(this.goal);
        this.mesh.rotation.y = Math.atan2(tx - this.x, tz - this.z);
      }
      this.goal = -1;
      this.path = null;
    } else {
      this.bob = 0;
      if (this.rep <= 0) this.plan();
    }

    this.rep -= dt;
  }

  /** Celda libre cercana que más se aleja del zombi más próximo. */
  private findThreat(): number {
    let nearest: Zombie | null = null;
    let nearestDistance = 3.2;
    for (const zombie of this.world.zombies) {
      if (zombie.dead) continue;
      const distance = Math.hypot(zombie.x - this.x, zombie.z - this.z);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = zombie;
      }
    }
    if (!nearest) return -1;

    const grid = this.world.grid;
    const here = grid.index(this.x, this.z);
    const cx = here % N;
    const cy = (here / N) | 0;
    let best = -1;
    let bestScore = -1e9;
    for (const dir of DIRS) {
      const n = grid.neighbor(cx, cy, dir);
      if (n < 0 || grid.cells[n]) continue;
      const nx = grid.centerX(n);
      const nz = grid.centerZ(n);
      const score =
        Math.hypot(nx - nearest.x, nz - nearest.z) + 1.6 * this.world.terrain.heightAt(nx, nz);
      if (score > bestScore) {
        bestScore = score;
        best = n;
      }
    }
    return best;
  }

  /** BFS hasta la celda libre junto a un árbol. */
  private plan(): void {
    this.rep = 0.4;
    const grid = this.world.grid;
    const start = grid.index(this.x, this.z);
    const previous = new Int16Array(N * N).fill(-1);
    const queue: number[] = [start];
    previous[start] = start;

    for (let head = 0; head < queue.length; head++) {
      const cell = queue[head];
      const cx = cell % N;
      const cy = (cell / N) | 0;

      for (let k = 0; k < 4; k++) {
        const dir = DIRS[k];
        const nx = cx + dir[0];
        const ny = cy + dir[1];
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const n = nx + ny * N;
        if (grid.cells[n] === TREE) {
          const path: number[] = [];
          let j = cell;
          while (j !== start) {
            path.push(j);
            j = previous[j];
          }
          path.reverse();
          this.path = path;
          this.goal = n;
          return;
        }
      }

      for (const dir of DIRS) {
        const n = grid.neighbor(cx, cy, dir);
        if (n >= 0 && !grid.cells[n] && previous[n] < 0) {
          previous[n] = cell;
          queue.push(n);
        }
      }
    }
  }
}
