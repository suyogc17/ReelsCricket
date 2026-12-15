import * as THREE from 'three';

// V0.4.1: stylized equipment geometry, not a manufacturer-specific model.
// Preserve V0.3 world scale, pivot positions and animation handles.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createWoodTexture() {
  const random = seededRandom(4107);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c5a77e';
  ctx.fillRect(0, 0, 512, 1024);

  // Broad tonal variation under finer longitudinal fibers.
  for (let i = 0; i < 95; i++) {
    const x = random() * 512;
    const w = 5 + random() * 23;
    ctx.fillStyle =
      random() < 0.5 ? 'rgba(91,57,27,0.035)' : 'rgba(255,238,201,0.055)';
    ctx.fillRect(x, 0, w, 1024);
  }
  for (let i = 0; i < 1300; i++) {
    const x = random() * 512;
    const bend = (random() - 0.5) * 11;
    const dark = random() < 0.52;
    ctx.beginPath();
    ctx.strokeStyle = dark ? 'rgba(75,43,19,0.12)' : 'rgba(255,240,210,0.15)';
    ctx.lineWidth = 0.2 + random() * 1.3;
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + bend, 260, x - bend * 0.5, 770, x, 1024);
    ctx.stroke();
  }
  // Fine pores and short grain marks, not large artificial scratches.
  for (let i = 0; i < 5500; i++) {
    ctx.fillStyle =
      random() < 0.5 ? 'rgba(78,50,29,0.07)' : 'rgba(255,245,221,0.07)';
    ctx.fillRect(
      random() * 512,
      random() * 1024,
      0.6 + random(),
      1 + random() * 6
    );
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function lathe(profile, segments = 64) {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments
  );
}

function createStumpGeometry() {
  // Original pivot: y=1.15. Crown groove floor sits at world y=2.318,
  // leaving slight clearance beneath the 0.020-radius bail spigot.
  const geometry = lathe([
    [0, -1.15],
    [0.058, -1.15],
    [0.065, -1.143],
    [0.065, -1.08],
    [0.062, -0.72],
    [0.059, 0],
    [0.056, 0.8],
    [0.055, 1.115],
    [0.055, 1.158],
    [0.053, 1.174],
    [0.049, 1.182],
    [0.041, 1.182],
    [0.032, 1.182],
    [0.023, 1.182],
    [0.014, 1.182],
    [0.007, 1.182],
    [0, 1.182],
  ]);
  // A shallow saddle along world X, matching the bail orientation.
  const positions = geometry.getAttribute('position');
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i);
    if (y <= 1.158) continue;
    const z = Math.abs(positions.getZ(i));
    const grooveRadius = 0.022;
    const grooveY = 1.19 - Math.sqrt(Math.max(0, grooveRadius ** 2 - z ** 2));
    const depth = Math.max(0, 1.182 - grooveY);
    const crown = Math.min(1, (y - 1.158) / 0.024);
    positions.setY(i, y - depth * crown);
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function createBailGeometry(side) {
  // Local Y is the bail's long axis. Rotating +PI/2 about Z maps +Y to -X.
  // Longer outer spigot and shorter inner spigot; inner tips leave a small
  // gap of 0.008 scene units (not a real-world specification).
  const low = side === 1 ? -0.18 : -0.151;
  const high = side === -1 ? 0.18 : 0.151;
  return lathe([
    [0, low],
    [0.013, low],
    [0.02, low + 0.004],
    [0.02, -0.112],
    [0.026, -0.106],
    [0.036, -0.102],
    [0.041, -0.092],
    [0.043, -0.074],
    [0.043, 0.074],
    [0.041, 0.092],
    [0.036, 0.102],
    [0.026, 0.106],
    [0.02, 0.112],
    [0.02, high - 0.004],
    [0.013, high],
    [0, high],
  ]);
}

export function createWicket() {
  const group = new THREE.Group();
  const woodTexture = createWoodTexture();
  const wood = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    map: woodTexture,
    bumpMap: woodTexture,
    bumpScale: 0.003,
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.15,
    clearcoatRoughness: 0.5,
  });
  const stumpGeometry = createStumpGeometry();
  const stumps = [];
  for (let i = -1; i <= 1; i++) {
    const stump = new THREE.Mesh(stumpGeometry, wood);
    stump.position.set(i * 0.31, 1.15, 0);
    stump.castShadow = true;
    stump.receiveShadow = true;
    group.add(stump);
    stumps.push(stump);
  }

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 128;
  const glowCtx = glowCanvas.getContext('2d');
  const gradient = glowCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.15, 'rgba(255,255,255,0.7)');
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.2)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  glowCtx.fillStyle = gradient;
  glowCtx.fillRect(0, 0, 128, 128);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);

  const bails = [],
    bailGlows = [],
    bailLights = [];
  for (const side of [-1, 1]) {
    // Separate materials are required: the timeline changes emissiveIntensity.
    const material = new THREE.MeshPhysicalMaterial({
      color: '#e3c8a0',
      roughness: 0.32,
      metalness: 0,
      clearcoat: 0.38,
      clearcoatRoughness: 0.27,
      emissive: '#ff1200',
      emissiveIntensity: 0,
    });
    const bail = new THREE.Mesh(createBailGeometry(side), material);
    bail.rotation.z = Math.PI / 2;
    bail.position.set(side * 0.155, 2.34, 0);
    bail.castShadow = true;
    bail.receiveShadow = true;
    group.add(bail);
    bails.push(bail);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#ff1800',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.scale.set(0.85, 0.85, 1);
    bail.add(glow);
    bailGlows.push(glow);
    const light = new THREE.PointLight('#ff2200', 0, 2);
    bail.add(light);
    bailLights.push(light);
  }
  return { group, stumps, bails, bailGlows, bailLights };
}
