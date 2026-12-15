import * as THREE from 'three';

// Scene and layout
document.body.innerHTML = '';
document.body.style.cssText = `
  margin: 0;
  background: #050505;
  display: grid;
  place-items: center;
  height: 100vh;
  overflow: hidden;
`;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#080b10');

const camera = new THREE.PerspectiveCamera(38, 9 / 16, 0.1, 100);
camera.position.set(3, 1.4, 6.5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

document.body.appendChild(renderer.domElement);

function resize() {
  const width = Math.min(window.innerWidth, (window.innerHeight * 9) / 16);
  renderer.setSize(width, (width * 16) / 9);
}
resize();
window.addEventListener('resize', resize);

// Cricket ball group
const ball = new THREE.Group();
scene.add(ball);

// Procedural leather texture
const canvas = document.createElement('canvas');
canvas.width = canvas.height = 512;

const ctx = canvas.getContext('2d');
const pixels = ctx.createImageData(512, 512);

for (let i = 0; i < pixels.data.length; i += 4) {
  const shade = 100 + Math.random() * 120;
  pixels.data[i] = shade;
  pixels.data[i + 1] = shade;
  pixels.data[i + 2] = shade;
  pixels.data[i + 3] = 255;
}
ctx.putImageData(pixels, 0, 0);

const leatherTexture = new THREE.CanvasTexture(canvas);

// Red leather material
const leather = new THREE.MeshPhysicalMaterial({
  color: '#870d19',
  roughness: 0.38,
  metalness: 0,
  clearcoat: 0.35,
  bumpMap: leatherTexture,
  bumpScale: 0.018,
});

// Ball body
const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), leather);
sphere.castShadow = true;
ball.add(sphere);

// Raised central seam
const seamMaterial = new THREE.MeshStandardMaterial({
  color: '#43070d',
  roughness: 0.65,
});

const seam = new THREE.Mesh(
  new THREE.TorusGeometry(0.997, 0.032, 16, 160),
  seamMaterial
);
ball.add(seam);

// White stitching material
const thread = new THREE.MeshStandardMaterial({
  color: '#e5d8b7',
  roughness: 0.85,
});

// Stitching around both sides of the seam
function surfacePoint(angle, z) {
  const radius = Math.sqrt(1 - z * z) + 0.012;

  return new THREE.Vector3(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    z
  );
}

for (let i = 0; i < 80; i++) {
  const angle = (i * Math.PI * 2) / 80;

  for (const side of [-1, 1]) {
    const curve = new THREE.QuadraticBezierCurve3(
      surfacePoint(angle - 0.015, side * 0.045),
      surfacePoint(angle, side * 0.075),
      surfacePoint(angle + 0.015, side * 0.105)
    );

    const stitch = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 8, 0.009, 6),
      thread
    );

    ball.add(stitch);
  }
}

// Cinematic lighting
const ambient = new THREE.HemisphereLight('#c9d8ff', '#221016', 1.2);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight('#fff0dc', 3.5);
keyLight.position.set(3, 5, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#6495ff', 3);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);

const fillLight = new THREE.PointLight('#ff8060', 12);
fillLight.position.set(-3, 0, 3);
scene.add(fillLight);

// Studio floor
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({
    color: '#10151d',
    roughness: 0.85,
  })
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.3;
floor.receiveShadow = true;
scene.add(floor);

// Animation

// CRICKET PITCH
floor.position.y = 0;

const pitch = new THREE.Mesh(
  new THREE.PlaneGeometry(3, 14),
  new THREE.MeshStandardMaterial({
    color: '#a28b65',
    roughness: 0.95,
  })
);

pitch.rotation.x = -Math.PI / 2;
pitch.position.y = 0.012;
pitch.receiveShadow = true;
scene.add(pitch);

// Wooden material
const wood = new THREE.MeshStandardMaterial({
  color: '#c6a477',
  roughness: 0.6,
});

// THREE STUMPS
for (let i = -1; i <= 1; i++) {
  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 2.3, 32),
    wood
  );

  stump.position.set(i * 0.31, 1.15, 0);
  stump.castShadow = true;
  scene.add(stump);
}

// LED BAILS
const bails = [];

for (const side of [-1, 1]) {
  const material = new THREE.MeshStandardMaterial({
    color: '#d5b487',
    emissive: '#ff1200',
    emissiveIntensity: 0,
  });

  const bail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.38, 24),
    material
  );

  bail.rotation.z = Math.PI / 2;
  bail.position.set(side * 0.155, 2.34, 0);

  scene.add(bail);
  bails.push(bail);
}

// WHITE CREASE
const crease = new THREE.Mesh(
  new THREE.PlaneGeometry(3, 0.045),
  new THREE.MeshBasicMaterial({
    color: '#ffffff',
  })
);

crease.rotation.x = -Math.PI / 2;
crease.position.set(0, 0.025, 1.2);
scene.add(crease);

// Adjust cricket ball size
ball.scale.setScalar(0.115);

leather.roughness = 0.55;
leather.clearcoat = 0.12;

// Camera
camera.position.set(3.5, 2.5, 6.5);
camera.lookAt(0, 1.2, 0.6);

// ========================================
// CINEMATIC CRICKET STADIUM
// ========================================

// Night atmosphere
scene.background = new THREE.Color('#080d19');
scene.fog = new THREE.FogExp2('#080d19', 0.025);

// Procedural surface textures
function createSurfaceTexture(base, variation, striped) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Surface detail
  for (let i = 0; i < 45000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;

    ctx.globalAlpha = Math.random() * 0.4;
    ctx.fillStyle = variation;

    ctx.fillRect(x, y, 1 + Math.random() * 2, 3);
  }

  ctx.globalAlpha = 1;

  // Mowing stripes
  if (striped) {
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    ctx.fillRect(0, 0, 256, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  return texture;
}

// GRASS
const grassTexture = createSurfaceTexture('#34572b', '#89a65a', true);

grassTexture.repeat.set(40, 40);

floor.material.color.set('#ffffff');
floor.material.map = grassTexture;
floor.material.roughness = 0.95;
floor.material.needsUpdate = true;

// CRICKET PITCH TEXTURE
const pitchTexture = createSurfaceTexture('#a38a63', '#625037', false);

pitchTexture.repeat.set(1, 4);

pitch.material.color.set('#ffffff');
pitch.material.map = pitchTexture;
pitch.material.bumpMap = pitchTexture;
pitch.material.bumpScale = 0.025;
pitch.material.needsUpdate = true;

// STADIUM SEATING
const standMaterial = new THREE.MeshStandardMaterial({
  color: '#243346',
  roughness: 0.85,
  side: THREE.DoubleSide,
});

const riserMaterial = new THREE.MeshStandardMaterial({
  color: '#141e2c',
  roughness: 0.9,
  side: THREE.DoubleSide,
});

for (let i = 0; i < 12; i++) {
  const radius = 16 + i * 0.65;
  const height = 0.4 + i * 0.38;

  const tier = new THREE.Mesh(
    new THREE.RingGeometry(radius, radius + 0.65, 128),
    standMaterial
  );

  tier.rotation.x = -Math.PI / 2;
  tier.position.y = height;

  scene.add(tier);

  const riser = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.38, 128, 1, true),
    riserMaterial
  );

  riser.position.y = height - 0.19;

  scene.add(riser);
}

// STADIUM FLOODLIGHTS
const towerMaterial = new THREE.MeshStandardMaterial({
  color: '#657080',
  metalness: 0.6,
  roughness: 0.4,
});

const lampMaterial = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#dceaff',
  emissiveIntensity: 6,
});

for (let i = 0; i < 6; i++) {
  const angle = (i * Math.PI * 2) / 6;

  const x = Math.cos(angle) * 19;
  const z = Math.sin(angle) * 19;

  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.23, 11, 16),
    towerMaterial
  );

  tower.position.set(x, 5.5, z);
  scene.add(tower);

  const panel = new THREE.Group();

  panel.position.set(x, 11, z);
  panel.lookAt(0, 1, 0);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.3, 0.18),
    towerMaterial
  );

  panel.add(backing);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.31, 0.15),
        lampMaterial
      );

      lamp.position.set((col - 2.5) * 0.38, (row - 1) * 0.38, 0.15);

      panel.add(lamp);
    }
  }

  scene.add(panel);
}

// CINEMATIC LIGHTING
ambient.intensity = 0.6;

keyLight.color.set('#e5edff');
keyLight.intensity = 3.5;
keyLight.position.set(5, 9, 4);

keyLight.shadow.camera.left = -6;
keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 6;
keyLight.shadow.camera.bottom = -6;
keyLight.shadow.camera.updateProjectionMatrix();

keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.normalBias = 0.025;

rimLight.color.set('#759bff');
rimLight.intensity = 2.5;

fillLight.intensity = 3;

// Final colour grading
renderer.toneMappingExposure = 1.1;

// ========================================
// REALISTIC WOOD MATERIAL
// ========================================

const woodCanvas = document.createElement('canvas');
woodCanvas.width = 512;
woodCanvas.height = 1024;

const woodCtx = woodCanvas.getContext('2d');

woodCtx.fillStyle = '#c4a277';
woodCtx.fillRect(0, 0, 512, 1024);

// Generate natural wood grain
for (let i = 0; i < 1800; i++) {
  const x = Math.random() * 512;

  woodCtx.beginPath();

  woodCtx.strokeStyle =
    Math.random() > 0.5 ? 'rgba(65,35,12,0.10)' : 'rgba(255,235,195,0.12)';

  woodCtx.lineWidth = 0.3 + Math.random() * 2;

  woodCtx.moveTo(x, 0);

  woodCtx.bezierCurveTo(
    x + Math.random() * 8 - 4,
    300,
    x + Math.random() * 8 - 4,
    700,
    x,
    1024
  );

  woodCtx.stroke();
}

const woodTexture = new THREE.CanvasTexture(woodCanvas);

woodTexture.colorSpace = THREE.SRGBColorSpace;

wood.color.set('#ffffff');
wood.map = woodTexture;
wood.bumpMap = woodTexture;
wood.bumpScale = 0.008;
wood.roughness = 0.48;
wood.needsUpdate = true;

// ========================================
// IMPROVED BAILS
// ========================================

bails.forEach((bail) => {
  bail.geometry.dispose();

  bail.geometry = new THREE.CylinderGeometry(0.042, 0.042, 0.29, 32);

  bail.material.roughness = 0.4;
  bail.castShadow = true;
});

// ========================================
// CINEMATIC LED GLOW
// ========================================

const glowCanvas = document.createElement('canvas');
glowCanvas.width = glowCanvas.height = 128;

const glowCtx = glowCanvas.getContext('2d');

const glowGradient = glowCtx.createRadialGradient(64, 64, 0, 64, 64, 64);

glowGradient.addColorStop(0, 'rgba(255,255,255,1)');
glowGradient.addColorStop(0.15, 'rgba(255,255,255,0.7)');
glowGradient.addColorStop(0.4, 'rgba(255,255,255,0.2)');
glowGradient.addColorStop(1, 'rgba(255,255,255,0)');

glowCtx.fillStyle = glowGradient;
glowCtx.fillRect(0, 0, 128, 128);

const glowTexture = new THREE.CanvasTexture(glowCanvas);

const bailGlows = [];
const bailLights = [];

bails.forEach((bail) => {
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
});

// Improve cricket ball material
leather.color.set('#680b14');
leather.roughness = 0.58;
leather.clearcoat = 0.08;
leather.bumpScale = 0.025;

// ========================================
// LED BAIL - ELECTRONICS CUTAWAY
// ========================================

const electronics = new THREE.Group();
electronics.position.set(0, 12, 0);
scene.add(electronics);

// Transparent outer casing
const casing = new THREE.Mesh(
  new THREE.CylinderGeometry(0.22, 0.22, 2.1, 48, 1, true),
  new THREE.MeshPhysicalMaterial({
    color: '#d8e7ff',
    transparent: true,
    opacity: 0.15,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
);

casing.rotation.z = Math.PI / 2;
electronics.add(casing);

// Circuit board
const pcb = new THREE.Mesh(
  new THREE.BoxGeometry(1.35, 0.035, 0.26),
  new THREE.MeshStandardMaterial({
    color: '#176344',
    roughness: 0.5,
  })
);

pcb.position.y = -0.045;
electronics.add(pcb);

// Microprocessor
const processor = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.09, 0.22),
  new THREE.MeshStandardMaterial({
    color: '#101318',
    roughness: 0.35,
  })
);

processor.position.set(0, 0.02, 0);
electronics.add(processor);

// Metallic components and processor pins
const metal = new THREE.MeshStandardMaterial({
  color: '#c8cbd0',
  metalness: 0.8,
  roughness: 0.3,
});

for (let i = 0; i < 8; i++) {
  for (const side of [-1, 1]) {
    const pin = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.025, 0.07),
      metal
    );

    pin.position.set((i - 3.5) * 0.036, -0.005, side * 0.13);

    electronics.add(pin);
  }
}

// Illustrative battery
const battery = new THREE.Mesh(
  new THREE.CylinderGeometry(0.095, 0.095, 0.45, 32),
  metal
);

battery.rotation.z = Math.PI / 2;
battery.position.set(0.35, 0.09, 0);
electronics.add(battery);

// LED components
const internalLEDs = [];

for (let i = 0; i < 6; i++) {
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 16, 16),
    new THREE.MeshStandardMaterial({
      color: '#ff3020',
      emissive: '#ff1100',
      emissiveIntensity: 0,
    })
  );

  led.position.set((i - 2.5) * 0.23, 0.03, 0.15);

  electronics.add(led);
  internalLEDs.push(led);
}

// Illustrative end-contact indicators
const contactIndicators = [];

for (const side of [-1, 1]) {
  const contact = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.13, 32),
    new THREE.MeshStandardMaterial({
      color: '#d4af37',
      metalness: 0.65,
      roughness: 0.3,
      emissive: '#00ff66',
      emissiveIntensity: 0,
    })
  );

  contact.rotation.z = Math.PI / 2;
  contact.position.x = side * 0.98;

  electronics.add(contact);
  contactIndicators.push(contact);
}

electronics.visible = false;

// ANIMATION

// ========================================
// CINEMATIC SUBTITLES AND BRANDING
// ========================================

const stage = document.createElement('div');

stage.style.cssText = `
  position: relative;
  overflow: hidden;
  line-height: 0;
`;

document.body.appendChild(stage);
stage.appendChild(renderer.domElement);

// Branding
const branding = document.createElement('div');

branding.style.cssText = `
  position: absolute;
  top: 5%;
  width: 100%;
  text-align: center;
  color: rgba(255,255,255,0.8);
  font-family: Arial, sans-serif;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 3px;
  line-height: 1.4;
  pointer-events: none;
`;

branding.innerHTML = 'THE CRICKET LAB';
stage.appendChild(branding);

// Subtitle container
const subtitle = document.createElement('div');

subtitle.style.cssText = `
  position: absolute;
  bottom: 24%;
  left: 7%;
  right: 7%;
  text-align: center;
  font-family: Arial, sans-serif;
  font-weight: 700;
  color: white;
  line-height: 1.4;
  pointer-events: none;
`;

stage.appendChild(subtitle);

// Technical label
const technicalLabel = document.createElement('div');

technicalLabel.style.cssText = `
  position: absolute;
  top: 15%;
  left: 5%;
  right: 5%;
  text-align: center;
  font-family: Arial, sans-serif;
  font-weight: 800;
  letter-spacing: 1px;
  color: #ffcf57;
  line-height: 1.3;
  pointer-events: none;
`;

stage.appendChild(technicalLabel);

// Subtitle timeline
const captions = [
  {
    start: 0,
    end: 2,
    text: 'Ball stumps se takrate hi...',
  },
  {
    start: 2,
    end: 4,
    text: 'ye <em>lights</em> kaise jal jaati hain?',
  },
  {
    start: 4,
    end: 6.5,
    text: 'Iske peeche hai ek smart technology.',
  },
  {
    start: 6.5,
    end: 9,
    text: 'Jise <em>Zing Wicket System</em> kehte hain.',
  },
  {
    start: 9,
    end: 12,
    text: 'Har bail ke andar ek <em>microprocessor</em> hota hai.',
  },
  {
    start: 12,
    end: 15,
    text: 'Jo uske dono ends ko monitor karta hai.',
  },
  {
    start: 15,
    end: 18,
    text: 'Jaise hi dono ends alag hote hain...',
  },
  {
    start: 18,
    end: 21,
    text: 'LED sirf <em>1 millisecond</em> mein flash karti hai.',
  },
  {
    start: 21,
    end: 24,
    text: 'Isse third umpire ko exact moment...',
  },
  {
    start: 24,
    end: 27,
    text: '<em>Run-out</em> aur <em>stumping</em> mein identify karne mein madad milti hai.',
  },
  {
    start: 27,
    end: 30,
    text: 'Cricket mein technology bhi <em>game changer</em> hai!',
  },
];

let previousCaption = -1;

function updateSubtitles(t) {
  const index = captions.findIndex((c) => t >= c.start && t < c.end);

  const width = renderer.domElement.clientWidth;

  subtitle.style.fontSize = `${Math.max(14, width * 0.046)}px`;

  technicalLabel.style.fontSize = `${Math.max(16, width * 0.055)}px`;

  if (index !== previousCaption) {
    previousCaption = index;

    if (index >= 0) {
      subtitle.innerHTML = `
        <span style="
          background: rgba(5,10,17,0.88);
          padding: 7px 12px;
          border-radius: 9px;
          box-decoration-break: clone;
          -webkit-box-decoration-break: clone;
        ">
          ${captions[index].text.replaceAll(
            '<em>',
            '<em style="color:#ffcf57;font-style:normal">'
          )}
        </span>
      `;
    } else {
      subtitle.innerHTML = '';
    }
  }

  if (index >= 0) {
    const elapsed = t - captions[index].start;

    subtitle.style.opacity = Math.min(1, elapsed / 0.18);

    subtitle.style.transform = `translateY(${Math.max(0, 8 - elapsed * 45)}px)`;
  }

  // Scene-specific labels
  if (t < 4) {
    technicalLabel.innerHTML = 'HOW LED STUMPS WORK';
  } else if (t < 9) {
    technicalLabel.innerHTML = 'ZING WICKET SYSTEM';
  } else if (t < 15) {
    technicalLabel.innerHTML =
      'INSIDE THE BAIL<br><small>ILLUSTRATIVE MODEL</small>';
  } else if (t < 21) {
    technicalLabel.innerHTML = 'CONTACT DETECTION';
  } else if (t < 27) {
    technicalLabel.innerHTML = '1 MILLISECOND';
  } else {
    technicalLabel.innerHTML = 'FOLLOW FOR MORE<br>CRICKET SCIENCE';
  }
}

// ========================================
// 30-SECOND REEL TIMELINE
// ========================================

let startTime;

// Reset wicket before each scene
function resetWicket() {
  bails.forEach((bail, i) => {
    const side = i === 0 ? -1 : 1;

    bail.position.set(side * 0.155, 2.34, 0);

    bail.rotation.set(0, 0, Math.PI / 2);
    bail.material.emissiveIntensity = 0;
  });
}

// Reusable impact animation
function playImpact(t, impactTime) {
  if (t < impactTime) {
    const p = t / impactTime;

    ball.position.set(0, 1.25 + p * 0.9, 2.8 - p * 2.63);

    ball.rotation.x = t * 8;
  } else {
    const p = t - impactTime;

    ball.position.set(p * 0.45, Math.max(0.13, 2.15 - p * p), 0.17 + p * 0.65);

    ball.rotation.x = t * 8;

    bails.forEach((bail, i) => {
      const side = i === 0 ? -1 : 1;

      bail.position.set(
        side * (0.155 + p * 0.65),
        Math.max(0.06, 2.34 + p * 1.4 - p * p),
        -p * 0.65
      );

      bail.rotation.z = Math.PI / 2 + p * side * 3;

      bail.rotation.x = p * 2;

      bail.material.emissiveIntensity = 5;
    });
  }
}

function animate(time) {
  if (startTime === undefined) {
    startTime = time;
  }

  const t = ((time - startTime) / 1000) % 30;

  resetWicket();

  electronics.visible = false;
  ball.visible = true;

  internalLEDs.forEach((led) => {
    led.material.emissiveIntensity = 0;
  });

  contactIndicators.forEach((contact) => {
    contact.material.emissiveIntensity = 0;
  });

  // SCENE 1: Opening impact
  if (t < 4) {
    playImpact(t, 1.8);

    camera.position.set(2.8 - t * 0.15, 2.5, 4.8);

    camera.lookAt(0, 1.8, 0.2);
  }

  // SCENE 2: Reveal the bails
  else if (t < 9) {
    const p = (t - 4) / 5;

    ball.visible = false;

    camera.position.set(1.5 - p * 0.9, 2.9, 3.2 - p * 0.9);

    camera.lookAt(0, 2.28, 0);
  }

  // SCENE 3: Electronics cutaway
  else if (t < 15) {
    const p = (t - 9) / 6;

    electronics.visible = true;
    ball.visible = false;

    electronics.rotation.y = Math.sin(p * 2) * 0.35;
    electronics.rotation.z = 0.2;

    camera.position.set(0.5, 13.2, 6.8 - p * 0.6);

    camera.lookAt(0, 12, 0);
  }

  // SCENE 4: Contact detection
  else if (t < 21) {
    const p = t - 15;

    electronics.visible = true;
    ball.visible = false;

    electronics.rotation.y = 0;
    electronics.rotation.z = 0;

    camera.position.set(0, 13.1, 6.5);
    camera.lookAt(0, 12, 0);

    contactIndicators[0].material.emissiveIntensity = p > 1 ? 3 : 0;

    contactIndicators[1].material.emissiveIntensity = p > 3 ? 3 : 0;

    internalLEDs.forEach((led) => {
      led.material.emissiveIntensity = p > 3 ? 6 : 0;
    });
  }

  // SCENE 5: Cinematic replay
  else if (t < 27) {
    const p = t - 21;

    playImpact(p * 0.65, 1.8);

    camera.position.set(2.2 + p * 0.15, 2.7, 3.8 + p * 0.15);

    camera.lookAt(0, 1.9, 0.2);
  }

  // SCENE 6: Closing shot
  else {
    const p = t - 27;

    ball.position.set(0.6, 0.115, 0.8);

    camera.position.set(2.8, 2.2, 5.5 + p * 0.3);

    camera.lookAt(0, 1.2, 0);
  }

  // Synchronize LED effects
  bails.forEach((bail, i) => {
    const active = bail.material.emissiveIntensity > 0;

    bailGlows[i].material.opacity = active ? 0.85 : 0;

    bailLights[i].intensity = active ? 2.5 : 0;
  });
  updateSubtitles(t);
  renderer.render(scene, camera);
  drawExportFrame(t, time);
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// ========================================
// VIDEO EXPORT ENGINE
// ========================================

const exportCanvas = document.createElement('canvas');
exportCanvas.width = 1080;
exportCanvas.height = 1920;

const exportCtx = exportCanvas.getContext('2d');

let videoRecorder = null;
let videoStream = null;
let recordedChunks = [];
let isExporting = false;
let originalSize;
let originalPixelRatio;

// Download button
const exportButton = document.createElement('button');

exportButton.innerText = 'Download Video';

exportButton.style.cssText = `
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 14px 22px;
  background: #ffcf57;
  color: #111;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
  z-index: 9999;
`;

document.body.appendChild(exportButton);

// Draw animation and text onto export canvas
function drawExportFrame(t, time) {
  if (!isExporting) return;

  if (time - startTime >= 30000) {
    if (videoRecorder.state === 'recording') {
      videoRecorder.stop();
    }
    return;
  }

  const w = exportCanvas.width;
  const h = exportCanvas.height;

  exportCtx.clearRect(0, 0, w, h);

  // Capture Three.js animation
  exportCtx.drawImage(renderer.domElement, 0, 0, w, h);

  // Branding
  exportCtx.textAlign = 'center';
  exportCtx.font = 'bold 30px Arial';
  exportCtx.fillStyle = '#dddddd';

  exportCtx.fillText('THE CRICKET LAB', w / 2, 115);

  // Technical headings
  exportCtx.font = 'bold 52px Arial';
  exportCtx.fillStyle = '#ffcf57';

  const headings = technicalLabel.innerHTML
    .split(/<br\s*\/?>/i)
    .map((s) => s.replace(/<[^>]*>/g, ''));

  headings.forEach((line, i) => {
    exportCtx.fillText(line, w / 2, 285 + i * 65);
  });

  // Find active subtitle
  const caption = captions.find((c) => t >= c.start && t < c.end);

  if (caption) {
    exportCtx.font = 'bold 48px Arial';

    const tokens = caption.text
      .replaceAll('<em>', ' <em> ')
      .replaceAll('</em>', ' </em> ')
      .split(/\s+/);

    let highlighted = false;
    let lines = [[]];
    let lineWidth = 0;
    const maxWidth = w * 0.82;

    tokens.forEach((word) => {
      if (word === '<em>') {
        highlighted = true;
        return;
      }

      if (word === '</em>') {
        highlighted = false;
        return;
      }

      if (!word) return;

      const width = exportCtx.measureText(word + ' ').width;

      if (lineWidth + width > maxWidth) {
        lines.push([]);
        lineWidth = 0;
      }

      lines[lines.length - 1].push({
        word,
        width,
        color: highlighted ? '#ffcf57' : '#ffffff',
      });

      lineWidth += width;
    });

    const lineHeight = 65;
    const boxHeight = lines.length * lineHeight + 40;
    const boxY = h * 0.74 - boxHeight / 2;

    exportCtx.fillStyle = 'rgba(5,10,17,0.88)';

    exportCtx.beginPath();
    exportCtx.roundRect(w * 0.05, boxY, w * 0.9, boxHeight, 22);
    exportCtx.fill();

    exportCtx.textAlign = 'left';

    lines.forEach((line, i) => {
      const totalWidth = line.reduce((sum, item) => sum + item.width, 0);

      let x = (w - totalWidth) / 2;

      line.forEach((item) => {
        exportCtx.fillStyle = item.color;

        exportCtx.fillText(item.word, x, boxY + 60 + i * lineHeight);

        x += item.width;
      });
    });
  }

  // Start recording on the first rendered frame
  if (videoRecorder.state === 'inactive') {
    videoRecorder.start(1000);
  }

  exportButton.innerText = `Exporting... ${Math.floor(t)}/30s`;
}

// Start video export
exportButton.onclick = () => {
  if (isExporting) return;

  if (!exportCanvas.captureStream || !window.MediaRecorder) {
    alert('Video export is not supported by this browser.');
    return;
  }

  recordedChunks = [];

  videoStream = exportCanvas.captureStream(30);

  const formats = [
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];

  const supportedFormat = formats.find((type) =>
    MediaRecorder.isTypeSupported(type)
  );

  if (!supportedFormat) {
    videoStream.getTracks().forEach((t) => t.stop());
    alert('No supported video format found.');
    return;
  }

  try {
    videoRecorder = new MediaRecorder(videoStream, {
      mimeType: supportedFormat,
      videoBitsPerSecond: 8000000,
    });
  } catch (error) {
    videoStream.getTracks().forEach((t) => t.stop());
    alert('Could not start video export: ' + error.message);
    return;
  }

  videoRecorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  videoRecorder.onstop = () => {
    const mime = videoRecorder.mimeType;
    const extension = mime.includes('mp4') ? 'mp4' : 'webm';

    const blob = new Blob(recordedChunks, { type: mime });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = `CricketLab_Reel_001.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    videoStream.getTracks().forEach((t) => t.stop());

    isExporting = false;

    renderer.setPixelRatio(originalPixelRatio);

    renderer.setSize(originalSize.x, originalSize.y, false);

    exportButton.disabled = false;
    exportButton.innerText = 'Download Video';
    exportButton.style.opacity = '1';

    startTime = undefined;
  };

  // Temporarily render at Full HD
  originalSize = renderer.getSize(new THREE.Vector2());

  originalPixelRatio = renderer.getPixelRatio();

  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);

  // Restart reel from the beginning
  startTime = undefined;
  isExporting = true;

  exportButton.disabled = true;
  exportButton.style.opacity = '0.7';
  exportButton.innerText = 'Exporting...';
};
