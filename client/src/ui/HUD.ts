export class HUD {
  private countEl: HTMLElement;

  constructor() {
    this.countEl = document.createElement('div');
    this.countEl.style.cssText = `
      position: fixed; top: 16px; left: 16px; z-index: 50;
      color: #ffd580; font-size: .85rem; font-family: system-ui, sans-serif;
      text-shadow: 0 1px 3px #000; pointer-events: none;
    `;
    this.countEl.textContent = '1 explorer on the asteroid';
    document.getElementById('app')!.appendChild(this.countEl);
  }

  setCount(n: number): void {
    this.countEl.textContent = `${n} explorer${n === 1 ? '' : 's'} on the asteroid`;
  }
}
