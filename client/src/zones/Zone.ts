import * as THREE from 'three';
import type { Overlay } from '../ui/overlays/Overlay.js';

const INTERACT_RADIUS = 3;

export abstract class Zone {
  protected mesh: THREE.Mesh;
  private overlay: Overlay;
  private wasEPressed = false;

  constructor(
    scene: THREE.Scene,
    position: THREE.Vector3,
    geometry: THREE.BufferGeometry,
    color: number,
    overlay: Overlay,
  ) {
    this.overlay = overlay;
    const mat = new THREE.MeshLambertMaterial({ color });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.position.copy(position);
    this.mesh.castShadow = true;
    scene.add(this.mesh);
  }

  /** Call each frame. Returns true if player is in range (for prompt display). */
  update(playerPos: THREE.Vector3, eKeyDown: boolean): boolean {
    const dist = this.mesh.position.distanceTo(playerPos);
    const inRange = dist < INTERACT_RADIUS;

    if (inRange && eKeyDown && !this.wasEPressed && !this.overlay.visible) {
      this.overlay.show();
    }
    this.wasEPressed = eKeyDown;
    return inRange;
  }

  get worldPosition(): THREE.Vector3 {
    return this.mesh.position;
  }
}
