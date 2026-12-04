import * as THREE from 'three';
import { CELL, DIRS, HILL_MAX, N, WORLD_LIMIT, type LevelConfig, type Palette } from './config';
import { WALL, type Grid } from './grid';
import type { Terrain } from './terrain';
import type { Boy } from './player';
import type { Walls } from './walls';

export interface Zombie {
  mesh: THREE.Group;
  material: THREE.MeshLambertMaterial;
  x: number;
  z: number;
  vx: number;
  vz: number;
  hp: number;
  speed: number;
  flash: number;
  cooldown: number;
  phase: number;
  dead: boolean;
}

export class Zombies {
  readonly group = new THREE.Group();
  readonly list: Zombie[] = [];
  private readonly box = new THREE.BoxGeometry(1, 1, 1);

  constructor(
    private readonly grid: Grid,
    private readonly terrain: Terrain,
    private readonly walls: Walls,
    private readonly palette: Palette,
  ) {}

  spawn(cfg: LevelConfig, time: number): void {
    if (this.list.length >= cfg.maxZombies) return;

    const side = (Math.random() * 4) | 0;
    const r = (Math.random() * N) | 0;
    let cx: number;
    let cy: number;
    if (side < 2) {
      cx = r;
      cy = side ? N - 1 : 0;
    } else {
      cy = r;
      cx = side === 3 ? N - 1 : 0;
    }

    const cell = cx + cy * N;
    const x = this.grid.centerX(cell);
    const z = this.grid.centerZ(cell);

    const { mesh, material } = this.createMesh();
    mesh.position.set(x, this.terrain.heightAt(x, z), z);
    this.group.add(mesh);

    this.list.push({
      mesh,
      material,
      x,
      z,
      vx: 0,
      vz: 0,
      hp: cfg.zombieHp + ((time / 90) | 0),
      speed: Math.min(1.9, 1 + time * 0.004) * cfg.speed * (0.85 + Math.random() * 0.3),
      flash: 0,
      cooldown: 0,
      phase: Math.random() * 6,
      dead: false,
    });
  }

  update(
    dt: number,
    time: number,
    cfg: LevelConfig,
    boy: Boy,
    onKilled: (zombie: Zombie) => void,
  ): void {
    for (const zombie of this.list.slice()) {
      if (!zombie.dead) this.move(zombie, dt, time, cfg, boy);
    }
    this.resolveCollisions(time);
    this.sweep(onKilled);
  }

  damage(zombie: Zombie, amount: number, impulseX: number, impulseZ: number): void {
    zombie.hp -= amount;
    zombie.flash = 0.15;
    zombie.vx += impulseX;
    zombie.vz += impulseZ;
    if (zombie.hp <= 0) zombie.dead = true;
  }

  reset(): void {
    for (const zombie of this.list) {
      this.group.remove(zombie.mesh);
      zombie.material.dispose();
    }
    this.list.length = 0;
  }

  private move(zombie: Zombie, dt: number, time: number, cfg: LevelConfig, boy: Boy): void {
    const grid = this.grid;
    const cx = grid.clamp(zombie.x);
    const cy = grid.clamp(zombie.z);
    const cell = cx + cy * N;

    let best = -1;
    let bestValue = grid.flow[cell];
    let bestDir: (typeof DIRS)[number] | null = null;
    for (const dir of DIRS) {
      const n = grid.neighbor(cx, cy, dir);
      if (n >= 0 && grid.flow[n] < bestValue) {
        bestValue = grid.flow[n];
        best = n;
        bestDir = dir;
      }
    }

    let targetX = boy.x;
    let targetZ = boy.z;
    let attacking = false;
    if (best >= 0 && bestDir) {
      const cellX = grid.centerX(cell);
      const cellZ = grid.centerZ(cell);
      if (grid.cells[best] === WALL) {
        targetX = cellX + bestDir[0] * CELL * 0.3;
        targetZ = cellZ + bestDir[1] * CELL * 0.3;
        attacking = true;
      } else {
        targetX = grid.centerX(best);
        targetZ = grid.centerZ(best);
      }
    }

    const dx = targetX - zombie.x;
    const dz = targetZ - zombie.z;
    const distance = Math.hypot(dx, dz);
    const elevation = this.terrain.heightAt(zombie.x, zombie.z) / HILL_MAX;
    const knocked = Math.max(0.1, 1 - Math.hypot(zombie.vx, zombie.vz) / 5);
    const speed = zombie.speed * (1 - cfg.hillSlow * elevation) * knocked;

    if (distance > 0.05) {
      const step = Math.min(distance, speed * dt);
      zombie.x += (dx / distance) * step;
      zombie.z += (dz / distance) * step;
      zombie.mesh.rotation.y = Math.atan2(dx, dz);
    } else if (attacking && best >= 0 && bestDir) {
      this.walls.damage(best, 9 * dt);
      zombie.mesh.rotation.y = Math.atan2(bestDir[0], bestDir[1]);
    }

    // Empuje/retroceso con colisión contra celdas ocupadas.
    const nextX = zombie.x + zombie.vx * dt;
    const nextZ = zombie.z + zombie.vz * dt;
    const damping = Math.exp(-5 * dt);
    if (grid.cells[grid.index(nextX, zombie.z)]) zombie.vx *= -0.3;
    else zombie.x = nextX;
    if (grid.cells[grid.index(zombie.x, nextZ)]) zombie.vz *= -0.3;
    else zombie.z = nextZ;
    zombie.vx *= damping;
    zombie.vz *= damping;

    zombie.x = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, zombie.x));
    zombie.z = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, zombie.z));

    if (Math.hypot(zombie.x - boy.x, zombie.z - boy.z) < 0.7) {
      boy.hp -= cfg.damage * dt;
      boy.hurt = 0.2;
    }

    zombie.flash = Math.max(0, zombie.flash - dt);
    zombie.material.emissive.setHex(zombie.flash > 0 ? 0x999999 : 0x000000);

    zombie.mesh.position.set(
      zombie.x,
      this.terrain.heightAt(zombie.x, zombie.z) + Math.abs(Math.sin(time * 8 + zombie.phase)) * 0.06,
      zombie.z,
    );
    zombie.mesh.rotation.z = Math.sin(time * 6 + zombie.phase) * 0.06;
  }

  /** Choques elásticos entre zombis; los impactos rápidos hacen daño en cadena. */
  private resolveCollisions(time: number): void {
    for (let i = 0; i < this.list.length; i++) {
      for (let j = i + 1; j < this.list.length; j++) {
        const a = this.list[i];
        const b = this.list[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const distance = Math.hypot(dx, dz);
        if (distance >= 0.5 || distance <= 0.001) continue;

        const nx = dx / distance;
        const nz = dz / distance;
        const push = (0.5 - distance) * 0.5;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;

        const relative = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
        if (relative >= 0) continue;

        const impulse = -0.9 * relative;
        a.vx -= impulse * nx;
        a.vz -= impulse * nz;
        b.vx += impulse * nx;
        b.vz += impulse * nz;

        if (-relative > 3) {
          const target =
            Math.hypot(a.vx, a.vz) > Math.hypot(b.vx, b.vz) ? b : a;
          if (time > target.cooldown) {
            target.cooldown = time + 0.4;
            this.damage(target, 1, 0, 0);
          }
        }
      }
    }
  }

  private sweep(onKilled: (zombie: Zombie) => void): void {
    for (let k = this.list.length - 1; k >= 0; k--) {
      const zombie = this.list[k];
      if (!zombie.dead) continue;
      this.group.remove(zombie.mesh);
      zombie.material.dispose();
      this.list.splice(k, 1);
      onKilled(zombie);
    }
  }

  private createMesh(): { mesh: THREE.Group; material: THREE.MeshLambertMaterial } {
    const material = new THREE.MeshLambertMaterial({ color: this.palette.zombie });
    const mesh = new THREE.Group();

    const part = (w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const piece = new THREE.Mesh(this.box, material);
      piece.scale.set(w, h, d);
      piece.position.set(x, y, z);
      mesh.add(piece);
    };

    part(0.46, 0.62, 0.3, 0, 0.55, 0); // torso
    part(0.34, 0.32, 0.34, 0, 1.04, 0); // cabeza
    part(0.12, 0.12, 0.5, -0.17, 0.8, 0.25); // brazo izq.
    part(0.12, 0.12, 0.5, 0.17, 0.8, 0.25); // brazo der.
    part(0.14, 0.26, 0.16, -0.11, 0.13, 0); // pierna izq.
    part(0.14, 0.26, 0.16, 0.11, 0.13, 0); // pierna der.

    return { mesh, material };
  }
}
