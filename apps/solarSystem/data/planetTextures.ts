export const resolveAssetUri = (asset: any): string =>
  typeof asset === 'string' ? asset : asset?.uri || asset?.default || String(asset);

export const EQUIRECTANGULAR_TEXTURES: Record<string, string> = {
  sun: resolveAssetUri(require('../assets/textures/sun.jpg')),
  mercury: resolveAssetUri(require('../assets/textures/mercury.jpg')),
  venus: resolveAssetUri(require('../assets/textures/venus.jpg')),
  earth: resolveAssetUri(require('../assets/textures/earth.jpg')),
  mars: resolveAssetUri(require('../assets/textures/mars.jpg')),
  jupiter: resolveAssetUri(require('../assets/textures/jupiter.jpg')),
  saturn: resolveAssetUri(require('../assets/textures/saturn.jpg')),
  uranus: resolveAssetUri(require('../assets/textures/uranus.jpg')),
  neptune: resolveAssetUri(require('../assets/textures/neptune.jpg')),
  pluto: resolveAssetUri(require('../assets/textures/pluto.jpg')),
};

export const SATURN_RING_TEXTURE: string = resolveAssetUri(
  require('../assets/textures/saturn_ring.png')
);
