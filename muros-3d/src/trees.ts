import * as THREE from 'three';
import { HALF, N, type Palette } from './config';
import { EMPTY, TREE, type Grid } from './grid';
import { Terrain } from './terrain';

interface Tree {
  mesh: THREE.Group;
  pop: number;
  left: number;
}

export class Trees {
  readonly group = new THREE.Group();
  count = 0;

  private readonly trees: (Tree | null)[] = new Array(N * N).fill(null);
  private readonly animated: Tree[] = [];
  private readonly trunkGeometry: THREE.CylinderGeometry;
  private readonly coneGeometries: [THREE.ConeGeometry, THREE.ConeGeometry, THREE.ConeGeometry];
  private readonly ballGeometry: THREE.IcosahedronGeometry;
  private readonly shadowGeometry: THREE.CircleGeometry;
  private readonly trunkMaterial: THREE.MeshPhongMaterial;
  private readonly leafMaterials: [THREE.MeshPhongMaterial, THREE.MeshPhongMaterial, THREE.MeshPhongMaterial];
  private readonly shadowMaterial: THREE.MeshBasicMaterial;

  constructor(
    private readonly grid: Grid,
    private readonly terrain: Terrain,
    palette: Palette,
  ) {
    this.trunkGeometry = new THREE.CylinderGeometry(0.06, 0.1, 0.5, 7).translate(0, 0.25, 0);
    this.coneGeometries = [
      new THREE.ConeGeometry(0.5, 0.7, 7).translate(0, 0.7, 0),
      new THREE.ConeGeometry(0.4, 0.65, 7).translate(0, 1.1, 0),
      new THREE.ConeGeometry(0.28, 0.6, 7).translate(0, 1.5, 0),
    ];
    this.ballGeometry = new THREE.IcosahedronGeometry(0.42, 0);
    this.shadowGeometry = new THREE.CircleGeometry(0.55, 14).rotateX(-Math.PI / 2).translate(0, 0.04, 0);

    const material = (color: number) =>
      new THREE.MeshPhongMaterial({ color, flatShading: true, shininess: 0, specular: 0x000000 });
    this.trunkMaterial = material(0x7a4e2d);
    this.leafMaterials = [material(palette.trees[0]), material(palette.trees[1]), material(palette.trees[2])];
    this.shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16 });
  }

  /** Añade un árbol en una celda libre cercana al centro. */
  addRandom(): boolean {
    for (let k = 0; k < 40; k++) {
      const cx = HALF - 30 + ((Math.random() * 60) | 0);
      const cz = HALF - 30 + ((Math.random() * 60) | 0);
      const i = cx + cz * N;
      if (this.grid.cells[i]) continue;
      if (Math.abs(cx - HALF) < 5 && Math.abs(cz - HALF) < 5) continue;

      const mesh = this.createMesh();
      const x = this.grid.centerX(i);
      const z = this.grid.centerZ(i);
      mesh.position.set(x, this.terrain.heightAt(x, z), z);
      mesh.scale.setScalar(0.01);
      this.group.add(mesh);

      this.grid.cells[i] = TREE;
      this.grid.dirty = true;
      this.count++;

      const tree: Tree = { mesh, pop: 0, left: 3 };
      this.trees[i] = tree;
      this.animated.push(tree);
      return true;
    }
    return false;
  }

  /** Tala parcial. Devuelve true si el chico pudo recoger recursos. */
  harvest(i: number): boolean {
    const tree = this.trees[i];
    if (!tree || this.grid.cells[i] !== TREE) return false;
    tree.left--;
    this.grid.dirty = true;
    if (tree.left <= 0) {
      this.group.remove(tree.mesh);
      this.grid.cells[i] = EMPTY;
      this.trees[i] = null;
      this.count--;
    } else {
      tree.mesh.scale.setScalar(0.65 + 0.12 * tree.left);
    }
    return true;
  }

  update(dt: number): void {
    for (let k = this.animated.length - 1; k >= 0; k--) {
      const tree = this.animated[k];
      if (!tree.mesh.parent) {
        this.animated.splice(k, 1);
        continue;
      }
      tree.pop += dt * 4;
      const u = Math.min(1, tree.pop) - 1;
      tree.mesh.scale.setScalar(1 + 2.7 * u * u * u + 1.7 * u * u);
      if (tree.pop >= 1) {
        tree.mesh.scale.setScalar(0.65 + 0.12 * tree.left);
        this.animated.splice(k, 1);
      }
    }
  }

  reset(): void {
    for (let i = 0; i < this.trees.length; i++) {
      const tree = this.trees[i];
      if (tree) this.group.remove(tree.mesh);
      this.trees[i] = null;
    }
    this.animated.length = 0;
    this.count = 0;
  }

  private createMesh(): THREE.Group {
    const mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(this.shadowGeometry, this.shadowMaterial));
    mesh.add(new THREE.Mesh(this.trunkGeometry, this.trunkMaterial));

    if (Math.random() < 0.65) {
      mesh.add(
        new THREE.Mesh(this.coneGeometries[0], this.leafMaterials[0]),
        new THREE.Mesh(this.coneGeometries[1], this.leafMaterials[1]),
        new THREE.Mesh(this.coneGeometries[2], this.leafMaterials[2]),
      );
    } else {
      const blobs: Array<[number, number, number, number, number]> = [
        [0, 0.85, 0, 1, 0],
        [0.22, 0.7, 0.1, 0.75, 1],
        [-0.2, 0.65, -0.12, 0.7, 0],
        [0, 1.2, 0, 0.65, 2],
      ];
      for (const [x, y, z, scale, color] of blobs) {
        const ball = new THREE.Mesh(this.ballGeometry, this.leafMaterials[color]);
        ball.position.set(x, y, z);
        ball.scale.setScalar(scale);
        mesh.add(ball);
      }
    }

    mesh.rotation.y = Math.random() * 6;
    return mesh;
  }
}
