import * as THREE from 'three';
import { createCricketBall } from './cricketBall.js';
import { createPlaybackClock } from './timeline.js';
import { createLedBailsTimeline } from './ledBailsTimeline.js';
import { createPitch } from './pitch.js';
import { createWicket } from './wicket.js';
import { createStadium } from './stadium.js';
import { createBailElectronics } from './electronics.js';
import { createLightingRig } from './lighting.js';

let isExporting = false;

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
  if (isExporting) return;
  const width = Math.min(window.innerWidth, (window.innerHeight * 9) / 16);
  renderer.setSize(width, (width * 16) / 9);
}
resize();
window.addEventListener('resize', resize);

// Reusable cricket ball asset
const ball = createCricketBall();
scene.add(ball);

// Reusable pitch, wicket and stadium assets.
const { group: pitchGroup } = createPitch({
  maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
});
scene.add(pitchGroup);

const { group: wicketGroup, bails, bailGlows, bailLights } = createWicket();
scene.add(wicketGroup);

// Camera
camera.position.set(3.5, 2.5, 6.5);
camera.lookAt(0, 1.2, 0.6);

// Stadium and technical studio use independent reusable lighting presets.
const stadiumGroup = createStadium();
scene.add(stadiumGroup);
const lighting = createLightingRig(scene, renderer);

// Place the illustrative cutaway on its own stage, as in V0.2.
const electronicsRig = createBailElectronics();
const { electronics, internalLEDs, contactIndicators } = electronicsRig;
electronics.position.set(0, 12, 0);
electronics.visible = false;
scene.add(electronics);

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

branding.innerHTML = 'THIRD MAN TALKS';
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
    technicalLabel.innerHTML =
      t < 18
        ? 'ONE END LIFTS<br><small>ILLUSTRATIVE MODEL</small>'
        : 'BOTH ENDS CLEAR<br><small>ILLUSTRATIVE MODEL</small>';
  } else if (t < 27) {
    technicalLabel.innerHTML = 'WITHIN 1 MILLISECOND';
  } else {
    technicalLabel.innerHTML = 'FOLLOW FOR MORE<br>CRICKET SCIENCE';
  }
}

// ========================================
// 30-SECOND REEL TIMELINE
// ========================================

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
const clock = createPlaybackClock(timeline.duration);

function renderAt(seconds) {
  const frame = timeline.evaluate(seconds);
  // The timeline owns animation state; the environment follows the current shot.
  const technical = electronics.visible;
  stadiumGroup.visible = !technical;
  pitchGroup.visible = !technical;
  wicketGroup.visible = !technical;
  lighting.apply(technical ? 'technical' : 'stadium');
  updateSubtitles(frame.time);
  renderer.render(scene, camera);
  return frame;
}

function animate(timestamp) {
  const elapsed = clock.tick(timestamp, !isExporting);
  if (isExporting && elapsed >= timeline.duration) {
    if (videoRecorder.state === 'recording') videoRecorder.stop();
  } else {
    const frame = renderAt(elapsed);
    if (isExporting) drawExportFrame(frame.time);
    seekInput.value = elapsed;
    timeLabel.textContent = `${elapsed.toFixed(1)} / ${timeline.duration}s`;
  }
  requestAnimationFrame(animate);
}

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
let originalPixelRatio;

// Download button
const exportButton = document.createElement('button');

exportButton.innerText = 'Download Video';

exportButton.style.cssText = `
  padding: 9px 12px;
  background: #ffcf57;
  color: #111;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
  z-index: 9999;
`;

// Preview-only transport controls. They are never drawn onto the export canvas.
const controls = document.createElement('div');
controls.style.cssText = `position:fixed;bottom:8px;left:8px;right:8px;
  display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;
  padding:8px;background:rgba(8,13,25,.9);border-radius:10px;
  color:#fff;font:13px Arial,sans-serif;z-index:10000;`;
const playButton = document.createElement('button');
playButton.textContent = 'Pause';
playButton.setAttribute('aria-label', 'Play or pause preview');
const seekInput = document.createElement('input');
seekInput.type = 'range';
seekInput.min = '0';
seekInput.max = String(timeline.duration);
seekInput.step = '0.01';
seekInput.value = '0';
seekInput.style.cssText = 'flex:1 1 110px;max-width:340px;min-width:80px;';
seekInput.setAttribute('aria-label', 'Preview time in seconds');
const timeLabel = document.createElement('span');
timeLabel.textContent = `0.0 / ${timeline.duration}s`;
playButton.onclick = () => {
  if (clock.playing) {
    clock.pause();
    playButton.textContent = 'Play';
  } else {
    clock.play();
    playButton.textContent = 'Pause';
  }
};
seekInput.oninput = () => {
  clock.pause();
  playButton.textContent = 'Play';
  clock.seek(Number(seekInput.value));
};
controls.append(playButton, seekInput, timeLabel, exportButton);
document.body.appendChild(controls);

// Draw animation and text onto export canvas
function drawExportFrame(t) {
  if (!isExporting) return;

  const w = exportCanvas.width;
  const h = exportCanvas.height;

  exportCtx.clearRect(0, 0, w, h);

  // Capture Three.js animation
  exportCtx.drawImage(renderer.domElement, 0, 0, w, h);

  // Branding
  exportCtx.textAlign = 'center';
  exportCtx.font = 'bold 30px Arial';
  exportCtx.fillStyle = '#dddddd';

  exportCtx.fillText('THIRD MAN TALKS', w / 2, 115);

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

  exportButton.innerText = `Exporting... ${Math.floor(t)}/${
    timeline.duration
  }s`;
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
    link.download = `ThirdManTalks_LED_Bails_V044.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    videoStream.getTracks().forEach((t) => t.stop());

    isExporting = false;

    renderer.setPixelRatio(originalPixelRatio);

    resize();

    exportButton.disabled = false;
    exportButton.innerText = 'Download Video';
    exportButton.style.opacity = '1';

    clock.restart();
    playButton.disabled = false;
    seekInput.disabled = false;
    playButton.textContent = 'Pause';
  };

  // Temporarily render at Full HD
  originalPixelRatio = renderer.getPixelRatio();

  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);

  // Restart reel from the beginning
  clock.restart();
  isExporting = true;
  playButton.disabled = true;
  seekInput.disabled = true;
  playButton.textContent = 'Pause';

  exportButton.disabled = true;
  exportButton.style.opacity = '0.7';
  exportButton.innerText = 'Exporting...';
};

// Start preview only after controls and export state have been initialized.
requestAnimationFrame(animate);
