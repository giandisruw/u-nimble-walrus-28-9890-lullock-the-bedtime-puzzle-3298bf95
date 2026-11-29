/* Lullock — hands on the night: dragging turns the ring, a tap holds a
   moon and a second tap swaps the pair, arrow keys nudge the ring one
   gentle step. Nothing here is quick; a drag only ever turns, never
   flings, and a tap never startles. */

import { VIEW } from './render.js';

const DRAG_START_PIXELS = 6;

/** Wires the canvas and the keyboard to a dial. `hooks` reports what happened. */
export function attachInput(canvas, dial, hooks) {
  let pointer = null;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.HEIGHT,
    };
  }

  function angleOf(point) {
    return Math.atan2(point.y - VIEW.CENTRE.y, point.x - VIEW.CENTRE.x);
  }

  function unwrap(delta) {
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    return delta;
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const point = toCanvas(event);
    const tile = dial.tileAt(point.x, point.y, VIEW.CENTRE, VIEW.RING_RADIUS);
    pointer = { x: point.x, y: point.y, angle: angleOf(point), tile, dragging: false };
    dial.dragging = true;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!pointer) return;
    const point = toCanvas(event);
    const moved = Math.hypot(point.x - pointer.x, point.y - pointer.y);
    if (!pointer.dragging && moved > DRAG_START_PIXELS) {
      pointer.dragging = true;
      pointer.tile = null;
    }
    if (pointer.dragging) {
      const angle = angleOf(point);
      dial.rotateBy(unwrap(angle - pointer.angle));
      pointer.angle = angle;
      pointer.x = point.x;
      pointer.y = point.y;
    }
  });

  function finishPointer(event) {
    if (!pointer) return;
    const held = pointer;
    pointer = null;
    dial.dragging = false;
    if (held.dragging) {
      dial.rest();
      return;
    }
    if (held.tile) {
      const result = dial.tap(held.tile);
      if (typeof hooks.onTap === 'function') hooks.onTap(result);
    }
  }

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      dial.nudge(-1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      dial.nudge(1);
      event.preventDefault();
    }
  });
}
