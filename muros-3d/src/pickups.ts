import * as THREE from 'three';
import type { Palette } from './config';
import { Terrain } from './terrain';

export type PickupKind = 'food' | 'ammo';

export interface Pickup {
  kind: PickupKind;
  mesh: THREE.Mesh;
  x: number;
  z: number;
  life: number;
  phase: number;
}

/** Objetos recogibles: manzanas (comida) y cajas de munición. */
export class Pickups {
  readonly group = new THREE.Group();
  readonly list: Pickup[] = [];

  private readonly appleGeometry = new THREE.SphereGeometry(0.17, 10, 8);
  private readonly ammoGeometry = new THREE.BoxGeometry(0.3, 0.22, 0.2);
  private readonly foodMaterial: THREE.MeshLambertMaterial;
  private readonly ammoMaterial: THREE.MeshLambertMaterial;

  constructor(
    private readonly terrain: Terrain,
    palette: Palette,
  ) {
    this.foodMaterial = new THREE.MeshLambertMaterial({ color: palette.food });
    this.ammoMaterial = new THREE.MeshLambertMaterial({ color: palette.ammo });
  }

  dropFood(x: number, z: number): void {
    this.add('food', x, z);
  }

  dropAmmo(x: number, z: number): void {
    this.add('ammo', x, z);
  }

  update(dt: number, time: number): void {
    for (let k = this.list.length - 1; k >= 0; k--) {
      const pickup = this.list[k];
      pickup.life -= dt;
      const base = this.terrain.heightAt(pickup.x, pickup.z) + (pickup.kind === 'ammo' ? 0.2 : 0.25);
      pickup.mesh.position.set(pickup.x, base + 0.08 * Math.sin(time * 5 + pickup.phase), pickup.z);
      pickup.mesh.visible = pickup.life > 5 || ((pickup.life * 6) | 0) % 2 === 0;
      if (pickup.life <= 0) this.remove(pickup);
    }
  }

  remove(pickup: Pickup): void {
    const index = this.list.indexOf(pickup);
    if (index >= 0) this.list.splice(index, 1);
    this.group.remove(pickup.mesh);
  }

  reset(): void {
    for (const pickup of this.list) this.group.remove(pickup.mesh);
    this.list.length = 0;
  }

  private add(kind: PickupKind, x: number, z: number): void {
    const mesh = new THREE.Mesh(
      kind === 'food' ? this.appleGeometry : this.ammoGeometry,
      kind === 'food' ? this.foodMaterial : this.ammoMaterial,
    );
    mesh.position.set(x, this.terrain.heightAt(x, z) + 0.25, z);
    this.group.add(mesh);
    this.list.push({ kind, mesh, x, z, life: 30, phase: Math.random() * 6 });
  }
}
