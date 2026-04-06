import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ResumeOverlay } from '../ui/overlays/ResumeOverlay.js';

export class ResumeZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Crate: box (placeholder for crate.glb)
    const geo = new THREE.BoxGeometry(1, 1, 1);
    super(scene, new THREE.Vector3(4, 1.7, -3), geo, 0x8b6914, new ResumeOverlay());
  }
}
