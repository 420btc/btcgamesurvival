import * as THREE from 'three';

const MAX_PARTICLES = 500;

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  gravity: number;
}

interface Tracer {
  line: THREE.Line;
  material: THREE.LineBasicMaterial;
  life: number;
  maxLife: number;
}

/**
 * Partículas instanciadas y trazadoras de bala.
 * Todo reutiliza un pool fijo: sin crear objetos por frame.
 */
export class Effects {
  readonly mesh: THREE.InstancedMesh;

  private readonly particles: Particle[] = [];
  private readonly tracers: Tracer[] = [];
  private readonly dummy = new THREE.Object3D();
  private readonly color = new THREE.Color();

  constructor(private readonly scene: THREE.Scene) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 1, depthWrite: false });
    this.mesh = new THREE.InstancedMesh(geometry, material, MAX_PARTICLES);
    this.mesh.frustumCulled = false;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 0.1,
        gravity: 9,
      });
      this.dummy.position.set(0, -999, 0);
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.mesh.setColorAt(i, this.color.setHex(0xffffff));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    scene.add(this.mesh);
  }

  burst(
    x: number,
    y: number,
    z: number,
    color: number,
    count: number,
    speed: number,
    life: number,
    size: number,
    gravity: number,
  ): void {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;

      const theta = Math.random() * Math.PI * 2;
      const up = Math.random() * 2 - 1;
      const radial = Math.sqrt(1 - up * up);
      const v = speed * (0.4 + Math.random() * 0.8);

      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = Math.cos(theta) * radial * v;
      p.vy = up * v * 0.7 + speed * 0.25;
      p.vz = Math.sin(theta) * radial * v;
      p.maxLife = life * (0.6 + Math.random() * 0.8);
      p.life = p.maxLife;
      p.size = size * (0.7 + Math.random() * 0.6);
      p.gravity = gravity;

      this.mesh.setColorAt(i, this.color.setHex(color));
      spawned++;
    }
    if (spawned > 0 && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  tracer(from: THREE.Vector3, to: THREE.Vector3, color = 0xffe08a): void {
    const geometry = new THREE.BufferGeometry().setFromPoints([from, to]);
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false });
    const line = new THREE.Line(geometry, material);
    this.scene.add(line);
    this.tracers.push({ line, material, life: 0.07, maxLife: 0.07 });
  }

  update(dt: number): void {
    let matrixDirty = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this.dummy.position.set(0, -999, 0);
        this.dummy.scale.setScalar(0);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this.dummy.matrix);
        matrixDirty = true;
        continue;
      }

      p.vy -= p.gravity * dt;
      const damp = Math.exp(-1.5 * dt);
      p.vx *= damp;
      p.vz *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const k = p.life / p.maxLife;
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.scale.setScalar(p.size * (0.3 + 0.7 * k));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      matrixDirty = true;
    }
    if (matrixDirty) this.mesh.instanceMatrix.needsUpdate = true;

    for (let k = this.tracers.length - 1; k >= 0; k--) {
      const tracer = this.tracers[k];
      tracer.life -= dt;
      if (tracer.life <= 0) {
        this.scene.remove(tracer.line);
        tracer.line.geometry.dispose();
        tracer.material.dispose();
        this.tracers.splice(k, 1);
        continue;
      }
      tracer.material.opacity = 0.9 * (tracer.life / tracer.maxLife);
    }
  }

  reset(): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.active = false;
      this.dummy.position.set(0, -999, 0);
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;

    for (const tracer of this.tracers) {
      this.scene.remove(tracer.line);
      tracer.line.geometry.dispose();
      tracer.material.dispose();
    }
    this.tracers.length = 0;
  }
}
