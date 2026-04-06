import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ContactOverlay } from '../ui/overlays/ContactOverlay.js';

export class ContactZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Radio: small box (placeholder for radio.glb)
    const geo = new THREE.BoxGeometry(0.5, 0.6, 0.4);
    super(scene, new THREE.Vector3(-3, 1.5, 3), geo, 0x4a3a2a, new ContactOverlay());
  }
}
