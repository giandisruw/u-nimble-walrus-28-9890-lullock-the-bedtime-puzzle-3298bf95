/* Lullock — the closing breathing cue: three slow breaths, then quiet.
   Breathe in for four seconds as the circle grows, hold for one, breathe
   out for six as it shrinks. Nothing here can be failed or hurried. */

const INHALE_SECONDS = 4;
const HOLD_SECONDS = 1;
const EXHALE_SECONDS = 6;
const BREATHS = 3;
const SMALL_RADIUS = 70;
const LARGE_RADIUS = 150;

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** A fresh breathing cue, at its first breath in. */
export function createBreath() {
  let elapsed = 0;
  let done = false;
  return {
    update(dt) {
      if (done) return;
      elapsed += dt;
      const cycle = INHALE_SECONDS + HOLD_SECONDS + EXHALE_SECONDS;
      if (elapsed >= cycle * BREATHS) {
        elapsed = cycle * BREATHS;
        done = true;
      }
    },

    get radius() {
      const cycle = INHALE_SECONDS + HOLD_SECONDS + EXHALE_SECONDS;
      const inCycle = elapsed % cycle;
      if (inCycle < INHALE_SECONDS) {
        return SMALL_RADIUS + (LARGE_RADIUS - SMALL_RADIUS) * easeInOut(inCycle / INHALE_SECONDS);
      }
      if (inCycle < INHALE_SECONDS + HOLD_SECONDS) return LARGE_RADIUS;
      const out = (inCycle - INHALE_SECONDS - HOLD_SECONDS) / EXHALE_SECONDS;
      return LARGE_RADIUS - (LARGE_RADIUS - SMALL_RADIUS) * easeInOut(out);
    },

    get label() {
      const cycle = INHALE_SECONDS + HOLD_SECONDS + EXHALE_SECONDS;
      const inCycle = elapsed % cycle;
      if (inCycle < INHALE_SECONDS) return 'breathe in';
      if (inCycle < INHALE_SECONDS + HOLD_SECONDS) return 'hold';
      return 'breathe out';
    },

    get done() {
      return done;
    },

    /** For a still picture: rest the cue mid-breath, on the way in. */
    poseAt(seconds) {
      elapsed = Math.max(0, Math.min(seconds, (INHALE_SECONDS + HOLD_SECONDS + EXHALE_SECONDS) * BREATHS));
      done = false;
    },
  };
}
