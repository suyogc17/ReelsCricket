import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// V0.4.2: procedural visual model, not a manufacturer-specific replica.
// Preserve the original group origin, orientation and scene-unit radius.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function noiseGrid(width, height, random) {
  const values = Float32Array.from({length: width * (height + 1)}, random);
  const ease = t => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = u * width, y = Math.min(v, 0.999999) * height;
    const xi = Math.floor(x), yi = Math.floor(y);
    const a = ease(x - xi), b = ease(y - yi);
    const x0 = xi % width, x1 = (xi + 1) % width;
    const p = values[yi * width + x0] * (1 - a) + values[yi * width + x1] * a;
    const q = values[(yi + 1) * width + x0] * (1 - a) + values[(yi + 1) * width + x1] * a;
    return p * (1 - b) + q * b;
  };
}

function createLeatherMaps(seed, wear) {
  const random = seededRandom(seed);
  const w = 1024, h = 512;
  const canvases = Array.from({length: 3}, () => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  });
  const contexts = canvases.map(c => c.getContext('2d'));
  if (contexts.some(c => !c)) throw new Error('Canvas 2D is unavailable.');
  const images = contexts.map(c => c.createImageData(w,h));
  const broad = noiseGrid(12, 6, random);
  const grain = noiseGrid(180, 90, random);
  const fine = noiseGrid(420, 210, random);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x/w, v = y/(h-1), i = (y*w+x)*4;
    const m = broad(u,v), g = grain(u,v), f = fine(u,v);
    const scuff = Math.max(0, (m - 0.58) / 0.42) * wear;
    const shades = [
      226 + 22*(m-.5) + 18*(g-.5) + 30*scuff,
      128 + 72*(g-.5) + 42*(f-.5),
      108 + 45*(m-.5) + 20*(g-.5) + 70*scuff,
    ];
    for (let j=0;j<3;j++) {
      const data = images[j].data;
      data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,shades[j])); data[i+3]=255;
    }
  }
  contexts.forEach((c,i) => c.putImageData(images[i],0,0));
  const [map,bumpMap,roughnessMap] = canvases.map(c => {
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  // Height and roughness maps are data textures: no sRGB conversion.
  return {map,bumpMap,roughnessMap};
}

export function createCricketBall({
  radius = 0.115,
  color = '#8b1823',
  seamColor = '#551019',
  stitchColor = '#e5d8b7',
  wear = 0.25,
  seed = 4201,
} = {}) {
  if (!Number.isFinite(radius) || radius <= 0) throw new RangeError('Cricket ball radius must be positive.');
  if (!Number.isFinite(wear) || wear < 0 || wear > 1) throw new RangeError('wear must be between 0 and 1.');
  if (!Number.isInteger(seed)) throw new RangeError('seed must be an integer.');
  const ball = new THREE.Group();
  const maps = createLeatherMaps(seed,wear);
  const leather = new THREE.MeshPhysicalMaterial({
    color, ...maps, roughness:1, metalness:0, clearcoat:0.22,
    clearcoatRoughness:0.35, bumpScale:0.012,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1,96,64),leather);
  sphere.castShadow = true; sphere.receiveShadow = true; ball.add(sphere);

  // Low raised central seam, aligned in the original XY plane.
  const seamMaterial = new THREE.MeshStandardMaterial({color:seamColor,roughness:0.65});
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.998,0.016,12,160),seamMaterial);
  seam.castShadow = true; ball.add(seam);

  // Six illustrative stitch rows. Curved thread rises above the leather
  // in the middle and sinks into it at each end. Merge into one draw call.
  const threadMaterial = new THREE.MeshStandardMaterial({color:stitchColor,roughness:0.86});
  const pieces=[];
  const point = (angle,z,lift) => {
    const r = Math.sqrt((1+lift)**2-z*z);
    return new THREE.Vector3(r*Math.cos(angle),r*Math.sin(angle),z);
  };
  const count=76;
  for (const side of [-1,1]) for (let row=0;row<3;row++) {
    const z=side*(0.036+row*0.033);
    for (let i=0;i<count;i++) {
      const a=(i+(row%2)*0.5)*Math.PI*2/count;
      const curve = new THREE.QuadraticBezierCurve3(
        point(a-0.016,z-side*0.010,-0.002),
        point(a,z,0.023),
        point(a+0.016,z+side*0.010,-0.002),
      );
      pieces.push(new THREE.TubeGeometry(curve,6,0.006,6));
    }
  }
  const threadGeometry=mergeGeometries(pieces,false);
  pieces.forEach(g=>g.dispose());
  if (!threadGeometry) throw new Error('Unable to combine cricket ball stitching.');
  const thread = new THREE.Mesh(threadGeometry,threadMaterial);
  thread.castShadow=true; ball.add(thread);
  ball.scale.setScalar(radius);
  return ball;
}