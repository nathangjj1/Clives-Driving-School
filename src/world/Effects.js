import * as THREE from 'three';

/**
 * EffectsSystem — comedy carnage visuals.
 * - Glass shatter: an InstancedMesh burst of tumbling shards per broken pane.
 * - Cone scatter: knocked cones fly off, tumble, bounce and settle.
 * (Same shard machinery gets reused for confetti in M5.)
 */

const GRAVITY = 9.8;

const shardGeo = new THREE.PlaneGeometry(0.26, 0.32);
const shardMat = new THREE.MeshLambertMaterial({
  color: 0xbfe8f5,
  emissive: 0x2a5561,
  transparent: true,
  opacity: 0.85,
  side: THREE.DoubleSide,
  depthWrite: false,
});

class ShardBurst {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.Vector3} centre    pane centre (world)
   * @param {THREE.Vector3} widthDir  unit vector along the pane's width
   * @param {number} width
   * @param {number} height
   * @param {number} velX  car velocity at impact
   * @param {number} velZ
   * @param {THREE.Material} [material]
   */
  constructor(scene, centre, widthDir, width, height, velX, velZ, material = shardMat) {
    this.scene = scene;
    this.count = 44;
    this.mesh = new THREE.InstancedMesh(shardGeo, material.clone(), this.count);
    this.mesh.frustumCulled = false;

    // Shards blow out on the side the car is travelling toward.
    const normal = new THREE.Vector3(-widthDir.z, 0, widthDir.x);
    if (normal.x * velX + normal.z * velZ < 0) normal.negate();

    this.items = [];
    for (let i = 0; i < this.count; i++) {
      const u = (Math.random() - 0.5) * width;
      const v = (Math.random() - 0.5) * height;
      const speed = 1.5 + Math.random() * 3;
      this.items.push({
        pos: new THREE.Vector3(
          centre.x + widthDir.x * u,
          centre.y + v,
          centre.z + widthDir.z * u,
        ),
        vel: new THREE.Vector3(
          velX * 0.55 + normal.x * speed + (Math.random() - 0.5) * 2,
          1 + Math.random() * 2.5,
          velZ * 0.55 + normal.z * speed + (Math.random() - 0.5) * 2,
        ),
        rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        angVel: (Math.random() - 0.5) * 14,
        life: 1.1 + Math.random() * 0.5,
        age: 0,
      });
    }

    this._dummy = new THREE.Object3D();
    this.done = false;
    scene.add(this.mesh);
  }

  update(dt) {
    let alive = 0;
    for (let i = 0; i < this.count; i++) {
      const s = this.items[i];
      s.age += dt;
      const t = s.age / s.life;
      if (t >= 1) {
        this._dummy.scale.setScalar(0.0001);
      } else {
        alive++;
        s.vel.y -= GRAVITY * dt;
        s.pos.addScaledVector(s.vel, dt);
        if (s.pos.y < 0.02) {
          s.pos.y = 0.02;
          s.vel.y *= -0.25;
          s.vel.x *= 0.8;
          s.vel.z *= 0.8;
        }
        s.rot.x += s.angVel * dt;
        s.rot.y += s.angVel * 0.7 * dt;
        this._dummy.scale.setScalar(1 - t * t); // shrink out
      }
      this._dummy.position.copy(s.pos);
      this._dummy.rotation.copy(s.rot);
      this._dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this._dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (alive === 0) {
      this.scene.remove(this.mesh);
      this.mesh.dispose();
      this.done = true;
    }
  }
}

export class EffectsSystem {
  constructor(scene) {
    this.scene = scene;
    this.bursts = [];
    this.debris = []; // scattered cones
  }

  /** Shatter a pane. centre/widthDir describe the pane in world space. */
  shatterGlass(centre, widthDir, width, height, velX, velZ) {
    this.bursts.push(new ShardBurst(this.scene, centre, widthDir, width, height, velX, velZ));
  }

  /** Send a knocked cone flying. The mesh keeps living in the scene. */
  scatterCone(mesh, velX, velZ) {
    // Launch in the car's travel direction, but never weaker than a
    // satisfying punt — even a slow nudge should send the cone flying.
    let hx = velX * 0.7;
    let hz = velZ * 0.7;
    const h = Math.hypot(hx, hz);
    const MIN_KICK = 4.5;
    if (h < 0.01) {
      const a = Math.random() * Math.PI * 2;
      hx = Math.cos(a) * MIN_KICK;
      hz = Math.sin(a) * MIN_KICK;
    } else if (h < MIN_KICK) {
      hx *= MIN_KICK / h;
      hz *= MIN_KICK / h;
    }
    this.debris.push({
      mesh,
      vel: new THREE.Vector3(
        hx + (Math.random() - 0.5) * 3,
        3.2 + Math.random() * 2.3,
        hz + (Math.random() - 0.5) * 3,
      ),
      angVel: new THREE.Vector3(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 16,
      ),
      settled: false,
    });
  }

  update(dt) {
    for (const b of this.bursts) b.update(dt);
    this.bursts = this.bursts.filter((b) => !b.done);

    for (const d of this.debris) {
      if (d.settled) continue;
      d.vel.y -= GRAVITY * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.angVel.x * dt;
      d.mesh.rotation.y += d.angVel.y * dt;
      d.mesh.rotation.z += d.angVel.z * dt;
      // Bounce only when actually falling — the cone starts below the bounce
      // height (its origin is at floor level), so checking height alone
      // would kill the launch on the first tick.
      if (d.mesh.position.y < 0.12 && d.vel.y < 0) {
        d.mesh.position.y = 0.12;
        d.vel.y *= -0.4;
        d.vel.x *= 0.75;
        d.vel.z *= 0.75;
        d.angVel.multiplyScalar(0.65);
        if (d.vel.lengthSq() < 0.6) {
          // Done tumbling: rest lying on its side, random compass direction.
          d.settled = true;
          d.mesh.position.y = 0.2;
          d.mesh.rotation.set(0, Math.random() * Math.PI * 2, 0);
          d.mesh.rotateX(Math.PI / 2 - 0.08);
        }
      }
    }
  }

  /** Drop all debris tracking (used when a course resets its props). */
  clearDebris() {
    this.debris.length = 0;
  }
}
