import * as THREE from 'three';
import type { AvatarConfig } from '../types.js';

const MOVE_SPEED = 5;
const CAM_DISTANCE = 6;
const CAM_HEIGHT = 3;
const EMIT_RATE = 1 / 20; // 20Hz

export class LocalPlayer {
  public mesh: THREE.Mesh;
  public position = new THREE.Vector3(0, 1.2, 0);
  public rotationY = 0;

  private keys: Record<string, boolean> = {};
  private cameraYaw = 0;
  private cameraPitch = 0.3;
  private isDragging = false;
  private emitAccum = 0;
  private onMove: (pos: THREE.Vector3, rot: number) => void;

  constructor(
    scene: THREE.Scene,
    avatar: AvatarConfig,
    onMove: (pos: THREE.Vector3, rot: number) => void,
  ) {
    this.onMove = onMove;
    this.mesh = this.buildMesh(avatar);
    scene.add(this.mesh);
    this.addInputListeners();
  }

  private buildMesh(avatar: AvatarConfig): THREE.Mesh {
    const geo =
      avatar.shapeVariant === 1
        ? new THREE.BoxGeometry(0.6, 0.9, 0.6)
        : avatar.shapeVariant === 2
        ? new THREE.CapsuleGeometry(0.3, 0.5, 4, 8)
        : new THREE.CylinderGeometry(0.3, 0.4, 0.9, 6);
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(`hsl(${avatar.hue}, 80%, 55%)`),
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  private addInputListeners(): void {
    window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    const canvas = document.querySelector('canvas')!;
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0 || e.button === 2) this.isDragging = true;
    });
    window.addEventListener('mouseup', () => { this.isDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.cameraYaw -= e.movementX * 0.003;
      this.cameraPitch = Math.max(0.05, Math.min(1.2, this.cameraPitch - e.movementY * 0.003));
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  update(delta: number, camera: THREE.PerspectiveCamera, surfaceY: number): void {
    // Movement direction relative to camera yaw
    const dir = new THREE.Vector3();
    if (this.keys['KeyW'] || this.keys['ArrowUp']) dir.z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) dir.z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) dir.x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) dir.x += 1;

    if (dir.lengthSq() > 0) {
      dir.normalize().applyEuler(new THREE.Euler(0, this.cameraYaw, 0));
      this.position.addScaledVector(dir, MOVE_SPEED * delta);
      this.rotationY = Math.atan2(dir.x, dir.z);
    }

    this.position.y = surfaceY;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.rotationY;

    // Third-person camera
    const camX = this.position.x + Math.sin(this.cameraYaw) * CAM_DISTANCE;
    const camZ = this.position.z + Math.cos(this.cameraYaw) * CAM_DISTANCE;
    const camY = this.position.y + CAM_HEIGHT + Math.sin(this.cameraPitch) * CAM_DISTANCE * 0.5;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(this.position.x, this.position.y + 0.5, this.position.z);

    // Throttled position emit at ~20Hz
    this.emitAccum += delta;
    if (this.emitAccum >= EMIT_RATE) {
      this.emitAccum = 0;
      this.onMove(this.position.clone(), this.rotationY);
    }
  }

  get isInteractKeyPressed(): boolean {
    return this.keys['KeyE'] === true;
  }
}
