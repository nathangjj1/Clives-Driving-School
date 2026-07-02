import * as THREE from 'three';
import { CollisionWorld, OBB2 } from '../core/Collision.js';
import { createCone, createWall, CONE_RADIUS } from './props.js';
import { createCar, CAR_LENGTH, CAR_WIDTH } from '../vehicle/Car.js';
import { textureWithFallback } from '../core/Assets.js';

/**
 * The dealership forecourt (ref: Inspiration/Showroom/Front entrance and
 * signage.jpg): a row of marked bays in front of the showroom facade,
 * parked customer stock, cones, flags, and one glowing target bay.
 */

const BAY_WIDTH = 3.2;
const BAY_DEPTH = 6;
const BAY_ROW_Z = 20; // bay centres
const STOCK_COLOURS = [0x14141a, 0xf0efeb, 0x1c69d4, 0x394048, 0xd8b021, 0x6b1f24];

function drawSignFallback(ctx, w, h) {
  ctx.fillStyle = '#16588e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${h * 0.45}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("CLIVE'S APPROVED MOTORS", w / 2, h * 0.52);
}

export function buildForecourt(scene) {
  const world = new CollisionWorld({ halfLength: CAR_LENGTH / 2, halfWidth: CAR_WIDTH / 2 });
  const group = new THREE.Group();
  group.name = 'forecourt';
  scene.add(group);

  const lineMat = new THREE.MeshLambertMaterial({ color: 0xe8e8e2 });
  const lineSide = new THREE.PlaneGeometry(0.12, BAY_DEPTH);
  const lineBack = new THREE.PlaneGeometry(BAY_WIDTH, 0.12);

  // ---- Bay row: 8 bays, some holding stock, one glowing target ----
  const bayXs = [];
  for (let i = 0; i < 8; i++) bayXs.push((i - 3.5) * BAY_WIDTH);
  const TARGET_INDEX = 4;
  const stockIndices = [0, 1, 2, 3, 5, 7]; // 4 = target, 6 = empty decoy

  for (let i = 0; i < 8; i++) {
    const x = bayXs[i];
    for (const side of [-1, 1]) {
      const line = new THREE.Mesh(lineSide, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x + (side * BAY_WIDTH) / 2, 0.03, BAY_ROW_Z);
      group.add(line);
    }
    const back = new THREE.Mesh(lineBack, lineMat);
    back.rotation.x = -Math.PI / 2;
    back.position.set(x, 0.03, BAY_ROW_Z + BAY_DEPTH / 2);
    group.add(back);
  }

  stockIndices.forEach((i, n) => {
    const { group: stockCar } = createCar(STOCK_COLOURS[n % STOCK_COLOURS.length]);
    stockCar.position.set(bayXs[i], 0, BAY_ROW_Z);
    group.add(stockCar);
    world.addWall(new OBB2(bayXs[i], BAY_ROW_Z, CAR_LENGTH / 2, CAR_WIDTH / 2, 0), { type: 'stock' });
  });

  // ---- Target bay glow ----
  const targetX = bayXs[TARGET_INDEX];
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x39d353,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(BAY_WIDTH - 0.3, BAY_DEPTH - 0.3), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(targetX, 0.04, BAY_ROW_Z);
  group.add(glow);

  // ---- Showroom facade behind the bays (visual + solid collider) ----
  const facade = new THREE.Mesh(
    new THREE.BoxGeometry(58, 5, 3),
    new THREE.MeshLambertMaterial({ color: 0xd6d5d0, flatShading: true }),
  );
  facade.position.set(0, 2.5, 28.5);
  facade.castShadow = true;
  facade.receiveShadow = true;
  group.add(facade);
  const glassBand = new THREE.Mesh(
    new THREE.BoxGeometry(50, 2.6, 0.1),
    new THREE.MeshLambertMaterial({ color: 0x1f2d38 }),
  );
  glassBand.position.set(0, 1.6, 26.95);
  group.add(glassBand);
  world.addWall(new OBB2(0, 28.5, 29, 1.6, Math.PI / 2), { type: 'wall' });

  // Signage strip (user-suppliable texture, canvas placeholder otherwise).
  const signTex = textureWithFallback('textures/forecourt/sign.png', 1024, 128, drawSignFallback);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 3),
    new THREE.MeshBasicMaterial({ map: signTex }),
  );
  sign.position.set(0, 4, 26.9);
  group.add(sign);

  // The running gag: one taped-off "broken" facade pane (visual only).
  const tape = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.25),
    new THREE.MeshBasicMaterial({ color: 0xf3c614 }),
  );
  tape.position.set(-18, 1.6, 26.88);
  tape.rotation.z = 0.16;
  group.add(tape);
  const tape2 = tape.clone();
  tape2.rotation.z = -0.2;
  tape2.position.y = 1.2;
  group.add(tape2);

  // ---- Perimeter walls ----
  const walls = [
    { x: 0, z: -32, len: 76, angle: Math.PI / 2 },
    { x: -38, z: -2, len: 61, angle: 0 },
    { x: 38, z: -2, len: 61, angle: 0 },
    { x: -33, z: 27.2, len: 10, angle: Math.PI / 2 }, // facade side gaps
    { x: 33, z: 27.2, len: 10, angle: Math.PI / 2 },
  ];
  for (const w of walls) {
    const wall = createWall(w.len, 1.1);
    wall.position.set(w.x, 0, w.z);
    wall.rotation.y = w.angle === 0 ? 0 : Math.PI / 2;
    group.add(wall);
    world.addWall(new OBB2(w.x, w.z, w.len / 2, 0.25, w.angle), { type: 'wall' });
  }

  // ---- Cones marking the approach lane ----
  const conePositions = [
    [-7, 2], [-8.5, 8], [-6, 13],
    [8, 0], [9.5, 7], [7, 12],
    [0, 6],
    [1.2, 11], // centre-line on the natural run into the target bay — room to weave either side
  ];
  const coneMeshes = [];
  for (const [x, z] of conePositions) {
    const cone = createCone();
    cone.position.set(x, 0, z);
    group.add(cone);
    coneMeshes.push(cone);
    world.addCone(x, z, CONE_RADIUS, { mesh: cone });
  }

  // ---- Flags at the entrance ----
  const flagMat = new THREE.MeshLambertMaterial({ color: 0x1c69d4, side: THREE.DoubleSide });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x9a9a96 });
  for (const side of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4, 6), poleMat);
    pole.position.set(side * 6, 2, -26);
    pole.castShadow = true;
    group.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), flagMat);
    flag.position.set(side * 6 + 0.62, 3.6, -26);
    group.add(flag);
  }

  let pulse = 0;

  return {
    group,
    world,
    carStart: { x: 0, z: -24, heading: 0 },
    targetBay: { x: targetX, z: BAY_ROW_Z, width: BAY_WIDTH, depth: BAY_DEPTH, heading: 0 },

    update(dt) {
      pulse += dt;
      glowMat.opacity = 0.16 + 0.1 * Math.sin(pulse * 2.5);
    },

    reset() {
      world.reset();
      for (const cone of world.cones) {
        cone.data.mesh.position.set(cone.x, 0, cone.z);
        cone.data.mesh.rotation.set(0, 0, 0);
      }
    },

    dispose() {
      scene.remove(group);
    },
  };
}
