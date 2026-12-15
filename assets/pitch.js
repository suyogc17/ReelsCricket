import * as THREE from 'three';

// V0.4.3: deterministic procedural ground textures; original scene dimensions.
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function maps(kind, maxAnisotropy) {
  const random = rng(kind === 'grass' ? 4341 : 4342);
  const size = 512;
  const canvas = document.createElement('canvas');
  const height = document.createElement('canvas');
  canvas.width = canvas.height = height.width = height.height = size;
  const ctx = canvas.getContext('2d'),
    hc = height.getContext('2d');
  const color = ctx.createImageData(size, size),
    bump = hc.createImageData(size, size);
  const grass = kind === 'grass';
  const base = grass ? [52, 83, 43] : [153, 126, 89];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size;
      // Periodic waves avoid obvious seams when the textures repeat.
      const broad =
        6 * Math.sin(u * Math.PI * 4 + Math.sin(v * Math.PI * 2)) +
        5 * Math.cos(v * Math.PI * 6 + u * Math.PI * 2);
      const streak = grass
        ? 3 * Math.sin(u * Math.PI * 32 + Math.cos(v * Math.PI * 4))
        : 4 * Math.sin(u * Math.PI * 8 + Math.sin(v * Math.PI * 4));
      const grain = (random() - 0.5) * (grass ? 18 : 30);
      const value = broad + streak + grain;
      const i = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        color.data[i + c] = base[c] + value;
        bump.data[i + c] = 128 + grain * 2 + streak;
      }
      color.data[i + 3] = bump.data[i + 3] = 255;
    }
  ctx.putImageData(color, 0, 0);
  hc.putImageData(bump, 0, 0);
  // Fine blades and soil flecks. Restrained contrast to reduce shimmer in motion.
  for (let i = 0; i < (grass ? 19000 : 12000); i++) {
    ctx.fillStyle = grass
      ? random() < 0.5
        ? 'rgba(111,136,70,.18)'
        : 'rgba(20,45,23,.17)'
      : random() < 0.5
      ? 'rgba(210,183,132,.18)'
      : 'rgba(75,53,32,.17)';
    ctx.fillRect(
      random() * size,
      random() * size,
      grass ? 1 : 1 + random(),
      grass ? 2 + random() * 3 : 1 + random()
    );
  }
  const result = [canvas, height].map((c, i) => {
    const t = new THREE.CanvasTexture(c);
    if (i === 0) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
    t.repeat.set(grass ? 48 : 1, grass ? 48 : 4);
    return t;
  });
  return result;
}
export function createPitch({ maxAnisotropy = 1 } = {}) {
  const group = new THREE.Group();
  const [grassMap, grassBump] = maps('grass', maxAnisotropy);
  const [soilMap, soilBump] = maps('soil', maxAnisotropy);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: grassMap,
      bumpMap: grassBump,
      bumpScale: 0.009,
      roughness: 0.98,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
  // Broad mowing bands: separate geometry, without repeating a high-contrast stripe in every tile.
  const stripeMaterial = new THREE.MeshStandardMaterial({
    color: 0xdce5c7,
    map: grassMap,
    bumpMap: grassBump,
    bumpScale: 0.008,
    roughness: 0.98,
  });
  const stripeGeo = new THREE.PlaneGeometry(200, 3.8);
  const stripes = new THREE.InstancedMesh(stripeGeo, stripeMaterial, 8);
  const dummy = new THREE.Object3D();
  dummy.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    // UVs cover only the strip's depth, preventing stretched grass.
    dummy.position.set(0, 0.0015, -28 + i * 8);
    dummy.updateMatrix();
    stripes.setMatrixAt(i, dummy.matrix);
  }
  // Remap to physical strip size relative to the original 200 x 200 floor.
  const uv = stripeGeo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * 3.8) / 200);
  uv.needsUpdate = true;
  stripes.instanceMatrix.needsUpdate = true;
  stripes.receiveShadow = true;
  group.add(stripes);
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 14),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: soilMap,
      bumpMap: soilBump,
      bumpScale: 0.024,
      roughness: 0.96,
    })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.012;
  pitch.receiveShadow = true;
  group.add(pitch);
  // Low-contrast worn areas close to the wicket, using transparent procedural decals.
  const wear = document.createElement('canvas');
  wear.width = wear.height = 128;
  const wc = wear.getContext('2d');
  const grad = wc.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(76,49,26,.30)');
  grad.addColorStop(0.55, 'rgba(100,72,42,.18)');
  grad.addColorStop(1, 'rgba(100,72,42,0)');
  wc.fillStyle = grad;
  wc.fillRect(0, 0, 128, 128);
  const wearMap = new THREE.CanvasTexture(wear);
  wearMap.colorSpace = THREE.SRGBColorSpace;
  const wearMat = new THREE.MeshStandardMaterial({
    map: wearMap,
    transparent: true,
    depthWrite: false,
    roughness: 1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  for (const z of [0.8, -0.8, 5.3, -5.3]) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.2), wearMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(0, 0.016, z);
    group.add(patch);
  }
  const crease = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 0.045),
    new THREE.MeshStandardMaterial({ color: '#e6e2cf', roughness: 1 })
  );
  crease.rotation.x = -Math.PI / 2;
  crease.position.set(0, 0.025, 1.2);
  group.add(crease);
  return { group, floor, pitch, crease };
}
