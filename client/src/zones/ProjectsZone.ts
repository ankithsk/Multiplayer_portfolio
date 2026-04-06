import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ProjectsOverlay } from '../ui/overlays/ProjectsOverlay.js';

export class ProjectsZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Workbench: flat wide box (placeholder for workbench.glb)
    const geo = new THREE.BoxGeometry(2, 0.5, 1);
    super(scene, new THREE.Vector3(0, 1.45, 4), geo, 0x7a5c2e, new ProjectsOverlay());
  }
}
