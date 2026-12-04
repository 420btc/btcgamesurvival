import * as THREE from 'three';
import type { Palette } from './config';
import type { Terrain } from './terrain';
import type { Effects } from './effects';
import type { Zombie } from './zombies';
import type { Boy } from './player';

export type WeaponKind = 'sticks' | 'pistol';
export type FireResult = 'fired' | 'cooldown' | 'reloading' | 'empty';

const MAX_AMMO = 30;
const RELOAD_TIME = 1.35;
const MAX_STICKS_FLIGHT = 10; // alcance del palo

export type DamageFn = (zombie: Zombie, amount: number, impulseX: number, impulseZ: number) => void;

interface StickFlight {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  flying: boolean;
  hit: Set<Zombie>;
  life: number;
  spin: number;
  heading: number;
}

/**
 * Armas del jugador:
 * - Palos: vuelo balístico, atraviesan zombis y golpean en área al caer.
 * - Pistola: hitscan con trazadora, munición y recarga.
 */
export class Weapons {
  readonly group = new THREE.Group();
  active: WeaponKind = 'sticks';
  sticks = 6;
  ammo = 24;
  reload = 0;

  private stickCooldown = 0;
  private shotCooldown = 0;
  private readonly flights: StickFlight[] = [];
  private readonly stickGeometry: THREE.CylinderGeometry;
  private readonly stickMaterial: THREE.MeshPhongMaterial;

  constructor(
    private readonly terrain: Terrain,
    private readonly effects: Effects,
    private readonly palette: Palette,
  ) {
    this.stickGeometry = new THREE.CylinderGeometry(0.045, 0.045, 0.75, 6).rotateZ(Math.PI / 2);
    this.stickMaterial = new THREE.MeshPhongMaterial({
      color: 0x9a6a3c,
      flatShading: true,
      shininess: 0,
      specular: 0x000000,
    });
  }

  reset(): void {
    for (const flight of this.flights) this.group.remove(flight.mesh);
    this.flights.length = 0;
    this.active = 'sticks';
    this.sticks = 6;
    this.ammo = 24;
    this.reload = 0;
    this.stickCooldown = 0;
    this.shotCooldown = 0;
  }

  addAmmo(amount: number): void {
    this.ammo = Math.min(MAX_AMMO, this.ammo + amount);
  }

  startReload(): void {
    if (this.reload <= 0 && this.ammo < MAX_AMMO) this.reload = RELOAD_TIME;
  }

  throwStick(boy: Boy, targetX: number, targetZ: number): boolean {
    if (this.sticks < 1 || this.stickCooldown > 0) return false;

    let dx = targetX - boy.x;
    let dz = targetZ - boy.z;
    let distance = Math.hypot(dx, dz);
    if (distance < 0.3) {
      dx = 1;
      dz = 0;
      distance = 1;
    }

    const range = Math.min(distance, MAX_STICKS_FLIGHT);
    const nx = dx / distance;
    const nz = dz / distance;
    const tx = boy.x + nx * range;
    const tz = boy.z + nz * range;
    const y0 = this.terrain.heightAt(boy.x, boy.z) + 1;
    const ty = this.terrain.heightAt(tx, tz) + 0.1;
    const flightTime = Math.max(0.3, range / 13);

    const mesh = new THREE.Mesh(this.stickGeometry, this.stickMaterial);
    this.group.add(mesh);
    this.flights.push({
      mesh,
      x: boy.x,
      y: y0,
      z: boy.z,
      vx: (nx * range) / flightTime,
      vy: (ty - y0 + 12 * flightTime * flightTime) / flightTime,
      vz: (nz * range) / flightTime,
      flying: true,
      hit: new Set<Zombie>(),
      life: 0,
      spin: 0,
      heading: -Math.atan2(nz, nx),
    });

    this.sticks--;
    this.stickCooldown = 0.3;
    boy.mesh.rotation.y = Math.atan2(nx, nz);
    return true;
  }

  shoot(boy: Boy, target: Zombie, damage: DamageFn): FireResult {
    if (this.reload > 0) return 'reloading';
    if (this.shotCooldown > 0) return 'cooldown';
    if (this.ammo < 1) {
      this.startReload();
      return 'empty';
    }

    this.ammo--;
    this.shotCooldown = 0.2;

    const from = new THREE.Vector3(boy.x, this.terrain.heightAt(boy.x, boy.z) + 0.95, boy.z);
    const to = new THREE.Vector3(
      target.x,
      this.terrain.heightAt(target.x, target.z) + 0.75,
      target.z,
    );
    this.effects.tracer(from, to);
    this.effects.burst(from.x, from.y, from.z, this.palette.flash, 5, 2.4, 0.16, 0.055, 4);
    this.effects.burst(to.x, to.y, to.z, this.palette.blood, 8, 1.8, 0.32, 0.06, 8);

    const dx = target.x - boy.x;
    const dz = target.z - boy.z;
    const length = Math.hypot(dx, dz) || 1;
    damage(target, 2, (dx / length) * 1.5, (dz / length) * 1.5);
    boy.mesh.rotation.y = Math.atan2(dx, dz);

    if (this.ammo === 0) this.startReload();
    return 'fired';
  }

  update(dt: number, zombies: Zombie[], damage: DamageFn): void {
    this.stickCooldown = Math.max(0, this.stickCooldown - dt);
    this.shotCooldown = Math.max(0, this.shotCooldown - dt);

    if (this.reload > 0) {
      this.reload -= dt;
      if (this.reload <= 0) {
        this.reload = 0;
        this.ammo = MAX_AMMO;
      }
    }

    for (let k = this.flights.length - 1; k >= 0; k--) {
      const stick = this.flights[k];

      if (stick.flying) {
        stick.vy -= 24 * dt;
        stick.x += stick.vx * dt;
        stick.y += stick.vy * dt;
        stick.z += stick.vz * dt;
        stick.spin += dt * 18;

        const speed = Math.hypot(stick.vx, stick.vz) || 1;
        for (const zombie of zombies) {
          const ground = this.terrain.heightAt(zombie.x, zombie.z);
          if (
            !zombie.dead &&
            !stick.hit.has(zombie) &&
            Math.hypot(zombie.x - stick.x, zombie.z - stick.z) < 0.6 &&
            stick.y < ground + 1.6
          ) {
            stick.hit.add(zombie);
            damage(zombie, 1, (stick.vx / speed) * 6, (stick.vz / speed) * 6);
            this.effects.burst(zombie.x, ground + 0.7, zombie.z, this.palette.blood, 4, 1.6, 0.3, 0.06, 9);
          }
        }

        const ground = this.terrain.heightAt(stick.x, stick.z) + 0.1;
        if (stick.y <= ground && stick.vy < 0) {
          stick.y = ground;
          stick.flying = false;
          stick.vx *= 0.4;
          stick.vz *= 0.4;
          stick.spin = 0;

          for (const zombie of zombies) {
            const dx = zombie.x - stick.x;
            const dz = zombie.z - stick.z;
            const distance = Math.hypot(dx, dz) || 1;
            if (!zombie.dead && !stick.hit.has(zombie) && distance < 1.3) {
              stick.hit.add(zombie);
              damage(zombie, 1, (dx / distance) * 7, (dz / distance) * 7);
            }
          }
          this.effects.burst(stick.x, ground, stick.z, this.palette.dust, 9, 2.2, 0.45, 0.07, 10);
        }

        stick.mesh.rotation.set(0, stick.heading, stick.spin);
      } else {
        const damping = Math.exp(-4 * dt);
        stick.vx *= damping;
        stick.vz *= damping;
        stick.x += stick.vx * dt;
        stick.z += stick.vz * dt;
        stick.y = this.terrain.heightAt(stick.x, stick.z) + 0.06;
        stick.life += dt;

        for (const zombie of zombies) {
          if (!zombie.dead && !stick.hit.has(zombie) && Math.hypot(zombie.x - stick.x, zombie.z - stick.z) < 0.55) {
            stick.hit.add(zombie);
            damage(zombie, 1, stick.vx * 1.2, stick.vz * 1.2);
          }
        }

        stick.mesh.rotation.set(0, stick.heading, 0);
        if (stick.life > 0.9) {
          this.group.remove(stick.mesh);
          this.flights.splice(k, 1);
          continue;
        }
      }

      stick.mesh.position.set(stick.x, stick.y, stick.z);
    }
  }
}
