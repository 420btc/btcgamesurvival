import * as THREE from 'three';
import {
  LEVELS,
  MAX_TREES,
  N,
  PALETTES,
  isDarkTheme,
  type LevelConfig,
  type Palette,
} from './config';
import { Terrain } from './terrain';
import { Grid, WALL, type CellPoint } from './grid';
import { Boy } from './player';
import { Zombies, type Zombie } from './zombies';
import { Walls } from './walls';
import { Trees } from './trees';
import { Pickups, type Pickup } from './pickups';
import { Weapons } from './weapons';
import { Effects } from './effects';
import { Hud, formatTime, type HudState } from './hud';

interface DragState {
  start: CellPoint;
  last: CellPoint;
  cells: number[];
  set: Set<number>;
  erase: boolean;
  straight: boolean;
}

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Falta el elemento #${id}`);
  return element as T;
}

export class Game {
  private readonly palette: Palette;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly terrain: Terrain;
  private readonly grid: Grid;
  private readonly effects: Effects;
  private readonly walls: Walls;
  private readonly trees: Trees;
  private readonly zombies: Zombies;
  private readonly pickups: Pickups;
  private readonly weapons: Weapons;
  private readonly boy: Boy;
  private readonly hud = new Hud();

  private cfg: LevelConfig = LEVELS[1];
  private level = 1;
  private wood = 0;
  private food = 0;
  private kills = 0;
  private time = 0;
  private over = true;
  private paused = false;
  private mode = 0;
  private spawnTimer = 0;
  private treeTimer = 0;
  private flowTimer = 0;
  private hudTimer = 0;
  private last = performance.now();
  private drag: DragState | null = null;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly projected = new THREE.Vector3();

  constructor(container: HTMLElement) {
    this.palette = isDarkTheme() ? PALETTES.dark : PALETTES.light;

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setClearColor(this.palette.bg);
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -150, 300);
    this.camera.position.set(30, 30, 30);
    this.camera.lookAt(0, 0, 0);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.68));
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(8, 20, 5);
    this.scene.add(sun);

    this.terrain = new Terrain(this.palette);
    this.scene.add(this.terrain.group);
    this.grid = new Grid(this.terrain);

    this.effects = new Effects(this.scene);

    this.walls = new Walls(this.grid, this.terrain, this.palette);
    this.scene.add(this.walls.group);
    this.trees = new Trees(this.grid, this.terrain, this.palette);
    this.scene.add(this.trees.group);
    this.zombies = new Zombies(this.grid, this.terrain, this.walls, this.palette);
    this.scene.add(this.zombies.group);
    this.pickups = new Pickups(this.terrain, this.palette);
    this.scene.add(this.pickups.group);
    this.weapons = new Weapons(this.terrain, this.effects, this.palette);
    this.scene.add(this.weapons.group);

    this.boy = new Boy(
      {
        grid: this.grid,
        terrain: this.terrain,
        zombies: this.zombies.list,
        harvest: (cell) => this.trees.harvest(cell),
        onHarvest: (cell) => this.onHarvest(cell),
      },
      this.palette,
    );
    this.scene.add(this.boy.mesh);

    this.bindUi();
    this.bindInput();
    this.resize();
    addEventListener('resize', () => this.resize());

    this.reset(1);
    this.over = true;
    this.hud.showMenu('Muros', 'Protege al chico de los zombis. Elige dificultad:', '');
    this.hud.update(this.hudState());

    requestAnimationFrame(this.loop);
  }

  private reset(level: number): void {
    this.cfg = LEVELS[level];
    this.level = level;

    this.grid.reset();
    this.walls.reset();
    this.trees.reset();
    this.zombies.reset();
    this.pickups.reset();
    this.weapons.reset();
    this.effects.reset();

    this.terrain.generateHills();
    this.terrain.rebuild();
    this.boy.reset();

    this.wood = this.cfg.wood;
    this.food = 1;
    this.kills = 0;
    this.time = 0;
    this.over = false;
    this.paused = false;
    this.spawnTimer = 4;
    this.treeTimer = 0;
    this.flowTimer = 0;
    this.hudTimer = 0;
    this.grid.dirty = true;
    this.drag = null;
    this.walls.hidePreview();

    for (let i = 0; i < MAX_TREES; i++) this.trees.addRandom();

    this.hud.hideMenus();
    this.hud.setPaused(false);
    this.hud.setMode(this.mode);
    this.hud.showHelp();
    this.hud.update(this.hudState());
  }

  private step(dt: number): void {
    this.time += dt;

    this.boy.hunger = Math.max(
      0,
      this.boy.hunger - dt * this.cfg.hunger * (1 + Math.min(0.6, this.time / 300)),
    );
    if (this.boy.hunger <= 0) this.boy.hp -= 3 * dt;
    else if (this.boy.hunger > 50) this.boy.hp = Math.min(100, this.boy.hp + 2 * dt);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.zombies.spawn(this.cfg, this.time);
      this.spawnTimer =
        Math.max(this.cfg.minInterval, this.cfg.spawnStart - this.time * this.cfg.spawnRate) *
        (0.7 + Math.random() * 0.6);
    }

    this.treeTimer -= dt;
    if (this.treeTimer <= 0) {
      this.treeTimer = 3;
      if (this.trees.count < MAX_TREES) this.trees.addRandom();
    }

    this.flowTimer -= dt;
    if (this.flowTimer <= 0 || (this.grid.dirty && this.flowTimer < 0.15)) {
      this.grid.computeFlow(this.boy.x, this.boy.z);
      this.flowTimer = 0.35;
      this.grid.dirty = false;
    }

    this.boy.hurt = Math.max(0, this.boy.hurt - dt);
    this.boy.material.emissive.setHex(this.boy.hurt > 0 ? 0xaa2222 : 0x000000);

    this.boy.update(dt, this.time);
    this.boy.syncMesh();

    this.zombies.update(dt, this.time, this.cfg, this.boy, (zombie) => this.onZombieKilled(zombie));
    this.weapons.update(dt, this.zombies.list, (zombie, amount, impulseX, impulseZ) =>
      this.zombies.damage(zombie, amount, impulseX, impulseZ),
    );
    this.pickups.update(dt, this.time);
    this.walls.update(dt);
    this.trees.update(dt);
    this.effects.update(dt);

    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.1;
      this.hud.update(this.hudState());
    }

    if (this.boy.hp <= 0) this.gameOver();
  }

  private readonly loop = (now: number): void => {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.over && !this.paused) this.step(dt);
    this.renderer.render(this.scene, this.camera);
  };

  private resize(): void {
    const width = innerWidth;
    const height = innerHeight;
    const aspect = width / height;
    let halfWidth = 29.5;
    let halfHeight = halfWidth / aspect;
    if (halfHeight < 19) {
      halfHeight = 19;
      halfWidth = halfHeight * aspect;
    }
    this.camera.left = -halfWidth;
    this.camera.right = halfWidth;
    this.camera.top = halfHeight;
    this.camera.bottom = -halfHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private hudState(): HudState {
    return {
      hp: this.boy.hp,
      hunger: this.boy.hunger,
      wood: this.wood,
      sticks: this.weapons.sticks,
      food: this.food,
      kills: this.kills,
      time: this.time,
      ammo: this.weapons.ammo,
      weapon: this.weapons.active,
      reloading: this.weapons.reload > 0,
    };
  }

  private onHarvest(cell: number): void {
    const grid = this.grid;
    this.wood += 4;
    this.weapons.sticks += 2;
    const x = grid.centerX(cell);
    const z = grid.centerZ(cell);
    this.effects.burst(x, this.terrain.heightAt(x, z) + 0.8, z, this.palette.trees[2], 8, 1.6, 0.5, 0.06, 8);
  }

  private onZombieKilled(zombie: Zombie): void {
    this.kills++;
    const y = this.terrain.heightAt(zombie.x, zombie.z) + 0.7;
    this.effects.burst(zombie.x, y, zombie.z, this.palette.blood, 14, 2.6, 0.55, 0.09, 10);
    if (Math.random() < 0.8) this.pickups.dropFood(zombie.x, zombie.z);
    if (Math.random() < 0.2) this.pickups.dropFood(zombie.x + 0.3, zombie.z + 0.2);
    if (Math.random() < 0.18) this.pickups.dropAmmo(zombie.x - 0.2, zombie.z - 0.1);
  }

  private feed(): void {
    if (this.over || this.paused || this.food < 1 || this.boy.hunger > 98) return;
    this.food--;
    this.boy.hunger = Math.min(100, this.boy.hunger + 35);
    this.boy.hp = Math.min(100, this.boy.hp + 8);
    this.hud.update(this.hudState());
  }

  private setPause(value: boolean): void {
    if (this.over) return;
    this.paused = value;
    this.hud.setPaused(value);
  }

  private toggleWeapon(): void {
    this.weapons.active = this.weapons.active === 'sticks' ? 'pistol' : 'sticks';
    this.hud.update(this.hudState());
  }

  private gameOver(): void {
    this.over = true;
    let best = 0;
    try {
      best = Math.max(+(localStorage.getItem(`muros-best${this.level}`) ?? 0), this.time);
      localStorage.setItem(`muros-best${this.level}`, String(best));
    } catch {
      best = this.time;
    }
    this.hud.showMenu(
      'Han podido con él',
      `Sobrevivió ${formatTime(this.time)} · ${this.kills} zombis abatidos`,
      `Mejor marca en este nivel: ${formatTime(best)}`,
    );
  }

  private bindUi(): void {
    byId('feed').addEventListener('click', () => this.feed());
    byId('mode').addEventListener('click', () => {
      this.mode = (this.mode + 1) % 3;
      this.hud.setMode(this.mode);
    });
    byId('weapon').addEventListener('click', () => this.toggleWeapon());
    byId('pause').addEventListener('click', () => this.setPause(!this.paused));
    byId('resume').addEventListener('click', () => this.setPause(false));
    byId('restart').addEventListener('click', () => {
      this.paused = false;
      this.hud.setPaused(false);
      this.over = true;
      this.hud.showMenu('Muros', 'Elige dificultad:', '');
    });

    document.querySelectorAll<HTMLButtonElement>('.lv button[data-l]').forEach((button) => {
      button.addEventListener('click', () => {
        this.reset(Number(button.dataset.l));
      });
    });

    addEventListener('keydown', this.onKeyDown);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.setPause(true);
    });
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const key = event.key.toLowerCase();
    if (key === 'f') this.feed();
    if (key === 'p' || event.key === 'Escape') this.setPause(!this.paused);
    if (key === 'r') this.weapons.startReload();
    if (key === '1') {
      this.weapons.active = 'sticks';
      this.hud.update(this.hudState());
    }
    if (key === '2') {
      this.weapons.active = 'pistol';
      this.hud.update(this.hudState());
    }
  };

  private bindInput(): void {
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerCancel);
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (this.over || this.paused) return;
    this.renderer.domElement.setPointerCapture(event.pointerId);

    const radius = Math.max(26, innerHeight * 0.045);
    const zombie = this.nearestZombie(event, radius);
    if (zombie) {
      this.attackZombie(zombie);
      return;
    }

    const pickup = this.nearestPickup(event, radius);
    if (pickup) {
      if (pickup.kind === 'food') this.food++;
      else this.weapons.addAmmo(8);
      this.pickups.remove(pickup);
      this.hud.update(this.hudState());
      return;
    }

    const boyGround = this.terrain.heightAt(this.boy.x, this.boy.z);
    if (this.near(event, this.boy.x, boyGround + 0.6, this.boy.z, radius)) {
      this.feed();
      return;
    }

    const point = this.terrainPoint(event);
    if (!point) return;

    if (this.mode === 2) {
      this.weapons.throwStick(this.boy, point.x, point.z);
      this.hud.update(this.hudState());
      return;
    }

    const start: CellPoint = { x: this.grid.clamp(point.x), y: this.grid.clamp(point.z) };
    const cell = start.x + start.y * N;
    this.drag = {
      start,
      last: start,
      cells: [cell],
      set: new Set([cell]),
      erase: this.grid.cells[cell] === WALL,
      straight: this.mode === 1 || event.shiftKey,
    };
    this.refreshPreview();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.drag) return;
    const point = this.terrainPoint(event);
    if (!point) return;

    const cell: CellPoint = { x: this.grid.clamp(point.x), y: this.grid.clamp(point.z) };
    if (this.drag.straight) {
      this.drag.cells = this.grid.line(this.drag.start, cell);
    } else if (cell.x !== this.drag.last.x || cell.y !== this.drag.last.y) {
      for (const i of this.grid.line(this.drag.last, cell)) {
        if (!this.drag.set.has(i)) {
          this.drag.set.add(i);
          this.drag.cells.push(i);
        }
      }
      this.drag.last = cell;
    }
    this.refreshPreview();
  };

  private readonly onPointerUp = (): void => {
    if (!this.drag) return;
    const drag = this.drag;
    if (drag.erase) {
      for (const i of drag.cells) {
        if (this.grid.cells[i] === WALL) {
          this.walls.remove(i);
          this.wood++;
        }
      }
    } else {
      this.build(drag.cells);
    }
    this.drag = null;
    this.walls.hidePreview();
    this.hud.update(this.hudState());
  };

  private readonly onPointerCancel = (): void => {
    this.drag = null;
    this.walls.hidePreview();
  };

  private build(cells: number[]): void {
    const boyCell = this.grid.index(this.boy.x, this.boy.z);
    for (const i of cells) {
      if (this.grid.cells[i] || i === boyCell || this.wood < 1) continue;
      this.wood--;
      this.walls.add(i);
    }
  }

  private refreshPreview(): void {
    if (!this.drag) return;
    const boyCell = this.grid.index(this.boy.x, this.boy.z);
    this.walls.preview(this.drag.cells, this.drag.erase, this.wood, boyCell);
  }

  private attackZombie(zombie: Zombie): void {
    const damage = (target: Zombie, amount: number, impulseX: number, impulseZ: number): void =>
      this.zombies.damage(target, amount, impulseX, impulseZ);

    if (this.weapons.active === 'pistol') this.weapons.shoot(this.boy, zombie, damage);
    else this.weapons.throwStick(this.boy, zombie.x, zombie.z);

    this.hud.update(this.hudState());
  }

  private terrainPoint(event: PointerEvent): THREE.Vector3 | null {
    this.pointer.set((event.clientX / innerWidth) * 2 - 1, -(event.clientY / innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObject(this.terrain.mesh)[0];
    return hit ? hit.point : null;
  }

  private near(event: PointerEvent, x: number, y: number, z: number, radius: number): boolean {
    this.projected.set(x, y, z).project(this.camera);
    const screenX = ((this.projected.x + 1) / 2) * innerWidth;
    const screenY = ((1 - this.projected.y) / 2) * innerHeight;
    return Math.hypot(screenX - event.clientX, screenY - event.clientY) < radius;
  }

  private nearestZombie(event: PointerEvent, radius: number): Zombie | null {
    let best: Zombie | null = null;
    let bestDistance = Infinity;
    for (const zombie of this.zombies.list) {
      if (zombie.dead) continue;
      const ground = this.terrain.heightAt(zombie.x, zombie.z);
      if (!this.near(event, zombie.x, ground + 0.6, zombie.z, radius)) continue;
      const distance = Math.hypot(zombie.x - this.boy.x, zombie.z - this.boy.z);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = zombie;
      }
    }
    return best;
  }

  private nearestPickup(event: PointerEvent, radius: number): Pickup | null {
    for (const pickup of this.pickups.list) {
      const ground = this.terrain.heightAt(pickup.x, pickup.z) + 0.3;
      if (this.near(event, pickup.x, ground, pickup.z, radius)) return pickup;
    }
    return null;
  }
}
