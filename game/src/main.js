/* Lullock — the night begins here: one puzzle, one slow dimming, one
   breathing cue. The session is ready, play, breath, then done, and it
   never hurries between them. A `?shot=start|play|end` query poses the
   app for a screenshot instead of waiting for a player. */

import { createAudio } from './audio.js';
import { createBreath } from './breath.js';
import { createDial } from './dial.js';
import { attachInput } from './input.js';
import { createStars, drawScene } from './render.js';
import { applyShot } from './shots.js';

const DEFAULT_SEED = 7;
const DIM_OPENING = 0.12;
const DIM_PER_PROGRESS = 0.6;
const DIM_BREATH = 0.82;
const DIM_DONE = 0.85;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? DEFAULT_SEED) || DEFAULT_SEED;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const beginOverlay = document.getElementById('begin');
const againOverlay = document.getElementById('again');
const beginButton = document.getElementById('beginButton');
const againButton = document.getElementById('againButton');
const soundButton = document.getElementById('soundButton');

const audio = createAudio();
const stars = createStars(seed, 90);

const app = {
  mode: 'ready',
  dial: createDial(seed),
  breath: createBreath(),
  dim: DIM_OPENING,
  time: 0,
};

app.dial.onSettled = () => audio.chime();

attachInput(canvas, app.dial, {
  onTap(result) {
    if (result === 'swapped') audio.chime();
  },
});

function dimTarget() {
  if (app.mode === 'breath') return DIM_BREATH;
  if (app.mode === 'done') return DIM_DONE;
  if (app.mode === 'play') return DIM_OPENING + DIM_PER_PROGRESS * app.dial.progress();
  return DIM_OPENING;
}

function beginNight() {
  beginOverlay.classList.add('hidden');
  againOverlay.classList.add('hidden');
  audio.start();
  app.mode = 'play';
}

beginButton.addEventListener('click', beginNight);
againButton.addEventListener('click', () => {
  app.dial = createDial(seed + 1);
  app.dial.onSettled = () => audio.chime();
  app.breath = createBreath();
  app.mode = 'play';
  againOverlay.classList.add('hidden');
});
soundButton.addEventListener('click', () => {
  audio.setMuted(!audio.isMuted);
  soundButton.classList.toggle('off', audio.isMuted);
});

if (shot) {
  beginOverlay.classList.add('hidden');
  applyShot(app, shot);
} else {
  app.mode = 'ready';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  app.time += dt;

  if (app.mode === 'play' || app.mode === 'breath') {
    app.dial.update(dt);
  }
  if (app.mode === 'play' && app.dial.isComplete()) {
    app.mode = 'breath';
    app.breath = createBreath();
  }
  if (app.mode === 'breath') {
    app.breath.update(dt);
    if (app.breath.done) {
      app.mode = 'done';
      againOverlay.classList.remove('hidden');
    }
  }

  const target = dimTarget();
  app.dim += (target - app.dim) * Math.min(1, dt * 0.6);
  audio.setCalm(app.dim);

  drawScene(ctx, {
    dial: app.dial,
    dim: app.dim,
    breath: app.breath,
    stars,
    time: app.time,
    mode: app.mode,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
