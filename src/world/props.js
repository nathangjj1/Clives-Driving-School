import * as THREE from 'three';

/**
 * Prop factories: cones, walls, glass panels. Pure visuals — colliders are
 * registered separately (see Collision.js) by whoever lays out the level.
 */

export const CONE_RADIUS = 0.35; // collision radius (slightly generous)
export const CONE_HEIGHT = 0.75;

const coneGeo = new THREE.ConeGeometry(0.28, CONE_HEIGHT, 8);
const coneMat = new THREE.MeshLambertMaterial({ color: 0xe8722a, flatShading: true });
const coneBandMat = new THREE.MeshLambertMaterial({ color: 0xf5efe6 });

export function createCone() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(coneGeo, coneMat);
  body.position.y = CONE_HEIGHT / 2;
  body.castShadow = true;
  group.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.12, 8), coneBandMat);
  band.position.y = 0.4;
  group.add(band);
  return group;
}

const wallMat = new THREE.MeshLambertMaterial({ color: 0xb8b6b0, flatShading: true });
const wallTopMat = new THREE.MeshLambertMaterial({ color: 0x8f8d88, flatShading: true });

/** Simple concrete-style barrier wall, origin at floor centre. */
export function createWall(length, height = 1.3, thickness = 0.5, colour = null) {
  const group = new THREE.Group();
  const mat = colour ? new THREE.MeshLambertMaterial({ color: colour, flatShading: true }) : wallMat;
  const body = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, length), mat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(thickness + 0.08, 0.08, length), wallTopMat);
  cap.position.y = height + 0.04;
  group.add(cap);
  return group;
}

const frameMat = new THREE.MeshLambertMaterial({ color: 0x2b2b30, flatShading: true });

/**
 * Full-height glass panel in a dark frame, origin at floor centre, pane
 * facing ±Z of its local space (rotate the group to orient).
 * Returns handles so the level can shimmer + hide the pane when broken.
 */
export function createGlassPanel(width = 4, height = 2.6) {
  const group = new THREE.Group();

  const paneMat = new THREE.MeshLambertMaterial({
    color: 0x9fd8e8,
    emissive: 0x10333f,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.12, height - 0.1), paneMat);
  pane.position.y = height / 2;
  group.add(pane);

  // Frame: two posts + top/bottom rails.
  const postGeo = new THREE.BoxGeometry(0.1, height, 0.1);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(postGeo, frameMat);
    post.position.set((side * width) / 2, height / 2, 0);
    post.castShadow = true;
    group.add(post);
  }
  const railGeo = new THREE.BoxGeometry(width, 0.08, 0.08);
  const topRail = new THREE.Mesh(railGeo, frameMat);
  topRail.position.y = height - 0.04;
  group.add(topRail);
  const bottomRail = new THREE.Mesh(railGeo, frameMat);
  bottomRail.position.y = 0.06;
  group.add(bottomRail);

  return { group, pane, paneMat, width, height };
}
