import * as THREE from 'three';
import type { AvatarConfig, Vector3Like } from '../types.js';

const LERP_FACTOR = 0.15;

export class RemotePlayer {
  public mesh: THREE.Mesh;
  private targetPos = new THREE.Vector3();
  private targetRot = 0;
  private nameLabel: HTMLElement;

  constructor(
    scene: THREE.Scene,
    public readonly id: string,
    avatar: AvatarConfig,
    initialPosition: Vector3Like,
  ) {
    this.mesh = this.buildMesh(avatar);
    this.mesh.position.set(initialPosition.x, initialPosition.y, initialPosition.z);
    this.targetPos.copy(this.mesh.position);
    scene.add(this.mesh);

    this.nameLabel = this.buildLabel(avatar.displayName);
    document.getElementById('app')!.appendChild(this.nameLabel);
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

  private buildLabel(name: string): HTMLElement {
    const el = document.createElement('div');
    el.textContent = name;
    el.style.cssText = `
      position: absolute; pointer-events: none;
      color: #fff; font-size: 11px; font-weight: 600;
      text-shadow: 0 1px 3px #000; white-space: nowrap;
      transform: translateX(-50%); display: none;
    `;
    return el;
  }

  setTarget(position: Vector3Like, rotation: number): void {
    this.targetPos.set(position.x, position.y, position.z);
    this.targetRot = rotation;
  }

  update(camera: THREE.Camera, renderer: THREE.WebGLRenderer): void {
    // Lerp toward target
    this.mesh.position.lerp(this.targetPos, LERP_FACTOR);
    this.mesh.rotation.y += (this.targetRot - this.mesh.rotation.y) * LERP_FACTOR;

    // Project 3D position to screen for nametag
    const projected = this.mesh.position.clone().project(camera);
    const hw = renderer.domElement.clientWidth / 2;
    const hh = renderer.domElement.clientHeight / 2;
    const sx = projected.x * hw + hw;
    const sy = -projected.y * hh + hh - 30;

    if (projected.z < 1) {
      this.nameLabel.style.display = 'block';
      this.nameLabel.style.left = `${sx}px`;
      this.nameLabel.style.top = `${sy}px`;
    } else {
      this.nameLabel.style.display = 'none';
    }
  }

  destroy(scene: THREE.Scene): void {
    scene.remove(this.mesh);
    this.nameLabel.remove();
  }
}
