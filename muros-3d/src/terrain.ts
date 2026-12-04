import * as THREE from 'three';
import { CELL, HALF, HILL_MAX, N, type Palette } from './config';

export interface Hill {
  x: number;
  z: number;
  r: number;
  h: number;
}

/**
 * Terreno de 80x80 celdas con colinas suaves.
 * Mantiene la elevación normalizada por celda para pathfinding y velocidad.
 */
export class Terrain {
  readonly group = new THREE.Group();
  readonly elevation = new Float32Array(N * N);
  hills: Hill[] = [];

  readonly mesh: THREE.Mesh;
  private readonly geometry: THREE.PlaneGeometry;
  private readonly colors: Float32Array;
  private readonly colorAttribute: THREE.BufferAttribute;
  private readonly groundColor: THREE.Color;
  private readonly hillColor: THREE.Color;
  private readonly tmpColor = new THREE.Color();

  constructor(palette: Palette) {
    this.geometry = new THREE.PlaneGeometry(N * CELL, N * CELL, N, N);
    this.geometry.rotateX(-Math.PI / 2);

    this.colors = new Float32Array(this.geometry.attributes.position.count * 3);
    this.colorAttribute = new THREE.BufferAttribute(this.colors, 3);
    this.geometry.setAttribute('color', this.colorAttribute);

    this.mesh = new THREE.Mesh(
      this.geometry,
      new THREE.MeshPhongMaterial({
        vertexColors: true,
        flatShading: true,
        shininess: 0,
        specular: 0x000000,
      }),
    );

    const grid = new THREE.GridHelper(N * CELL, N / 2, palette.grid, palette.grid);
    grid.position.y = 0.02;
    grid.material.transparent = true;
    grid.material.opacity = 0.4;

    this.group.add(this.mesh, grid);
    this.groundColor = new THREE.Color(palette.ground);
    this.hillColor = new THREE.Color(palette.hill);
  }

  heightAt(x: number, z: number): number {
    let height = 0;
    for (const hill of this.hills) {
      const u = Math.hypot(x - hill.x, z - hill.z) / hill.r;
      if (u >= 1) continue;
      const t = u < 0.5 ? 1 : 1 - (u - 0.5) * 2;
      const value = t * t * (3 - 2 * t) * hill.h;
      if (value > height) height = value;
    }
    return height;
  }

  generateHills(): void {
    this.hills = [];
    for (let placed = 0, tries = 0; placed < 5 && tries < 300; tries++) {
      const hill: Hill = {
        x: (Math.random() - 0.5) * 34,
        z: (Math.random() - 0.5) * 34,
        r: 4.5 + Math.random() * 2.5,
        h: 2.2 + Math.random() * 1.1,
      };
      if (Math.hypot(hill.x, hill.z) < hill.r + 3) continue;
      if (this.hills.some((o) => Math.hypot(o.x - hill.x, o.z - hill.z) < o.r + hill.r - 1)) continue;
      this.hills.push(hill);
      placed++;
    }
  }

  /** Recalcula vértices, colores y elevación normalizada. */
  rebuild(): void {
    const position = this.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const h = this.heightAt(position.getX(i), position.getZ(i));
      position.setY(i, h);
      this.tmpColor.copy(this.groundColor).lerp(this.hillColor, Math.min(1, (h / HILL_MAX) * 1.4));
      this.colors[i * 3] = this.tmpColor.r;
      this.colors[i * 3 + 1] = this.tmpColor.g;
      this.colors[i * 3 + 2] = this.tmpColor.b;
    }
    position.needsUpdate = true;
    this.colorAttribute.needsUpdate = true;
    this.geometry.computeVertexNormals();
    this.geometry.computeBoundingSphere();
    this.geometry.computeBoundingBox();

    for (let i = 0; i < N * N; i++) {
      const x = (i % N - HALF + 0.5) * CELL;
      const z = (((i / N) | 0) - HALF + 0.5) * CELL;
      this.elevation[i] = this.heightAt(x, z) / HILL_MAX;
    }
  }
}
