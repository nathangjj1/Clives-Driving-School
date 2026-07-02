import * as THREE from 'three';

/**
 * Asset helpers. Every user-suppliable image loads by stable path (see
 * ASSETS.md) with a code-generated fallback, so gameplay never blocks on
 * missing art.
 */

const loader = new THREE.TextureLoader();

/** Resolve a path under /public respecting the Vite base. */
export function assetUrl(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}

/**
 * Try to load a texture; until it arrives (or if it 404s) the returned
 * texture shows the canvas drawn by `drawFallback(ctx, w, h)`.
 */
export function textureWithFallback(path, width, height, drawFallback) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  drawFallback(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  loader.load(assetUrl(path), (loaded) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    texture.image = loaded.image;
    texture.needsUpdate = true;
  }, undefined, () => {
    /* missing file: keep the placeholder canvas */
  });

  return texture;
}
