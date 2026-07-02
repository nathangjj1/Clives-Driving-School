/**
 * Custom lightweight arcade vehicle model (no physics engine).
 *
 * State: position (x,z), heading (yaw), velocity vector. Each fixed tick the
 * velocity is decomposed into forward/lateral components relative to heading:
 * throttle/brake/drag act on the forward part, grip decays the lateral part
 * (handbrake lowers grip -> slide), steering rotates the heading. Everything
 * interesting is tunable via CONFIG.
 */

export const CONFIG = {
  maxSpeed: 22, // m/s (~49 mph) forward cap
  maxReverseSpeed: 7, // m/s reverse cap
  engineForce: 11, // m/s^2 acceleration
  brakeForce: 20, // m/s^2 while braking against motion
  reverseForce: 8, // m/s^2 accelerating backwards
  rollingResistance: 2.2, // m/s^2 constant decel when coasting
  drag: 0.35, // 1/s proportional decel (caps top speed softly)
  grip: 7.5, // 1/s lateral velocity decay — high = planted
  handbrakeGrip: 1.4, // 1/s lateral decay with handbrake -> drift
  handbrakeDecel: 5, // m/s^2 extra forward decel with handbrake
  turnRate: 2.3, // rad/s heading change at full steer
  steerRampUp: 6, // 1/s keyboard steer smoothing toward target
  steerRampDown: 9, // 1/s steer return-to-centre (snappier)
  // Steering effectiveness vs speed: ramps in by lowSpeedFull m/s,
  // then tightens toward highSpeedFactor at max speed.
  lowSpeedFull: 5,
  highSpeedFactor: 0.55,
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Shortest-path angle interpolation for render smoothing.
export function lerpAngle(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export class VehiclePhysics {
  constructor(config = CONFIG) {
    this.config = config;
    this.reset(0, 0, 0);
  }

  reset(x, z, heading) {
    this.x = x;
    this.z = z;
    this.heading = heading;
    this.velX = 0;
    this.velZ = 0;
    this.steer = 0; // smoothed steer state, -1..1
    this.speed = 0; // signed forward speed (for HUD/audio/cameras)
    // Previous-tick transform for render interpolation.
    this.prevX = x;
    this.prevZ = z;
    this.prevHeading = heading;
  }

  /**
   * @param {number} dt fixed timestep
   * @param {{throttle:number, brake:number, steer:number, handbrake:boolean}} controls
   */
  update(dt, controls) {
    const cfg = this.config;
    this.prevX = this.x;
    this.prevZ = this.z;
    this.prevHeading = this.heading;

    // -- Smooth the (binary on keyboard) steer input --
    const steerTarget = clamp(controls.steer, -1, 1);
    const ramp = Math.abs(steerTarget) > Math.abs(this.steer) ? cfg.steerRampUp : cfg.steerRampDown;
    this.steer += clamp(steerTarget - this.steer, -ramp * dt, ramp * dt);

    // -- Steer FIRST, then decompose velocity against the NEW heading --
    // Rotating the nose converts some forward velocity into lateral slip;
    // grip below pulls it back in line. With the handbrake, grip is low and
    // the slip persists: that's the drift. (Order matters: decomposing
    // before steering would rotate the velocity with the car and kill slip.)
    const absV = Math.abs(this.speed);
    const rampIn = clamp(absV / cfg.lowSpeedFull, 0, 1);
    const tighten = 1 - (1 - cfg.highSpeedFactor) * clamp(absV / cfg.maxSpeed, 0, 1);
    this.heading += this.steer * cfg.turnRate * rampIn * tighten * Math.sign(this.speed) * dt;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    const rightX = fwdZ;
    const rightZ = -fwdX;
    let vF = this.velX * fwdX + this.velZ * fwdZ;
    let vL = this.velX * rightX + this.velZ * rightZ;

    // -- Longitudinal forces --
    if (controls.throttle > 0 && !controls.handbrake) {
      vF += controls.throttle * cfg.engineForce * dt;
    }
    if (controls.brake > 0) {
      if (vF > 0.3) {
        vF -= controls.brake * cfg.brakeForce * dt; // braking
      } else {
        vF -= controls.brake * cfg.reverseForce * dt; // reversing
      }
    }
    if (controls.handbrake) {
      vF -= clamp(vF, -1, 1) * cfg.handbrakeDecel * dt;
    }
    // Coasting resistance + proportional drag.
    if (controls.throttle === 0 && controls.brake === 0) {
      const rr = cfg.rollingResistance * dt;
      vF -= clamp(vF, -rr, rr);
    }
    vF -= vF * cfg.drag * dt;
    vF = clamp(vF, -cfg.maxReverseSpeed, cfg.maxSpeed);

    // -- Lateral grip (exponential decay; handbrake loosens it) --
    const grip = controls.handbrake ? cfg.handbrakeGrip : cfg.grip;
    vL *= Math.exp(-grip * dt);

    // -- Recompose & integrate --
    this.velX = fwdX * vF + rightX * vL;
    this.velZ = fwdZ * vF + rightZ * vL;
    this.x += this.velX * dt;
    this.z += this.velZ * dt;
    this.speed = vF;
  }

  /** Interpolated transform for rendering between fixed ticks. */
  getRenderState(alpha, out = {}) {
    out.x = this.prevX + (this.x - this.prevX) * alpha;
    out.z = this.prevZ + (this.z - this.prevZ) * alpha;
    out.heading = lerpAngle(this.prevHeading, this.heading, alpha);
    out.speed = this.speed;
    out.steer = this.steer;
    return out;
  }

  get speedMph() {
    return Math.abs(this.speed) * 2.23694;
  }
}
