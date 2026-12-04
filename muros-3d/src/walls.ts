import * as THREE from 'three';
import { CELL, N, type Palette } from './config';
import { EMPTY, WALL, type Grid } from './grid';
import { Terrain } from './terrain';

const WALL_HP = 40;
const PREVIEW_POOL = 420;

interface Wall {
  mesh: THREE.Mesh;
  material: THREE.MeshPhongMaterial;
  pop: number;
  owned: boolean; // material propio tras recibir daño
}

export class Walls {
  readonly group = new THREE.Group();
  private readonly geometry: THREE.BoxGeometry;
  private readonly baseMaterial: THREE.MeshPhongMaterial;
  private readonly ghostOk: THREE.MeshBasicMaterial;
  private readonly ghostBad: THREE.MeshBasicMaterial;
  private readonly ghostPool: THREE.Mesh[] = [];
  private readonly walls: (Wall | null)[] = new Array(N * N).fill(null);
  private readonly animated: Wall[] = [];
  private readonly red = new THREE.Color(0xe5484d);
  private readonly wallColor: THREE.Color;

  constructor(
    private readonly grid: Grid,
    private readonly terrain: Terrain,
    palette: Palette,
  ) {
    this.geometry = new THREE.BoxGeometry(CELL * 0.98, 1.4, CELL * 0.98).translate(0, 0.3, 0);
    this.baseMaterial = new THREE.MeshPhongMaterial({
      color: palette.wall,
      flatShading: true,
      shininess: 0,
      specular: 0x000000,
    });
    this.wallColor = new THREE.Color(palette.wall);
    this.ghostOk = new THREE.MeshBasicMaterial({ color: 0x4cc38a, transparent: true, opacity: 0.55 });
    this.ghostBad = new THREE.MeshBasicMaterial({ color: 0xe5484d, transparent: true, opacity: 0.55 });

    for (let i = 0; i < PREVIEW_POOL; i++) {
      const ghost = new THREE.Mesh(this.geometry, this.ghostOk);
      ghost.visible = false;
      this.group.add(ghost);
      this.ghostPool.push(ghost);
    }
  }

  add(i: number): boolean {
    if (this.grid.cells[i] !== EMPTY) return false;
    const mesh = new THREE.Mesh(this.geometry, this.baseMaterial);
    const x = this.grid.centerX(i);
    const z = this.grid.centerZ(i);
    mesh.position.set(x, this.terrain.heightAt(x, z), z);
    mesh.scale.y = 0.01;
    this.group.add(mesh);

    const wall: Wall = { mesh, material: this.baseMaterial, pop: 0, owned: false };
    this.walls[i] = wall;
    this.animated.push(wall);

    this.grid.cells[i] = WALL;
    this.grid.wallHp[i] = WALL_HP;
    this.grid.dirty = true;
    return true;
  }

  remove(i: number): void {
    const wall = this.walls[i];
    if (!wall) return;
    this.group.remove(wall.mesh);
    if (wall.owned) wall.material.dispose();
    this.walls[i] = null;
    this.grid.cells[i] = EMPTY;
    this.grid.wallHp[i] = 0;
    this.grid.dirty = true;
  }

  /** Aplica daño. Devuelve true si el muro se derrumbó. */
  damage(i: number, amount: number): boolean {
    const wall = this.walls[i];
    if (!wall) return false;

    this.grid.wallHp[i] -= amount;
    const hp = this.grid.wallHp[i];
    if (hp <= 0) {
      this.remove(i);
      return true;
    }

    if (!wall.owned) {
      wall.owned = true;
      wall.material = this.baseMaterial.clone();
      wall.mesh.material = wall.material;
    }
    wall.material.color.copy(this.wallColor).lerp(this.red, 1 - Math.max(0, hp) / WALL_HP);
    return false;
  }

  /** Muestra la previsualización translúcida de la línea que se va a construir. */
  preview(cells: number[], erase: boolean, wood: number, boyCell: number): void {
    this.hidePreview();
    let budget = wood;
    for (let k = 0; k < cells.length; k++) {
      const ghost = this.ghostPool[k];
      if (!ghost) break;
      const i = cells[k];
      let ok: boolean;
      if (erase) {
        if (this.grid.cells[i] !== WALL) continue;
        ok = false;
      } else {
        if (this.grid.cells[i] !== EMPTY) continue;
        ok = i !== boyCell && budget > 0;
        if (ok) budget--;
      }
      const x = this.grid.centerX(i);
      const z = this.grid.centerZ(i);
      ghost.position.set(x, this.terrain.heightAt(x, z) + 0.02, z);
      ghost.material = ok ? this.ghostOk : this.ghostBad;
      ghost.visible = true;
    }
  }

  hidePreview(): void {
    for (const ghost of this.ghostPool) ghost.visible = false;
  }

  update(dt: number): void {
    for (let k = this.animated.length - 1; k >= 0; k--) {
      const wall = this.animated[k];
      if (!wall.mesh.parent) {
        this.animated.splice(k, 1);
        continue;
      }
      wall.pop += dt * 4;
      const u = Math.min(1, wall.pop) - 1;
      wall.mesh.scale.y = 1 + 2.7 * u * u * u + 1.7 * u * u;
      if (wall.pop >= 1) {
        wall.mesh.scale.y = 1;
        this.animated.splice(k, 1);
      }
    }
  }

  reset(): void {
    for (let i = 0; i < this.walls.length; i++) {
      if (this.walls[i]) this.remove(i);
    }
    this.walls.fill(null);
    this.animated.length = 0;
    this.hidePreview();
  }
}
