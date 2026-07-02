import * as THREE from 'three';

/**
 * createCar(colour) — procedural low-poly BMW iX-shaped SUV.
 *
 * Tall boxy body, big dark closed-off kidney grille, slim lights, chunky
 * black wheels. Flat-shaded and cartoony on purpose. The same factory is
 * reused for showroom stock / the colleague's car with a colour swap.
 *
 * The car model faces +Z (heading 0 in VehiclePhysics = +Z).
 */

export const DUNE_GREY = 0xc9c3b8;

// Footprint used later for collision bounds (metres, roughly real iX).
export const CAR_LENGTH = 4.6;
export const CAR_WIDTH = 1.95;

const WHEEL_RADIUS = 0.37;
const WHEEL_WIDTH = 0.32;
const WHEELBASE_HALF = 1.45; // wheel z offset
const TRACK_HALF = 0.86; // wheel x offset

function flatMat(color) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true });
}

function shadowed(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createWheel(materials) {
  const wheel = new THREE.Group();

  const tyre = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_WIDTH, 10),
      materials.tyre,
    ),
  );
  tyre.rotation.z = Math.PI / 2; // axle along X
  wheel.add(tyre);

  // Light hub disc so wheel spin is visible.
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(WHEEL_RADIUS * 0.55, WHEEL_RADIUS * 0.55, WHEEL_WIDTH + 0.02, 6),
    materials.hub,
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  return { group: wheel, tyre, hub };
}

export function createCar(colour = DUNE_GREY) {
  const group = new THREE.Group();
  group.name = 'car';

  const materials = {
    body: flatMat(colour),
    dark: flatMat(0x26262a), // grille, bumpers, cladding
    glass: flatMat(0x1f2d38),
    tyre: flatMat(0x1a1a1c),
    hub: flatMat(0x8f8f96),
    headlight: new THREE.MeshLambertMaterial({ color: 0xdfe9f0, emissive: 0xbcd6ea }),
    taillight: new THREE.MeshLambertMaterial({ color: 0x5a0a0e, emissive: 0xc41220 }),
  };

  // ---- Lower body ----
  const body = shadowed(new THREE.Mesh(new THREE.BoxGeometry(CAR_WIDTH, 0.6, CAR_LENGTH), materials.body));
  body.position.y = 0.66;
  group.add(body);

  // Dark lower cladding (SUV plastic skirt look).
  const cladding = shadowed(new THREE.Mesh(new THREE.BoxGeometry(CAR_WIDTH + 0.04, 0.22, CAR_LENGTH - 0.3), materials.dark));
  cladding.position.y = 0.4;
  group.add(cladding);

  // ---- Greenhouse / cabin (dark glass band, set slightly rearward) ----
  const cabin = shadowed(new THREE.Mesh(new THREE.BoxGeometry(CAR_WIDTH - 0.3, 0.52, 2.75), materials.glass));
  cabin.position.set(0, 1.2, -0.25);
  group.add(cabin);

  // Body-coloured roof panel caps the glass so it reads as windows, not a black box.
  const roof = shadowed(new THREE.Mesh(new THREE.BoxGeometry(CAR_WIDTH - 0.42, 0.09, 2.55), materials.body));
  roof.position.set(0, 1.5, -0.25);
  group.add(roof);

  // Bonnet wedge in front of the windscreen.
  const bonnet = shadowed(new THREE.Mesh(new THREE.BoxGeometry(CAR_WIDTH - 0.25, 0.18, 1.15), materials.body));
  bonnet.position.set(0, 1.02, 1.65);
  group.add(bonnet);

  // ---- Face: big closed-off kidney grille + slim headlights ----
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.08), materials.dark);
  grille.position.set(0, 0.82, CAR_LENGTH / 2 + 0.02);
  group.add(grille);

  const headlightGeo = new THREE.BoxGeometry(0.44, 0.09, 0.06);
  for (const side of [-1, 1]) {
    const light = new THREE.Mesh(headlightGeo, materials.headlight);
    light.position.set(side * 0.63, 1.02, CAR_LENGTH / 2 + 0.02);
    group.add(light);
  }

  // Front + rear bumpers.
  const bumperGeo = new THREE.BoxGeometry(CAR_WIDTH - 0.1, 0.28, 0.18);
  const frontBumper = new THREE.Mesh(bumperGeo, materials.dark);
  frontBumper.position.set(0, 0.45, CAR_LENGTH / 2 - 0.02);
  group.add(frontBumper);
  const rearBumper = new THREE.Mesh(bumperGeo, materials.dark);
  rearBumper.position.set(0, 0.45, -CAR_LENGTH / 2 + 0.02);
  group.add(rearBumper);

  // Full-width rear light bar (very iX).
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 0.06), materials.taillight);
  tail.position.set(0, 0.98, -CAR_LENGTH / 2 - 0.02);
  group.add(tail);

  // Wing mirrors.
  const mirrorGeo = new THREE.BoxGeometry(0.26, 0.11, 0.12);
  for (const side of [-1, 1]) {
    const mirror = new THREE.Mesh(mirrorGeo, materials.dark);
    mirror.position.set(side * (CAR_WIDTH / 2 + 0.1), 1.12, 0.95);
    group.add(mirror);
  }

  // ---- Wheels ----
  // Front wheels sit in steering pivot groups so they can yaw with input.
  const wheels = [];
  const frontPivots = [];
  for (const [x, z, steers] of [
    [-TRACK_HALF, WHEELBASE_HALF, true],
    [TRACK_HALF, WHEELBASE_HALF, true],
    [-TRACK_HALF, -WHEELBASE_HALF, false],
    [TRACK_HALF, -WHEELBASE_HALF, false],
  ]) {
    const { group: wheel, tyre, hub } = createWheel(materials);
    const pivot = new THREE.Group();
    pivot.position.set(x, WHEEL_RADIUS, z);
    pivot.add(wheel);
    group.add(pivot);
    wheels.push({ tyre, hub });
    if (steers) frontPivots.push(pivot);
  }

  return { group, materials, wheels, frontPivots };
}

/**
 * CarVisual — owns a createCar() rig and animates the juice:
 * wheel spin, front-wheel steer, body roll in corners, pitch under
 * acceleration/braking. Purely cosmetic; physics doesn't read any of this.
 */
export class CarVisual {
  constructor(colour) {
    const { group, wheels, frontPivots } = createCar(colour);
    // Body parts tilt on an inner pivot so wheels stay planted.
    this.root = new THREE.Group();
    this.tilt = new THREE.Group();
    // Move body meshes (not wheel pivots) onto the tilt group.
    for (const child of [...group.children]) {
      if (!child.isGroup) this.tilt.add(child);
    }
    group.add(this.tilt);
    this.root.add(group);

    this.wheels = wheels;
    this.frontPivots = frontPivots;
    this._roll = 0;
    this._pitch = 0;
    this._prevSpeed = 0;
  }

  /**
   * @param {number} dt          render frame delta (seconds)
   * @param {{x:number,z:number,heading:number,speed:number,steer:number}} state
   */
  update(dt, state) {
    this.root.position.set(state.x, 0, state.z);
    this.root.rotation.y = state.heading;

    // Wheel spin + steer.
    const spin = (state.speed / WHEEL_RADIUS) * dt;
    for (const w of this.wheels) {
      w.tyre.rotation.x += spin;
      w.hub.rotation.x += spin;
    }
    const steerAngle = state.steer * 0.45;
    for (const pivot of this.frontPivots) {
      pivot.rotation.y += (steerAngle - pivot.rotation.y) * Math.min(1, dt * 12);
    }

    // Body roll (leans out of the corner) and pitch (squats under throttle).
    const accel = dt > 0 ? (state.speed - this._prevSpeed) / dt : 0;
    this._prevSpeed = state.speed;
    const targetRoll = -state.steer * Math.min(1, Math.abs(state.speed) / 12) * 0.06;
    const targetPitch = THREE.MathUtils.clamp(accel * 0.006, -0.05, 0.05);
    this._roll += (targetRoll - this._roll) * Math.min(1, dt * 6);
    this._pitch += (targetPitch - this._pitch) * Math.min(1, dt * 4);
    this.tilt.rotation.z = this._roll;
    this.tilt.rotation.x = this._pitch;
  }
}
