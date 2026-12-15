import * as THREE from 'three';
import { explodedAmount, contactPose } from '../scenes/cutawayMotion.js';

// Conceptual teaching model; component layout and sensing hardware are not
// a teardown or a manufacturer-specific engineering drawing.
export function createBailElectronics() {
  const electronics = new THREE.Group();
  const bail = new THREE.Group();
  electronics.add(bail);
  const shell = new THREE.Group(),
    board = new THREE.Group(),
    power = new THREE.Group(),
    supports = new THREE.Group();
  bail.add(shell, board, power);
  electronics.add(supports);
  const mat = (color, roughness = 0.5, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const metal = mat('#c6d2de', 0.3, 0.72),
    gold = mat('#c69b45', 0.35, 0.55),
    dark = mat('#171e28', 0.55),
    green = mat('#124d40', 0.5),
    trace = mat('#d2ab56', 0.52, 0.35);
  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function box(parent, w, h, d, m, x = 0, y = 0, z = 0) {
    return mesh(parent, new THREE.BoxGeometry(w, h, d), m, x, y, z);
  }
  function cylinder(parent, r, l, m, x = 0, y = 0, z = 0) {
    const o = mesh(parent, new THREE.CylinderGeometry(r, r, l, 48), m, x, y, z);
    o.rotation.z = Math.PI / 2;
    return o;
  }
  // Back half of a shell leaves the front open for legibility.
  const casing = mesh(
    shell,
    new THREE.CylinderGeometry(
      0.25,
      0.25,
      1.62,
      64,
      1,
      true,
      Math.PI / 2,
      Math.PI
    ),
    new THREE.MeshPhysicalMaterial({
      color: '#9fbcd6',
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  casing.rotation.z = Math.PI / 2;
  const edgeMat = mat('#8ea3b8', 0.42, 0.25);
  for (const side of [-1, 1]) {
    const rim = mesh(
      shell,
      new THREE.TorusGeometry(0.25, 0.012, 8, 48, Math.PI),
      edgeMat,
      side * 0.81,
      0,
      0
    );
    rim.rotation.y = Math.PI / 2; // visual rim; open shell is illustrative
  }
  // The PCB assembly stays together during the exploded view.
  const pcb = box(board, 1.46, 0.036, 0.3, green, 0, -0.075, 0);
  const processor = box(board, 0.31, 0.1, 0.2, dark, -0.17, -0.004, 0.015);
  box(board, 0.18, 0.006, 0.1, mat('#343f4e'), -0.17, 0.049, 0.015);
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1])
      box(
        board,
        0.017,
        0.025,
        0.063,
        metal,
        -0.17 + (i - 3.5) * 0.036,
        -0.038,
        s * 0.12 + 0.015
      );
  // Fine etched traces and small surface-mounted components.
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = -0.64 + i * 0.18;
      box(board, 0.115, 0.004, 0.009, trace, x, -0.054, s * 0.115);
      box(board, 0.009, 0.004, 0.045, trace, x + 0.055, -0.054, s * 0.091);
      if (i !== 2 && i !== 3)
        box(board, 0.046, 0.022, 0.031, dark, x, -0.041, s * 0.07);
    }
  const battery = cylinder(power, 0.087, 0.45, metal, 0.36, 0.085, -0.015);
  cylinder(power, 0.084, 0.025, gold, 0.6, 0.085, -0.015);
  cylinder(power, 0.084, 0.025, dark, 0.12, 0.085, -0.015);
  const internalLEDs = [],
    contactIndicators = [],
    glows = [];
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 64;
  const ctx = glowCanvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.25, 'rgba(255,255,255,.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const glowMap = new THREE.CanvasTexture(glowCanvas);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.225;
    box(board, 0.09, 0.022, 0.078, metal, x, -0.04, 0.115);
    const led = mesh(
      board,
      new THREE.SphereGeometry(0.039, 16, 12),
      new THREE.MeshStandardMaterial({
        color: '#ce4437',
        emissive: '#ff240d',
        emissiveIntensity: 0,
        roughness: 0.28,
      }),
      x,
      0.002,
      0.13
    );
    internalLEDs.push(led);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowMap,
        color: '#ff3010',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glow.scale.set(0.25, 0.25, 1);
    led.add(glow);
    glows.push(glow);
  }
  for (const s of [-1, 1]) {
    cylinder(bail, 0.145, 0.1, metal, s * 0.82);
    cylinder(bail, 0.062, 0.27, gold, s * 0.965);
    const indicator = cylinder(
      bail,
      0.077,
      0.024,
      new THREE.MeshStandardMaterial({
        color: '#697c85',
        emissive: '#54ffba',
        emissiveIntensity: 0,
        roughness: 0.35,
      }),
      s * 1.105
    );
    contactIndicators.push(indicator);
    // Schematic groove supports, not a model of actual sensor construction.
    const supportMat = mat('#b49b7d', 0.62);
    box(supports, 0.22, 0.36, 0.28, supportMat, s * 0.98, -0.246, 0);
    for (const z of [-0.108, 0.108])
      box(supports, 0.22, 0.08, 0.056, supportMat, s * 0.98, -0.04, z);
  }
  function setSignals(left, right, flash) {
    contactIndicators[0].material.emissiveIntensity = left ? 2.4 : 0;
    contactIndicators[1].material.emissiveIntensity = right ? 2.4 : 0;
    internalLEDs.forEach((led, i) => {
      led.material.emissiveIntensity = flash ? 5 : 0;
      glows[i].material.opacity = flash ? 0.75 : 0;
    });
  }
  function reset() {
    bail.position.set(0, 0, 0);
    bail.rotation.set(0, 0, 0);
    shell.position.set(0, 0, 0);
    board.position.set(0, 0, 0);
    power.position.set(0, 0, 0);
    supports.visible = false;
    setSignals(false, false, false);
  }
  function showExploded(t) {
    reset();
    const a = explodedAmount(t);
    shell.position.y = 0.6 * a;
    board.position.y = -0.48 * a;
    power.position.y = 0.25 * a;
    // Separation is purely explanatory, not actual assembly motion.
  }
  function showContact(t) {
    reset();
    supports.visible = true;
    const p = contactPose(t);
    bail.position.set(p.x, p.y, 0);
    bail.rotation.z = p.angle;
    setSignals(p.leftClear, p.rightClear, p.flash);
  }
  reset();
  return {
    electronics,
    casing,
    pcb,
    processor,
    battery,
    internalLEDs,
    contactIndicators,
    reset,
    showExploded,
    showContact,
  };
}
