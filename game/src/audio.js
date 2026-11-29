/* Lullock — the night's sound: one soft pad that only ever gets quieter,
   and one faint chime when a moon settles. Everything is synthesised in
   the browser; there are no audio files and no network. The pad starts
   only after the player presses Begin, as browsers require. */

const PAD_FREQUENCIES = [110.0, 164.81, 220.0];
const CHIME_FREQUENCY = 880.0;

/** Builds the sound world. Safe to call before any gesture; start() does the rest. */
export function createAudio() {
  let context = null;
  let master = null;
  let padGain = null;
  let muted = false;
  let started = false;

  function ensureContext() {
    if (context) return true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    padGain = context.createGain();
    padGain.gain.value = 0;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    padGain.connect(filter);
    filter.connect(master);
    for (const frequency of PAD_FREQUENCIES) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      voice.connect(padGain);
      voice.start();
    }
    // One slow breath of loudness, so the pad never sits dead still.
    const swell = context.createOscillator();
    swell.type = 'sine';
    swell.frequency.value = 0.05;
    const swellGain = context.createGain();
    swellGain.gain.value = 0.18;
    swell.connect(swellGain);
    swellGain.connect(padGain.gain);
    swell.start();
    return true;
  }

  return {
    /** Opens the audio world on the player's gesture. Quiet on purpose. */
    start() {
      if (started) return;
      if (!ensureContext()) return;
      started = true;
      if (context.state === 'suspended') void context.resume();
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(0.5, now + 4);
      padGain.gain.setValueAtTime(0.5, now);
    },

    /** Calm from 0 (bright opening) to 1 (deep night): the pad fades with it. */
    setCalm(calm) {
      if (!context || !started) return;
      const level = muted ? 0 : 0.5 * (1 - 0.82 * calm);
      master.gain.setTargetAtTime(level, context.currentTime, 1.5);
    },

    /** The faintest bell for a moon arriving home. */
    chime() {
      if (!context || !started || muted) return;
      const now = context.currentTime;
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = CHIME_FREQUENCY;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      voice.connect(gain);
      gain.connect(master);
      voice.start(now);
      voice.stop(now + 2.5);
    },

    setMuted(value) {
      muted = value;
      if (context && started) {
        master.gain.setTargetAtTime(muted ? 0 : 0.5, context.currentTime, 0.4);
      }
    },

    get isMuted() {
      return muted;
    },
  };
}
