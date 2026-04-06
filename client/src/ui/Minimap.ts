export class Minimap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private readonly SIZE = 120;
  private readonly SCALE = 8; // world units → minimap pixels

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.SIZE;
    this.canvas.height = this.SIZE;
    this.canvas.style.cssText = `
      position: fixed; top: 16px; right: 16px; z-index: 50;
      border-radius: 50%; border: 2px solid #5a3a1a;
      background: rgba(10,6,8,.6);
    `;
    this.ctx = this.canvas.getContext('2d')!;
    document.getElementById('app')!.appendChild(this.canvas);
  }

  update(
    localPos: { x: number; z: number },
    remotePosMap: Map<string, { x: number; z: number }>,
  ): void {
    const { ctx, SIZE, SCALE } = this;
    const cx = SIZE / 2;
    const cy = SIZE / 2;

    ctx.clearRect(0, 0, SIZE, SIZE);

    // Asteroid circle
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(181,101,42,0.25)';
    ctx.fill();

    // Remote players
    for (const pos of remotePosMap.values()) {
      const sx = cx + (pos.x / SCALE) * cx;
      const sy = cy + (pos.z / SCALE) * cy;
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd580';
      ctx.fill();
    }

    // Local player
    const lx = cx + (localPos.x / SCALE) * cx;
    const ly = cy + (localPos.z / SCALE) * cy;
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
}
