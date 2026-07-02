import * as THREE from 'three';

/**
 * Shared outdoor environment: sky, lighting, ground.
 * Low-poly, flat-shaded. Level modules (Forecourt, Showroom) build on top.
 */

export const GROUND_SIZE = 220; // metres square of drivable-ish world

// Simple two-colour gradient sky on an inverted dome — cheap, no textures.
function createSkyDome() {
  const geo = new THREE.SphereGeometry(500, 24, 12);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x5aa9e6) }, // zenith blue
      bottomColor: { value: new THREE.Color(0xdfeaf2) }, // hazy horizon
      offset: { value: 20 },
      exponent: { value: 0.7 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
        float t = pow(max(h, 0.0), exponent);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(geo, mat);
  dome.name = 'skyDome';
  return dome;
}

function createLighting(scene) {
  // Soft ambient fill: sky blue from above, tarmac grey bounce from below.
  const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x8a8a80, 0.9);
  hemi.position.set(0, 60, 0);
  scene.add(hemi);

  // Key "sun" light with shadows.
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.6);
  sun.position.set(40, 60, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 180;
  const s = 70; // shadow frustum half-size covering the play area
  sun.shadow.camera.left = -s;
  sun.shadow.camera.right = s;
  sun.shadow.camera.top = s;
  sun.shadow.camera.bottom = -s;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  return { hemi, sun };
}

function createGround(scene) {
  // Grass base extending to the horizon.
  const grass = new THREE.Mesh(
    new THREE.CircleGeometry(GROUND_SIZE * 2, 32),
    new THREE.MeshLambertMaterial({ color: 0x6fae5c, flatShading: true }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  grass.name = 'grass';
  scene.add(grass);

  // Central tarmac apron — this is where M2's test drive happens.
  const tarmac = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshLambertMaterial({ color: 0x53545a, flatShading: true }),
  );
  tarmac.rotation.x = -Math.PI / 2;
  tarmac.position.y = 0.02; // sit just above the grass to avoid z-fighting
  tarmac.receiveShadow = true;
  tarmac.name = 'tarmac';
  scene.add(tarmac);

  // Faded bay lines so speed/scale reads even before props exist.
  const lineMat = new THREE.MeshLambertMaterial({ color: 0xd8d8d2 });
  const lineGeo = new THREE.PlaneGeometry(0.15, 6);
  for (let i = -4; i <= 4; i++) {
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(i * 3.2, 0.03, -20);
    scene.add(line);
  }
}

export function createEnvironment() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xdfeaf2, 120, 480); // matches sky horizon colour

  scene.add(createSkyDome());
  const lights = createLighting(scene);
  createGround(scene);

  return { scene, lights };
}
