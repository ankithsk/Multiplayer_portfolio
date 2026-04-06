import * as THREE from 'three';

const INTERACT_RADIUS = 2.5;

export class Telescope {
  private mesh: THREE.Group;
  private scopeOverlay: HTMLElement;
  private inScope = false;
  private wasEPressed = false;
  private _renderScope?: (delta: number) => void;

  constructor(scene: THREE.Scene) {
    // Placeholder telescope: cylinder body + stand
    this.mesh = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.2, 1.2, 8),
      new THREE.MeshLambertMaterial({ color: 0x5a4020 }),
    );
    body.rotation.z = Math.PI / 4;
    body.position.set(0, 0.6, 0);
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.15, 0.8, 6),
      new THREE.MeshLambertMaterial({ color: 0x3a2a10 }),
    );
    this.mesh.add(body, stand);
    this.mesh.position.set(2, 1.2, 4);
    scene.add(this.mesh);

    this.scopeOverlay = this.buildScopeOverlay();
  }

  private buildScopeOverlay(): HTMLElement {
    const el = document.createElement('div');
    el.style.cssText = `
      display: none; position: fixed; inset: 0; z-index: 200;
      background: #000; align-items: center; justify-content: center;
    `;
    el.innerHTML = `
      <div style="position:relative;width:min(80vw,80vh);height:min(80vw,80vh);border-radius:50%;overflow:hidden;border:6px solid #3a2510;box-shadow:0 0 0 9999px #000">
        <canvas id="scope-canvas" style="width:100%;height:100%"></canvas>
        <div style="position:absolute;inset:0;background:radial-gradient(circle,transparent 60%,rgba(0,0,0,.8) 100%);pointer-events:none"></div>
        <div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);color:#ffd58088;font-size:.8rem">Press E or Esc to exit</div>
      </div>
    `;
    document.getElementById('app')!.appendChild(el);

    // Mini Three.js scene inside the scope canvas
    const scopeCanvas = el.querySelector('#scope-canvas') as HTMLCanvasElement;
    const scopeRenderer = new THREE.WebGLRenderer({ canvas: scopeCanvas });
    const scopeScene = new THREE.Scene();
    scopeScene.background = new THREE.Color(0x1a0c04);
    const scopeCamera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
    scopeCamera.position.set(0, 1.2, 3);
    scopeCamera.lookAt(0, 0.8, 0);

    const deskLight = new THREE.PointLight(0xffd580, 3, 6);
    deskLight.position.set(0.5, 2, 1);
    scopeScene.add(deskLight);
    scopeScene.add(new THREE.AmbientLight(0x331100, 0.8));

    // Desk
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.08, 1),
      new THREE.MeshLambertMaterial({ color: 0x6b3e18 }),
    );
    scopeScene.add(desk);

    // Character body
    const charBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.6, 0.3),
      new THREE.MeshLambertMaterial({ color: 0x3a5caa }),
    );
    charBody.position.set(0, 0.7, 0.1);
    scopeScene.add(charBody);

    // Character head
    const charHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshLambertMaterial({ color: 0xf5c9a0 }),
    );
    charHead.position.set(0, 1.1, 0.1);
    scopeScene.add(charHead);

    // Laptop screen
    const laptop = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.45, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x1a4aff }),
    );
    laptop.position.set(0, 0.4, -0.15);
    laptop.rotation.x = -0.3;
    scopeScene.add(laptop);

    // Arms (animate typing)
    const armL = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.35, 0.1),
      new THREE.MeshLambertMaterial({ color: 0x3a5caa }),
    );
    armL.position.set(-0.22, 0.55, 0.3);
    const armR = armL.clone();
    armR.position.x = 0.22;
    scopeScene.add(armL, armR);

    // Set initial renderer size
    const size = Math.min(window.innerWidth * 0.8, window.innerHeight * 0.8);
    scopeRenderer.setSize(size, size);

    const onResize = () => {
      const s = Math.min(window.innerWidth * 0.8, window.innerHeight * 0.8);
      scopeRenderer.setSize(s, s);
    };
    window.addEventListener('resize', onResize);

    let scopeTime = 0;
    this._renderScope = (delta: number) => {
      scopeTime += delta;
      armL.rotation.x = Math.sin(scopeTime * 6) * 0.25;
      armR.rotation.x = Math.sin(scopeTime * 6 + Math.PI) * 0.25;
      scopeRenderer.render(scopeScene, scopeCamera);
    };

    return el;
  }

  update(playerPos: THREE.Vector3, eKeyDown: boolean): { inRange: boolean; inScope: boolean } {
    const dist = this.mesh.position.distanceTo(playerPos);
    const inRange = dist < INTERACT_RADIUS;

    if (inRange && eKeyDown && !this.wasEPressed) {
      if (this.inScope) {
        this.exitScope();
      } else {
        this.enterScope();
      }
    }
    this.wasEPressed = eKeyDown;
    return { inRange, inScope: this.inScope };
  }

  renderScope(delta: number): void {
    this._renderScope?.(delta);
  }

  private enterScope(): void {
    this.scopeOverlay.style.display = 'flex';
    this.inScope = true;

    const escHandler = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        this.exitScope();
        window.removeEventListener('keydown', escHandler);
      }
    };
    window.addEventListener('keydown', escHandler);
  }

  private exitScope(): void {
    this.scopeOverlay.style.display = 'none';
    this.inScope = false;
  }

  get position(): THREE.Vector3 {
    return this.mesh.position;
  }
}
