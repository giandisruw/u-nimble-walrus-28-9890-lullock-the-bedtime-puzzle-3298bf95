/* Lullock — everything the eye sees, drawn on one canvas: a slow night
   sky, the ring of moons, the moon at the centre that fills as the puzzle
   settles, the dimming that deepens with it, and the breathing circle that
   closes the night. No images anywhere; every shape is drawn here. */

import { seededRandom } from './random.js';

const WIDTH = 1280;
const HEIGHT = 720;
const CENTRE = { x: 640, y: 352 };
const RING_RADIUS = 224;
const TILE_RADIUS = 54;
const MOON_RADIUS = 82;
const PALE = '#e9e4d4';
const DARK_SIDE = '#252d50';
const LAVENDER = '#b9a8e8';
const GOLD = '#e8d9a8';
const INK = '#cfc8e8';

/** The night's stars, fixed by seed so the sky never changes between visits. */
export function createStars(seed, count) {
  const next = seededRandom(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: next() * WIDTH,
      y: next() * HEIGHT * 0.85,
      radius: 0.6 + next() * 1.4,
      phase: next() * Math.PI * 2,
    });
  }
  return stars;
}

/** The lit shape of a moon of fraction `lit` (0 new, 1 full), as a path. */
export function phasePath(ctx, x, y, radius, lit) {
  const f = Math.max(0, Math.min(1, lit));
  ctx.beginPath();
  ctx.arc(x, y, radius, -Math.PI / 2, Math.PI / 2, false);
  const rx = Math.abs(1 - 2 * f) * radius;
  if (rx > 0.01) {
    ctx.ellipse(x, y, rx, radius, 0, Math.PI / 2, (Math.PI * 3) / 2, f < 0.5);
  }
  ctx.closePath();
}

function drawPhaseDisc(ctx, x, y, radius, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = DARK_SIDE;
  ctx.fill();
  phasePath(ctx, x, y, radius, lit);
  ctx.fillStyle = PALE;
  ctx.fill();
  ctx.restore();
}

/** The whole scene for one frame. `view` carries the dial, the dimming, the
    breathing cue, the stars and the clock; this function only draws. */
export function drawScene(ctx, view) {
  const { dial, dim, breath, stars, time } = view;

  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#232c52');
  sky.addColorStop(1, '#0b1026');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const starCalm = 1 - dim * 0.7;
  for (const star of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 0.25 + star.phase);
    ctx.globalAlpha = Math.max(0, 0.75 * twinkle * starCalm);
    ctx.fillStyle = '#e6e2f2';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The title, small and out of the way once the night begins.
  ctx.fillStyle = INK;
  ctx.font = '28px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Lullock', 40, 46);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = LAVENDER;
  ctx.fillText('a bedtime puzzle', 40, 74);

  // The moon at the centre fills as the puzzle settles: new moon at the
  // start of the night, full moon when every phase is home.
  const glow = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 10, CENTRE.x, CENTRE.y, 170);
  glow.addColorStop(0, 'rgba(232, 217, 168, 0.20)');
  glow.addColorStop(1, 'rgba(232, 217, 168, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, 170, 0, Math.PI * 2);
  ctx.fill();
  drawPhaseDisc(ctx, CENTRE.x, CENTRE.y, MOON_RADIUS, dial.progress());

  // The ring the moons ride on.
  ctx.strokeStyle = 'rgba(185, 168, 232, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();

  // The star at the top: home for the new moon, the first phase. It rides
  // clear of the tiles so a moon never covers it.
  ctx.save();
  ctx.translate(CENTRE.x, CENTRE.y - RING_RADIUS - 72);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(3, -3, 12, 0);
  ctx.quadraticCurveTo(3, 3, 0, 12);
  ctx.quadraticCurveTo(-3, 3, -12, 0);
  ctx.quadraticCurveTo(-3, -3, 0, -12);
  ctx.fill();
  ctx.restore();

  for (const tile of dial.tiles) {
    const x = CENTRE.x + Math.cos(tile.displayAngle) * RING_RADIUS;
    const y = CENTRE.y + Math.sin(tile.displayAngle) * RING_RADIUS;
    const home = tile.slot === tile.phase;
    if (home) {
      const halo = ctx.createRadialGradient(x, y, TILE_RADIUS * 0.4, x, y, TILE_RADIUS * 1.5);
      halo.addColorStop(0, 'rgba(232, 217, 168, 0.30)');
      halo.addColorStop(1, 'rgba(232, 217, 168, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, TILE_RADIUS * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPhaseDisc(ctx, x, y, TILE_RADIUS, tile.phase / 7);
    ctx.strokeStyle = home ? GOLD : 'rgba(185, 168, 232, 0.55)';
    ctx.lineWidth = home ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(x, y, TILE_RADIUS + 1, 0, Math.PI * 2);
    ctx.stroke();
    if (tile.selected) {
      ctx.strokeStyle = LAVENDER;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, TILE_RADIUS + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (view.mode === 'play') {
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = 'rgba(207, 200, 232, 0.75)';
    ctx.textAlign = 'center';
    ctx.fillText('drag the ring to turn  ·  tap two moons to swap them', WIDTH / 2, HEIGHT - 30);
  }

  // The dimming: the night deepens as the puzzle settles, never in a jump.
  if (dim > 0) {
    ctx.fillStyle = `rgba(4, 6, 18, ${dim.toFixed(3)})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  if (view.mode === 'breath' || view.mode === 'done') {
    drawBreath(ctx, breath, time);
  }
}

function drawBreath(ctx, breath, time) {
  const { radius, label, done } = breath;
  const x = CENTRE.x;
  const y = CENTRE.y;
  const pulse = 1 + 0.02 * Math.sin(time * 0.5);
  const halo = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 1.6);
  halo.addColorStop(0, 'rgba(185, 168, 232, 0.25)');
  halo.addColorStop(1, 'rgba(185, 168, 232, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.6 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(185, 168, 232, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#efe9d6';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(done ? 'sleep well' : label, x, y);
  if (!done) {
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = 'rgba(207, 200, 232, 0.7)';
    ctx.fillText('follow the circle, slow and easy', x, y + radius + 44);
  }
}

export const VIEW = { WIDTH, HEIGHT, CENTRE, RING_RADIUS, TILE_RADIUS };
