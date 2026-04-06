export abstract class Overlay {
  protected el: HTMLElement;
  private isVisible = false;

  constructor(id: string) {
    this.el = document.createElement('div');
    this.el.id = id;
    this.el.style.cssText = `
      display: none; position: fixed; inset: 0;
      background: rgba(10,6,8,0.82); backdrop-filter: blur(6px);
      z-index: 100; overflow-y: auto;
      justify-content: center; align-items: flex-start; padding: 60px 20px;
    `;
    document.getElementById('app')!.appendChild(this.el);

    // Close on backdrop click
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.hide();
    });

    // Close on Escape
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.isVisible) this.hide();
    });

    this.el.innerHTML = this.render();
    this.el.querySelector('.overlay-close')?.addEventListener('click', () => this.hide());
  }

  protected abstract render(): string;

  show(): void {
    this.el.style.display = 'flex';
    this.isVisible = true;
  }

  hide(): void {
    this.el.style.display = 'none';
    this.isVisible = false;
  }

  get visible(): boolean {
    return this.isVisible;
  }
}

export function overlayCard(content: string): string {
  return `
    <div style="
      background: #1a1008; border: 1px solid #5a3a1a; border-radius: 12px;
      max-width: 720px; width: 100%; padding: 40px; position: relative;
      color: #f0dfc0; font-family: system-ui, sans-serif; line-height: 1.6;
    ">
      <button class="overlay-close" style="
        position: absolute; top: 16px; right: 20px;
        background: none; border: none; color: #f0dfc0;
        font-size: 1.4rem; cursor: pointer; line-height: 1;
      ">✕</button>
      ${content}
    </div>
  `;
}
