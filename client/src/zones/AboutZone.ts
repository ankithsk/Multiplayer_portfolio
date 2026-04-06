import * as THREE from 'three';
import { Zone } from './Zone.js';
import { AboutOverlay } from '../ui/overlays/AboutOverlay.js';

export class AboutZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Campfire: small cylinder stack (placeholder for campfire.glb)
    const geo = new THREE.CylinderGeometry(0.3, 0.5, 0.8, 6);
    super(scene, new THREE.Vector3(-4, 1.2, -3), geo, 0xe85c1a, new AboutOverlay());
    // Flame top
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.6, 5),
      new THREE.MeshBasicMaterial({ color: 0xff8c00 }),
    );
    flame.position.set(-4, 2.2, -3);
    scene.add(flame);
  }
}
