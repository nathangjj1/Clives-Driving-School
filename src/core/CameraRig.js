import * as THREE from 'three';

/**
 * Chase camera + top-down toggle.
 *
 * Chase: sits behind/above the car with exponential smoothing and a slight
 * speed-based look-ahead so you can see where you're going.
 * Top-down: high north-up view for the precision levels.
 */
export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.mode = 'chase';

    this._desired = new THREE.Vector3();
    this._lookAt = new THREE.Vector3();
    this._smoothLook = new THREE.Vector3();
    this._initialised = false;
    this._trauma = 0; // screen shake, 0..1

    this.chase = { distance: 8.5, height: 4.2, lookAhead: 0.35, lookHeight: 1.1, posLerp: 4.5, lookLerp: 8 };
    this.top = { height: 34, posLerp: 5 };
  }

  toggle() {
    this.mode = this.mode === 'chase' ? 'top' : 'chase';
    this._initialised = false; // snap to the new view rather than swooping
  }

  /** Add screen shake (0..1); decays on its own. Crash feedback. */
  addShake(amount) {
    this._trauma = Math.min(1, this._trauma + amount);
  }

  /** Snap to the ideal position next update (level start/retry). */
  snap() {
    this._initialised = false;
  }

  /**
   * @param {number} dt frame delta
   * @param {{x:number,z:number,heading:number,speed:number}} car
   */
  update(dt, car) {
    if (this.mode === 'chase') this._updateChase(dt, car);
    else this._updateTop(dt, car);

    // Screen shake on top of whichever view is active. Squaring the trauma
    // makes small knocks subtle and big crashes violent.
    if (this._trauma > 0) {
      const s = this._trauma * this._trauma * 0.6;
      this.camera.position.x += (Math.random() - 0.5) * 2 * s;
      this.camera.position.y += (Math.random() - 0.5) * 2 * s;
      this.camera.position.z += (Math.random() - 0.5) * 2 * s;
      this._trauma = Math.max(0, this._trauma - dt * 1.6);
    }
  }

  _updateChase(dt, car) {
    const c = this.chase;
    const fwdX = Math.sin(car.heading);
    const fwdZ = Math.cos(car.heading);

    // When reversing, look slightly behind instead of ahead.
    const ahead = c.lookAhead * car.speed;
    this._desired.set(car.x - fwdX * c.distance, c.height, car.z - fwdZ * c.distance);
    this._lookAt.set(car.x + fwdX * ahead, c.lookHeight, car.z + fwdZ * ahead);

    if (!this._initialised) {
      this.camera.position.copy(this._desired);
      this._smoothLook.copy(this._lookAt);
      this._initialised = true;
    } else {
      this.camera.position.lerp(this._desired, 1 - Math.exp(-c.posLerp * dt));
      this._smoothLook.lerp(this._lookAt, 1 - Math.exp(-c.lookLerp * dt));
    }
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(this._smoothLook);
  }

  _updateTop(dt, car) {
    const t = this.top;
    this._desired.set(car.x, t.height, car.z);
    if (!this._initialised) {
      this.camera.position.copy(this._desired);
      this._initialised = true;
    } else {
      this.camera.position.lerp(this._desired, 1 - Math.exp(-t.posLerp * dt));
    }
    // North-up map view: world -Z points to the top of the screen.
    this.camera.up.set(0, 0, -1);
    this._lookAt.set(this.camera.position.x, 0, this.camera.position.z);
    this.camera.lookAt(this._lookAt);
  }
}
