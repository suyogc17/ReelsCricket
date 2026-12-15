import * as THREE from 'three';

// Lighting presets share one renderer. No postprocessing or extra render targets.
export function createLightingRig(scene, renderer) {
  const stadium = new THREE.Group(),
    technical = new THREE.Group();
  const nightBackground = new THREE.Color('#0b1422');
  const technicalBackground = new THREE.Color('#101722');
  const nightFog = new THREE.FogExp2('#0b1422', 0.038);
  function directional(
    group,
    color,
    intensity,
    position,
    target,
    shadow = false
  ) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(...position);
    light.target.position.set(...target);
    group.add(light);
    group.add(light.target);
    if (shadow) {
      light.castShadow = true;
      const size = Math.min(2048, renderer.capabilities.maxTextureSize);
      light.shadow.mapSize.set(size, size);
      Object.assign(light.shadow.camera, {
        left: -4.2,
        right: 4.2,
        top: 4.2,
        bottom: -4.2,
        near: 0.5,
        far: 24,
      });
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.normalBias = 0.008;
      light.shadow.bias = -0.0001;
    }
    return light;
  }
  stadium.add(new THREE.HemisphereLight('#c2d9ff', '#3c3025', 0.7));
  directional(stadium, '#fff0d9', 3.1, [4, 8, 5], [0, 1, 0], true);
  directional(stadium, '#82b1ff', 2.5, [-4, 4, -5], [0, 1.4, 0]);
  directional(stadium, '#d6e1ff', 0.65, [-5, 3, 4], [0, 1, 0]);
  technical.add(new THREE.HemisphereLight('#d8e6ff', '#333a49', 1.2));
  directional(technical, '#fff4e5', 3.0, [3, 16, 5], [0, 12, 0]);
  directional(technical, '#81b7ff', 2.3, [-3, 14, -4], [0, 12, 0]);
  directional(technical, '#dceaff', 0.9, [-3, 11, 4], [0, 12, 0]);
  scene.add(stadium);
  scene.add(technical);
  let active = null;
  function apply(preset) {
    if (preset !== 'stadium' && preset !== 'technical')
      throw new Error('Unknown lighting preset: ' + preset);
    if (active === preset) return;
    active = preset;
    const tech = preset === 'technical';
    stadium.visible = !tech;
    technical.visible = tech;
    scene.background = tech ? technicalBackground : nightBackground;
    scene.fog = tech ? null : nightFog;
    renderer.toneMappingExposure = tech ? 1.05 : 1.0;
  }
  apply('stadium');
  return { apply, stadium, technical };
}
