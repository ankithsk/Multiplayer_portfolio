import * as THREE from 'three';

/** Placeholder geometry world — replace meshes with GLTFs in Phase 7 */
export class World {
  public asteroidMesh: THREE.Mesh;
  private earthMesh: THREE.Mesh;
  private stars: THREE.Points;

  constructor(scene: THREE.Scene) {
    // ---- Asteroid (placeholder: flattened octahedron, orange-brown) ----
    const asteroidGeo = new THREE.OctahedronGeometry(8, 2);
    // Deform vertices slightly for rocky look
    const pos = asteroidGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(
        i,
        pos.getX(i) + (Math.random() - 0.5) * 1.5,
        pos.getY(i) * 0.45 + (Math.random() - 0.5) * 0.4,
        pos.getZ(i) + (Math.random() - 0.5) * 1.5,
      );
    }
    asteroidGeo.computeVertexNormals();
    const asteroidMat = new THREE.MeshLambertMaterial({ color: 0xb5652a });
    this.asteroidMesh = new THREE.Mesh(asteroidGeo, asteroidMat);
    this.asteroidMesh.receiveShadow = true;
    scene.add(this.asteroidMesh);

    // ---- Earth (large background sphere) ----
    const earthGeo = new THREE.SphereGeometry(40, 32, 32);
    const earthMat = new THREE.MeshLambertMaterial({ color: 0x3a7bd5 });
    this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthMesh.position.set(60, -30, -120);
    scene.add(this.earthMesh);

    // ---- Starfield ----
    const starCount = 1500;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 400;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 400;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 400;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 });
    this.stars = new THREE.Points(starGeo, starMat);
    scene.add(this.stars);
  }

  /** Call each frame — slowly rotates Earth for sense of motion */
  update(_delta: number): void {
    this.earthMesh.rotation.y += 0.0002;
  }

  /** Surface Y at a given XZ position (simple: top of asteroid bounding box) */
  getSurfaceY(): number {
    return 1.2; // placeholder — replace with raycasting when real model is loaded
  }
}
