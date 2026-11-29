/* Lullock — the puzzle itself: one ring of eight moons, each a phase from
   new to full. The ring turns slowly on its own and the player turns it by
   dragging; tapping two moons swaps them. A moon is home when its phase
   sits in its own slot, new moon at the top, full moon at the bottom. When
   every moon is home, the night is settled and the breathing cue begins. */

import { shuffled } from './random.js';

export const TILE_COUNT = 8;
export const FULL_TURN_SECONDS = 240;
const SLOT_STEP = (Math.PI * 2) / TILE_COUNT;
const TOP_ANGLE = -Math.PI / 2;

function slotAngle(slot) {
  return TOP_ANGLE + slot * SLOT_STEP;
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

/** Builds a fresh puzzle from a seed. The shuffle is never already solved. */
export function createDial(seed) {
  let phases = shuffled([0, 1, 2, 3, 4, 5, 6, 7], seed);
  if (phases.every((phase, slot) => phase === slot)) {
    const held = phases[0];
    phases[0] = phases[1];
    phases[1] = held;
  }
  const tiles = phases.map((phase, slot) => ({
    phase,
    slot,
    displayAngle: slotAngle(slot),
    selected: false,
  }));
  return {
    tiles,
    rotation: 0,
    autoTurn: (Math.PI * 2) / FULL_TURN_SECONDS,
    dragging: false,
    snapTarget: null,
    onSettled: null,

    /** The ring's slow turn and the moons' glide, advanced by dt seconds. */
    update(dt) {
      if (!this.dragging) {
        if (this.snapTarget !== null) {
          const diff = this.snapTarget - this.rotation;
          this.rotation += diff * Math.min(1, dt * 3);
          if (Math.abs(diff) < 0.001) {
            this.rotation = this.snapTarget;
            this.snapTarget = null;
          }
        } else {
          this.rotation += this.autoTurn * dt;
        }
      }
      for (const tile of this.tiles) {
        const target = slotAngle(tile.slot) + this.rotation;
        let diff = target - tile.displayAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tile.displayAngle += diff * Math.min(1, dt * 5);
      }
    },

    /** Turns the ring by hand. While dragged, the slow turn rests. */
    rotateBy(delta) {
      this.rotation += delta;
      this.snapTarget = null;
    },

    /** One gentle step (a keyboard nudge): the ring eases to the next slot. */
    nudge(direction) {
      const current = Math.round(this.rotation / SLOT_STEP);
      this.snapTarget = (current + direction) * SLOT_STEP;
    },

    /** Lets the ring rest on the nearest slot when the hand lets go. */
    rest() {
      this.snapTarget = Math.round(this.rotation / SLOT_STEP) * SLOT_STEP;
    },

    /** The tile nearest a point around the dial, or null when it is not a tile. */
    tileAt(x, y, centre, radius) {
      const dx = x - centre.x;
      const dy = y - centre.y;
      const distance = Math.hypot(dx, dy);
      if (Math.abs(distance - radius) > 62) return null;
      let angle = Math.atan2(dy, dx);
      let best = null;
      let bestGap = Infinity;
      for (const tile of this.tiles) {
        let gap = Math.abs(angle - tile.displayAngle);
        if (gap > Math.PI) gap = Math.PI * 2 - gap;
        if (gap < bestGap) {
          bestGap = gap;
          best = tile;
        }
      }
      return bestGap < SLOT_STEP / 2 ? best : null;
    },

    /** A tap on a tile: first tap holds it, second tap swaps the pair. */
    tap(tile) {
      const held = this.tiles.find((candidate) => candidate.selected);
      if (!held) {
        tile.selected = true;
        return 'held';
      }
      if (held === tile) {
        tile.selected = false;
        return 'released';
      }
      const heldSlot = held.slot;
      held.slot = tile.slot;
      tile.slot = heldSlot;
      held.selected = false;
      tile.selected = false;
      if (typeof this.onSettled === 'function') {
        for (const moved of [held, tile]) {
          if (moved.slot === moved.phase) this.onSettled(moved);
        }
      }
      return 'swapped';
    },

    settledCount() {
      return this.tiles.filter((tile) => tile.slot === tile.phase).length;
    },

    progress() {
      return this.settledCount() / TILE_COUNT;
    },

    isComplete() {
      return this.settledCount() === TILE_COUNT;
    },

    /** For a still picture: put exactly `count` moons home at once, no animation. */
    placeHome(count) {
      const target = Math.max(0, Math.min(TILE_COUNT, count));
      while (this.settledCount() < target) {
        const tile = this.tiles.find((candidate) => candidate.slot !== candidate.phase);
        if (!tile) break;
        const home = this.tiles.find((other) => other.slot === tile.phase);
        const slot = tile.slot;
        tile.slot = home.slot;
        home.slot = slot;
      }
      while (this.settledCount() > target) {
        const home = this.tiles.find((candidate) => candidate.slot === candidate.phase);
        const away = this.tiles.find((candidate) => candidate.slot !== candidate.phase);
        if (!home || !away) break;
        const slot = home.slot;
        home.slot = away.slot;
        away.slot = slot;
      }
      for (const tile of this.tiles) {
        tile.displayAngle = slotAngle(tile.slot) + this.rotation;
        tile.selected = false;
      }
      this.snapTarget = null;
    },

    /** For a still picture: every moon home, the puzzle complete. */
    completeInstantly() {
      for (const tile of this.tiles) {
        tile.slot = tile.phase;
        tile.displayAngle = slotAngle(tile.slot) + this.rotation;
        tile.selected = false;
      }
      this.snapTarget = null;
    },
  };
}
