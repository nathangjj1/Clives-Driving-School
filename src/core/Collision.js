/**
 * 2D collision system for the arcade physics (x/z plane, pure math — no Three).
 *
 * The car is an oriented bounding box (OBB). Static obstacles are OBBs too:
 * - walls: push the car out + kill inward velocity (with a little bounce)
 * - glass: breaks when hit fast enough, otherwise behaves like a wall
 * - cones: circles; non-blocking — first touch fires a callback and the
 *   prop scatters visually (handled by EffectsSystem)
 *
 * Events are delivered via callbacks set by the game layer.
 */

export const COLLISION_CONFIG = {
  restitution: 0.35, // wall bounce factor
  glassBreakSpeed: 2.5, // m/s into the pane needed to shatter
};

/** Oriented box on the ground plane. `hl` is the half-length along the
 *  facing axis (angle), `hw` the half-width across it. */
export class OBB2 {
  constructor(cx, cz, hl, hw, angle = 0) {
    this.cx = cx;
    this.cz = cz;
    this.hl = hl;
    this.hw = hw;
    this.angle = angle;
  }

  set(cx, cz, angle) {
    this.cx = cx;
    this.cz = cz;
    this.angle = angle;
    return this;
  }

  // axes: forward (sin,cos) and right (cos,-sin)
  fwd() {
    return [Math.sin(this.angle), Math.cos(this.angle)];
  }

  right() {
    const [fx, fz] = this.fwd();
    return [fz, -fx];
  }

  corners() {
    const [fx, fz] = this.fwd();
    const [rx, rz] = this.right();
    const c = [];
    for (const [sf, sr] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      c.push([
        this.cx + fx * this.hl * sf + rx * this.hw * sr,
        this.cz + fz * this.hl * sf + rz * this.hw * sr,
      ]);
    }
    return c;
  }
}

function projectRange(corners, ax, az) {
  let min = Infinity;
  let max = -Infinity;
  for (const [x, z] of corners) {
    const p = x * ax + z * az;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return [min, max];
}

/** SAT test. Returns the minimal translation vector to push `a` out of `b`
 *  as {nx, nz, depth} (normal points from b toward a), or null. */
export function obbVsObb(a, b) {
  const axes = [a.fwd(), a.right(), b.fwd(), b.right()];
  const ca = a.corners();
  const cb = b.corners();
  let minDepth = Infinity;
  let nx = 0;
  let nz = 0;
  for (const [ax, az] of axes) {
    const [minA, maxA] = projectRange(ca, ax, az);
    const [minB, maxB] = projectRange(cb, ax, az);
    const overlap = Math.min(maxA, maxB) - Math.max(minA, minB);
    if (overlap <= 0) return null;
    if (overlap < minDepth) {
      minDepth = overlap;
      const side = (a.cx - b.cx) * ax + (a.cz - b.cz) * az;
      if (side < 0) {
        nx = -ax;
        nz = -az;
      } else {
        nx = ax;
        nz = az;
      }
    }
  }
  return { nx, nz, depth: minDepth };
}

/** Circle (cone) vs OBB (car). */
export function circleVsObb(x, z, radius, obb) {
  const [fx, fz] = obb.fwd();
  const [rx, rz] = obb.right();
  const dx = x - obb.cx;
  const dz = z - obb.cz;
  const lf = Math.max(-obb.hl, Math.min(obb.hl, dx * fx + dz * fz));
  const lr = Math.max(-obb.hw, Math.min(obb.hw, dx * rx + dz * rz));
  const px = obb.cx + fx * lf + rx * lr;
  const pz = obb.cz + fz * lf + rz * lr;
  const ddx = x - px;
  const ddz = z - pz;
  return ddx * ddx + ddz * ddz < radius * radius;
}

export class CollisionWorld {
  /** @param {{halfLength:number, halfWidth:number}} carDims */
  constructor(carDims, config = COLLISION_CONFIG) {
    this.config = config;
    this.solids = []; // walls + glass: {obb, glass, broken, data}
    this.cones = []; // {x, z, radius, hit, data}
    this._carObb = new OBB2(0, 0, carDims.halfLength, carDims.halfWidth);

    // Game-layer callbacks (impact speeds in m/s):
    this.onWallHit = null; // (impactSpeed, solid)
    this.onConeHit = null; // (cone, velX, velZ)
    this.onGlassBreak = null; // (solid, impactSpeed, velX, velZ)
  }

  addWall(obb, data = null) {
    const solid = { obb, glass: false, broken: false, data };
    this.solids.push(solid);
    return solid;
  }

  addGlass(obb, data = null) {
    const solid = { obb, glass: true, broken: false, data };
    this.solids.push(solid);
    return solid;
  }

  addCone(x, z, radius, data = null) {
    const cone = { x, z, radius, hit: false, data };
    this.cones.push(cone);
    return cone;
  }

  /** Call right after physics.update() each fixed tick. */
  resolve(physics) {
    const car = this._carObb.set(physics.x, physics.z, physics.heading);

    // -- Cones: non-blocking, first touch only --
    for (const cone of this.cones) {
      if (cone.hit) continue;
      if (circleVsObb(cone.x, cone.z, cone.radius, car)) {
        cone.hit = true;
        this.onConeHit?.(cone, physics.velX, physics.velZ);
      }
    }

    // -- Solids: two iterations handle corners where walls meet --
    let touched = false;
    for (let iter = 0; iter < 2; iter++) {
      car.set(physics.x, physics.z, physics.heading);
      for (const solid of this.solids) {
        if (solid.broken) continue;
        const mtv = obbVsObb(car, solid.obb);
        if (!mtv) continue;

        // Speed into the surface (positive = moving in).
        const inward = -(physics.velX * mtv.nx + physics.velZ * mtv.nz);

        if (solid.glass && inward >= this.config.glassBreakSpeed) {
          solid.broken = true;
          this.onGlassBreak?.(solid, inward, physics.velX, physics.velZ);
          continue; // no push-back: the car ploughs through
        }

        // Push out and reflect the inward velocity component.
        physics.x += mtv.nx * mtv.depth;
        physics.z += mtv.nz * mtv.depth;
        if (inward > 0) {
          const j = (1 + this.config.restitution) * inward;
          physics.velX += mtv.nx * j;
          physics.velZ += mtv.nz * j;
          if (iter === 0) this.onWallHit?.(inward, solid);
        }
        touched = true;
        car.set(physics.x, physics.z, physics.heading);
      }
      if (!touched) break;
    }

    // Keep the physics' forward-speed view consistent after any response.
    if (touched) {
      physics.speed =
        physics.velX * Math.sin(physics.heading) + physics.velZ * Math.cos(physics.heading);
    }
  }

  /** Restore cones + glass for a level retry. */
  reset() {
    for (const cone of this.cones) cone.hit = false;
    for (const solid of this.solids) solid.broken = false;
  }
}
