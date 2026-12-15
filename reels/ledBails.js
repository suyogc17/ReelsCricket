import { createLedBailsTimeline } from '../ledBailsTimeline.js';
import { createLightingRig } from '../engine/lighting.js';
import { createAsset } from '../engine/assetRegistry.js';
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
    text: 'Zing bail ke andar ek <em>microprocessor</em> hota hai.',
  },
  {
    start: 12,
    end: 15,
    text: 'Jo uske dono ends ko monitor karta hai.',
  },
  {
    start: 15,
    end: 18,
    text: 'Ek end uthe, toh light nahi jalti...',
  },
  {
    start: 18,
    end: 21,
    text: 'Dono ends nikle, toh LED flash karti hai.',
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


function headingAt(t) {
  if (t < 4) {
    return 'HOW LED STUMPS WORK';
  } else if (t < 9) {
    return 'ZING WICKET SYSTEM';
  } else if (t < 15) {
    return
      'INSIDE THE BAIL<br><small>ILLUSTRATIVE MODEL</small>';
  } else if (t < 21) {
    return
      t < 18
        ? 'ONE END LIFTS<br><small>ILLUSTRATIVE MODEL</small>'
        : 'BOTH ENDS CLEAR<br><small>ILLUSTRATIVE MODEL</small>';
  } else if (t < 27) {
    return 'WITHIN 1 MILLISECOND';
  } else {
    return 'FOLLOW FOR MORE<br>CRICKET SCIENCE';
  }
}
export const ledBails = {id:'led-bails', title:'LED bails', create({scene,camera,renderer}) {
// Reusable cricket ball asset
const ball = createAsset('ball');
scene.add(ball);

// Reusable pitch, wicket and stadium assets.
const { group: pitchGroup } = createAsset('pitch', {
  maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
});
scene.add(pitchGroup);

const { group: wicketGroup, bails, bailGlows, bailLights } = createAsset('wicket');
scene.add(wicketGroup);

// Camera
camera.position.set(3.5, 2.5, 6.5);
camera.lookAt(0, 1.2, 0.6);

// Stadium and technical studio use independent reusable lighting presets.
const stadiumGroup = createAsset('stadium');
scene.add(stadiumGroup);
const lighting = createLightingRig(scene, renderer);

// Place the illustrative cutaway on its own stage, as in V0.2.
const electronicsRig = createAsset('electronics');
const { electronics, internalLEDs, contactIndicators } = electronicsRig;
electronics.position.set(0, 12, 0);
electronics.visible = false;
scene.add(electronics);


const timeline = createLedBailsTimeline({
  camera,
  ball,
  bails,
  electronics,
  internalLEDs,
  contactIndicators,
  bailGlows,
  bailLights,
  electronicsRig,
});

return {timeline,captions,headingAt, updateEnvironment(){
  const technical = electronics.visible;
  stadiumGroup.visible = !technical;
  pitchGroup.visible = !technical;
  wicketGroup.visible = !technical;
  lighting.apply(technical ? 'technical' : 'stadium');

}};
}};
