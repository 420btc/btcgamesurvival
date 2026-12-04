import type { WeaponKind } from './weapons';

export interface HudState {
  hp: number;
  hunger: number;
  wood: number;
  sticks: number;
  food: number;
  kills: number;
  time: number;
  ammo: number;
  weapon: WeaponKind;
  reloading: boolean;
}

const MODE_LABELS = ['✏️ Trazo libre', '📏 Línea recta', '🥢 Lanzar donde toque'];

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Falta el elemento #${id}`);
  return element as T;
}

export function formatTime(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export class Hud {
  private readonly hpBar = byId('hp');
  private readonly hungerBar = byId('hu');
  private readonly wood = byId('wood');
  private readonly sticks = byId('stk');
  private readonly ammo = byId('ammo');
  private readonly food = byId('food');
  private readonly kills = byId('kills');
  private readonly time = byId('time');
  private readonly feedButton = byId<HTMLButtonElement>('feed');
  private readonly weaponButton = byId<HTMLButtonElement>('weapon');
  private readonly modeButton = byId<HTMLButtonElement>('mode');
  private readonly pauseButton = byId<HTMLButtonElement>('pause');
  private readonly overPanel = byId('over');
  private readonly pausePanel = byId('pz');
  private readonly title = byId('ot');
  private readonly result = byId('res');
  private readonly best = byId('best');
  private readonly help = byId('help');
  private helpTimer = 0;

  update(state: HudState): void {
    this.hpBar.style.width = `${Math.max(0, state.hp)}%`;
    this.hungerBar.style.width = `${state.hunger}%`;
    this.wood.textContent = String(state.wood);
    this.sticks.textContent = String(state.sticks);
    this.ammo.textContent = state.reloading ? '…' : String(state.ammo);
    this.food.textContent = String(state.food);
    this.kills.textContent = String(state.kills);
    this.time.textContent = formatTime(state.time);

    this.feedButton.textContent = `🍎 Dar de comer ×${state.food}`;
    this.feedButton.disabled = state.food < 1;
    this.feedButton.className = state.food > 0 && state.hunger < 45 ? 'go' : '';

    if (state.reloading) {
      this.weaponButton.textContent = '🔫 Recargando…';
    } else {
      this.weaponButton.textContent = state.weapon === 'pistol' ? '🔫 Pistola' : '🥢 Palos';
    }
  }

  setMode(mode: number): void {
    this.modeButton.textContent = MODE_LABELS[mode] ?? MODE_LABELS[0];
  }

  setPaused(paused: boolean): void {
    this.pausePanel.style.display = paused ? 'flex' : 'none';
    this.pauseButton.textContent = paused ? '▶ Seguir' : '⏸ Pausa';
  }

  showMenu(title: string, result: string, best: string): void {
    this.title.textContent = title;
    this.result.textContent = result;
    this.best.textContent = best;
    this.overPanel.style.display = 'flex';
    this.pausePanel.style.display = 'none';
  }

  hideMenus(): void {
    this.overPanel.style.display = 'none';
    this.pausePanel.style.display = 'none';
  }

  showHelp(): void {
    this.help.style.opacity = '1';
    clearTimeout(this.helpTimer);
    this.helpTimer = window.setTimeout(() => {
      this.help.style.opacity = '0';
    }, 18000);
  }
}
