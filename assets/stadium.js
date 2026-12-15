import * as THREE from 'three';

// V0.4.3: stylized empty stadium, instanced seating, local lamp halos.
export function createStadium() {
  const group = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({
    color: '#303b49',
    roughness: 0.94,
    side: THREE.DoubleSide,
  });
  const riserMat = new THREE.MeshStandardMaterial({
    color: '#1b2531',
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: '#657080',
    metalness: 0.55,
    roughness: 0.52,
  });
  const seats = [];
  for (let row = 0; row < 12; row++) {
    const radius = 16 + row * 0.65,
      y = 0.4 + row * 0.38;
    const tier = new THREE.Mesh(
      new THREE.RingGeometry(radius, radius + 0.65, 128),
      concrete
    );
    tier.rotation.x = -Math.PI / 2;
    tier.position.y = y;
    group.add(tier);
    const riser = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.38, 128, 1, true),
      riserMat
    );
    riser.position.y = y - 0.19;
    group.add(riser);
    const count = Math.floor((2 * Math.PI * (radius + 0.32)) / 0.43);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      // Aisles aligned radially across the tiers.
      if (Math.abs(Math.sin(a * 8)) < 0.1) continue;
      seats.push({ a, r: radius + 0.34, y: y + 0.16, row, i });
    }
  }
  // A compact seat shell with backrest; two instanced batches instead of thousands of draw calls.
  const shell = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
  });
  const bottoms = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.32, 0.09, 0.27),
    shell,
    seats.length
  );
  const backs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.32, 0.25, 0.065),
    shell,
    seats.length
  );
  const obj = new THREE.Object3D();
  const colors = ['#253c57', '#344c64', '#394653', '#263749', '#48576b'].map(
    (c) => new THREE.Color(c)
  );
  seats.forEach(({ a, r, y, row, i }, n) => {
    obj.rotation.set(0, -a - Math.PI / 2, 0);
    obj.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    obj.updateMatrix();
    bottoms.setMatrixAt(n, obj.matrix);
    // Seat backs on the outer edge, facing the field.
    obj.position.set(
      Math.cos(a) * (r + 0.12),
      y + 0.15,
      Math.sin(a) * (r + 0.12)
    );
    obj.updateMatrix();
    backs.setMatrixAt(n, obj.matrix);
    const c = colors[(row * 7 + i * 13 + (i >> 3)) % colors.length];
    bottoms.setColorAt(n, c);
    backs.setColorAt(n, c);
  });
  for (const mesh of [bottoms, backs]) {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  }
  // Perimeter architecture: dark outer wall and roof ring above the seating bowl.
  const outerRadius = 23.8;
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius, outerRadius, 3.1, 128, 1, true),
    riserMat
  );
  wall.position.y = 6.1;
  group.add(wall);
  const canopy = new THREE.Mesh(
    new THREE.RingGeometry(21.9, 25, 128),
    concrete
  );
  canopy.rotation.x = -Math.PI / 2;
  canopy.position.y = 7.7;
  group.add(canopy);
  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(15.8, 0.035, 8, 128),
    steel
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.8;
  group.add(rail);
  const lampMaterial = new THREE.MeshBasicMaterial({
    color: '#e2edff',
    toneMapped: false,
  });
  const lampGeometry = new THREE.BoxGeometry(0.31, 0.29, 0.08);
  const towerGeometry = new THREE.CylinderGeometry(0.11, 0.22, 11, 12);
  const backingGeometry = new THREE.BoxGeometry(2.5, 1.4, 0.2);
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = haloCanvas.height = 128;
  const ctx = haloCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,.8)');
  gradient.addColorStop(0.24, 'rgba(255,255,255,.25)');
  gradient.addColorStop(0.55, 'rgba(255,255,255,.07)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const haloMap = new THREE.CanvasTexture(haloCanvas);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      x = Math.cos(a) * 19,
      z = Math.sin(a) * 19;
    const tower = new THREE.Mesh(towerGeometry, steel);
    tower.position.set(x, 5.5, z);
    group.add(tower);
    const panel = new THREE.Group();
    panel.position.set(x, 11, z);
    panel.lookAt(0, 1, 0);
    panel.add(new THREE.Mesh(backingGeometry, steel));
    const lamps = new THREE.InstancedMesh(lampGeometry, lampMaterial, 18);
    obj.rotation.set(0, 0, 0);
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 6; c++) {
        obj.position.set((c - 2.5) * 0.38, (r - 1) * 0.39, 0.15);
        obj.updateMatrix();
        lamps.setMatrixAt(r * 6 + c, obj.matrix);
      }
    lamps.instanceMatrix.needsUpdate = true;
    panel.add(lamps);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloMap,
        color: '#b2d1ff',
        opacity: 0.45,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })
    );
    halo.position.z = 0.22;
    halo.scale.set(5.1, 4.5, 1);
    panel.add(halo);
    group.add(panel);
  }
  return group;
}
