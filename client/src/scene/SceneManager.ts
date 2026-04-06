import * as THREE from 'three';

export class SceneManager {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  private animationId = 0;

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0a0608, 30, 120);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
    this.camera.position.set(0, 5, 10);

    // Lighting — warm golden sun + soft fill
    const sun = new THREE.DirectionalLight(0xffd580, 2.5);
    sun.position.set(15, 20, 10);
    sun.castShadow = true;
    this.scene.add(sun);

    const ambient = new THREE.AmbientLight(0xffecd2, 0.4);
    this.scene.add(ambient);

    window.addEventListener('resize', this.onResize);
  }

  private onResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  /** Call once with an update function to start the render loop */
  start(update: (delta: number) => void): void {
    const clock = new THREE.Clock();
    const loop = () => {
      this.animationId = requestAnimationFrame(loop);
      const delta = clock.getDelta();
      update(delta);
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  stop(): void {
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.onResize);
  }
}
