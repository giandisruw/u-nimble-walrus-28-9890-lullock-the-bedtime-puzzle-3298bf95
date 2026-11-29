/* Lullock — still pictures of the night, for the screenshots the entry is
   judged by: `?shot=start` opens bright with the moons astray, `?shot=play`
   rests mid-session with five moons home and the light half gone, and
   `?shot=end` closes on the breathing cue. Each one is the same seeded
   puzzle, posed, never faked: the app is really in that state. */

/** Poses the app for a screenshot. Any other value means the opening. */
export function applyShot(app, name) {
  if (name === 'play') {
    app.dial.rotation = 0.35;
    app.dial.placeHome(5);
    app.mode = 'play';
    return;
  }
  if (name === 'end') {
    app.dial.rotation = 0.2;
    app.dial.completeInstantly();
    app.breath.poseAt(2);
    app.mode = 'breath';
    return;
  }
  app.mode = 'play';
}
