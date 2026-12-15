// LED bails shot definitions. Assets are injected by main.js.
import { createTimeline } from './engine/timeline.js';

export const REEL_DURATION = 30;

export function createLedBailsTimeline({
  camera,
  ball,
  bails,
  electronics,
  internalLEDs,
  contactIndicators,
  bailGlows,
  bailLights,
  electronicsRig,
}) {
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

      ball.position.set(
        p * 0.45,
        Math.max(0.13, 2.15 - p * p),
        0.17 + p * 0.65
      );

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

  const shots = [
    {
      id: 'opening-impact',
      start: 0,
      end: 4,
      update(t) {
        playImpact(t, 1.8);
        camera.position.set(2.8 - t * 0.15, 2.5, 4.8);
        camera.lookAt(0, 1.8, 0.2);
      },
    },
    {
      id: 'bails-reveal',
      start: 4,
      end: 9,
      update(local) {
        const p = local / 5;
        ball.visible = false;
        camera.position.set(1.5 - p * 0.9, 2.9, 3.2 - p * 0.9);
        camera.lookAt(0, 2.28, 0);
      },
    },
    {
      id: 'electronics-cutaway',
      start: 9,
      end: 15,
      update(local) {
        const p = local / 6;
        electronics.visible = true;
        ball.visible = false;
        electronicsRig.showExploded(local);
        electronics.rotation.y = 0.13 * Math.sin(p * Math.PI);
        electronics.rotation.z = 0.1;
        camera.position.set(0.45 - p * 0.35, 13.15 - p * 0.25, 7.5 - p * 0.35);
        camera.lookAt(0, 12, 0);
      },
    },
    {
      id: 'contact-detection',
      start: 15,
      end: 21,
      update(p) {
        electronics.visible = true;
        ball.visible = false;
        electronicsRig.showContact(p);
        camera.position.set(0.12, 12.75, 7.0 - (0.3 * p) / 6);
        camera.lookAt(0, 12.0, 0);
      },
    },
    {
      id: 'cinematic-replay',
      start: 21,
      end: 27,
      update(p) {
        playImpact(p * 0.65, 1.8);
        camera.position.set(2.2 + p * 0.15, 2.7, 3.8 + p * 0.15);
        camera.lookAt(0, 1.9, 0.2);
      },
    },
    {
      id: 'closing-shot',
      start: 27,
      end: REEL_DURATION,
      update(p) {
        ball.position.set(0.6, 0.115, 0.8);
        // Match the end of the preceding replay rather than depending on its last rendered frame.
        ball.rotation.x = 6 * 0.65 * 8;
        camera.position.set(2.8, 2.2, 5.5 + p * 0.3);
        camera.lookAt(0, 1.2, 0);
      },
    },
  ];
  return createTimeline({
    duration: REEL_DURATION,
    shots,
    reset() {
      resetWicket();
      ball.visible = true;
      ball.position.set(0, 0, 0);
      ball.rotation.set(0, 0, 0);
      electronics.visible = false;
      electronics.rotation.set(0, 0, 0);
      electronicsRig.reset();
    },
    finish() {
      bails.forEach((bail, i) => {
        const active = bail.material.emissiveIntensity > 0;
        bailGlows[i].material.opacity = active ? 0.85 : 0;
        bailLights[i].intensity = active ? 2.5 : 0;
      });
    },
  });
}
