export class InteractionPrompt {
  private el: HTMLElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.style.cssText = `
      position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
      background: rgba(10,6,8,0.7); color: #ffd580;
      padding: 8px 20px; border-radius: 20px; font-size: .9rem;
      pointer-events: none; display: none; letter-spacing: .04em;
      border: 1px solid #5a3a1a;
    `;
    document.getElementById('app')!.appendChild(this.el);
  }

  show(text: string): void {
    this.el.textContent = text;
    this.el.style.display = 'block';
  }

  hide(): void {
    this.el.style.display = 'none';
  }
}
