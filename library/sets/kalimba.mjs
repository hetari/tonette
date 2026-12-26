import { over, shifted } from "../gestures.mjs";
import { DESK, note } from "../studio.mjs";

// Thumbs on steel tines, on a small wooden box. A tine has one strong pitch and
// one overtone, five to six times higher and different on each, gone long
// before the note is. The box is heard first, and a thumb stops what rings.
const tine = (hz) => ({
  name: "tine",
  hz,
  modes: [
    [1, 1],
    // From the measured ones: 5.86 times at 304 Hz, 5.3 at 581 Hz.
    [Math.max(5.86 - (hz - 304) * 0.0019, 4.7), 0.34],
    [Math.max(14 - (hz - 304) * 0.006, 9.5), 0.1],
  ],
  loss: 0.0014,
  grows: 0.35,
  held: 3.2,
});
const box = {
  name: "box",
  hz: 232,
  modes: [
    [1, 1],
    [1.72, 0.7],
    [2.9, 0.5],
    [4.6, 0.3],
    [7.3, 0.16],
  ],
  loss: 0.045,
  held: 60,
};

/** A tine let go by a thumb. `damp` is how soon it's stopped. */
const pluck = (
  t,
  at,
  name,
  { force = 1, damp = 1, pan = 0, nail = 0.2, hollow = 0.4 } = {},
) => {
  const hz = note(name);
  return (
    t
      // The thumb slides off the end, just before.
      .noise({
        at,
        len: 7,
        hz: 3400,
        q: 0.9,
        level: nail * force * 0.4,
        peak: 0.8,
        curve: 1,
        pan,
      })
      .strike(tine(hz), {
        at: at + 5,
        force,
        // Let go, not struck, so there's little to soften it.
        contact: 0.16,
        damp,
        pan,
        send: 0.4,
      })
      .strike(box, {
        at: at + 5,
        force: force * hollow,
        contact: 1.1,
        pan: pan * 0.4,
      })
  );
};
/** A knuckle or a nail on the box itself. */
const knock = (t, at, { force = 1, by = 0, hard = 1, pan = 0 } = {}) =>
  t.strike(box, {
    at,
    force,
    contact: 0.6 / hard,
    hz: box.hz * 2 ** (by / 12),
    pan,
  });
/** The thumb comes back, and the tine buzzes against it as it stops. */
const stop = (t, at, name, { force = 0.4, pan = 0 } = {}) =>
  t.strike(tine(note(name)), {
    at,
    force,
    contact: 0.25,
    damp: 12,
    rattle: 0.8,
    pan,
  });
const run = (t, at, names, gap, { from = 0, to = 0, damp = 2.5 } = {}) =>
  names.forEach((name, i) =>
    pluck(t, at + i * gap, name, {
      force: 0.55 + (0.4 * i) / names.length,
      damp,
      pan: from + ((to - from) * i) / Math.max(names.length - 1, 1),
      hollow: 0.25,
    }),
  );

export const kalimba = {
  id: "kalimba",
  name: "Kalimba",
  about: "Thumbs on steel tines over a wooden box. Warm and close.",
  suits: "habits, family, learning and slow mornings",
  kind: "notes",
  room: {
    near: [
      [0.9, 0.3, -0.2],
      [2.1, 0.2, 0.4],
    ],
    walls: DESK,
    distance: 3,
    tail: 0.55,
    bright: 4600,
    level: 0.14,
  },
  sounds: {
    hover: (t) => stop(t, 0, "E6", { force: 0.6 }),
    click: (t) => pluck(t, 0, "D5", { damp: 7, hollow: 0.9 }),
    press: (t) => {
      stop(t, 0, "A4", { force: 0.35 });
      knock(t, 1, { force: 0.9, by: 2 });
    },
    release: (t) => pluck(t, 0, "A5", { damp: 8, nail: 0.5, hollow: 0.3 }),
    "double-click": (t) => {
      pluck(t, 0, "D5", { force: 0.8, damp: 10, hollow: 0.8 });
      pluck(t, 98, "E5", { damp: 7, hollow: 0.8 });
    },
    "long-press": (t) => {
      // Two thumbs in turn, until it's reached.
      ["D4", "A4", "D4", "A4", "D4"].forEach((name, i) =>
        pluck(t, i * 46, name, {
          force: 0.3 + 0.1 * i,
          damp: 4,
          hollow: 0.2,
          pan: i % 2 ? 0.25 : -0.25,
        }),
      );
      pluck(t, 236, "D5", { damp: 3 });
    },
    "toggle-on": (t) => {
      pluck(t, 0, "A4", { force: 0.7, damp: 7, pan: -0.2 });
      pluck(t, 74, "E5", { damp: 3.6, pan: 0.2 });
    },
    "toggle-off": (t) => {
      pluck(t, 0, "E5", { force: 0.7, damp: 8, pan: 0.2 });
      pluck(t, 74, "A4", { force: 0.9, damp: 5, pan: -0.2 });
      stop(t, 190, "A4", { force: 0.12, pan: -0.2 });
    },
    check: (t) => {
      pluck(t, 0, "F#5", { force: 0.65, damp: 6 });
      pluck(t, 70, "B5", { damp: 2.6 });
    },
    uncheck: (t) => {
      pluck(t, 0, "B5", { force: 0.6, damp: 9 });
      pluck(t, 72, "E5", { force: 0.8, damp: 6 });
    },
    select: (t) => pluck(t, 0, "F#5", { damp: 6, nail: 0.35 }),
    slide: (t) => stop(t, 0, "B5", { force: 1 }),
    "step-up": (t) => {
      stop(t, 0, "A4", { force: 0.3 });
      pluck(t, 24, "F#5", { damp: 9, hollow: 0.2 });
    },
    "step-down": (t) => {
      stop(t, 0, "F#5", { force: 0.3 });
      pluck(t, 24, "B4", { damp: 9, hollow: 0.3 });
    },
    key: (t) => knock(t, 0, { by: 13 + 0.6 * t.either(), hard: 2.4 }),
    backspace: (t) => knock(t, 0, { by: 4, hard: 1.8 }),
    enter: (t) => {
      knock(t, 0, { force: 1, by: 0, hard: 1.4 });
      pluck(t, 4, "D4", { force: 0.9, damp: 5, hollow: 0.6 });
    },
    tab: (t) => {
      knock(t, 0, { force: 0.45, by: 9, hard: 2 });
      pluck(t, 26, "B4", { damp: 7 });
    },
    next: (t) => run(t, 0, ["A4", "D5", "F#5"], 42, { from: -0.5, to: 0.5 }),
    back: (t) => run(t, 0, ["F#5", "D5", "A4"], 42, { from: 0.5, to: -0.5 }),
    refresh: (t) => {
      // The nail runs over all of them, there and back.
      run(t, 0, ["D4", "F#4", "A4", "B4", "D5", "E5", "F#5"], 32, {
        from: -0.6,
        to: 0.6,
        damp: 4,
      });
      run(t, 236, ["E5", "D5", "B4", "A4"], 36, {
        from: 0.5,
        to: -0.2,
        damp: 4,
      });
      pluck(t, 400, "D5", { damp: 1.7 });
    },
    open: (t) => run(t, 0, ["D5", "A5"], 58, { from: -0.1, to: 0.2, damp: 3 }),
    close: (t) => {
      run(t, 0, ["A5", "D5"], 54, { from: 0.2, to: -0.1, damp: 6 });
      knock(t, 116, { force: 0.3, by: 5 });
    },
    expand: (t) =>
      run(t, 0, ["B4", "E5", "F#5"], 36, { from: -0.15, to: 0.15, damp: 5 }),
    collapse: (t) =>
      run(t, 0, ["F#5", "E5", "B4"], 34, { from: 0.15, to: -0.15, damp: 6.5 }),
    dialog: (t) => {
      pluck(t, 0, "D4", { damp: 1.8, pan: -0.2, hollow: 0.7 });
      pluck(t, 14, "A4", { force: 0.8, damp: 1.7 });
      pluck(t, 28, "E5", { force: 0.7, damp: 1.6, pan: 0.2 });
    },
    lift: (t) => {
      stop(t, 0, "D5", { force: 0.35 });
      pluck(t, 42, "B5", { force: 0.8, damp: 7, nail: 0.5 });
    },
    drop: (t) => {
      knock(t, 0, { force: 1.1, by: -2 });
      knock(t, 92, { force: 0.35, by: 0 });
      knock(t, 142, { force: 0.14, by: 1 });
      pluck(t, 0, "F#4", { force: 0.5, damp: 8, hollow: 0 });
    },
    add: (t) => {
      knock(t, 0, { force: 0.6, by: 5 });
      pluck(t, 60, "A4", { force: 0.8, damp: 3, pan: -0.15 });
      pluck(t, 72, "F#5", { force: 0.9, damp: 2, pan: 0.15 });
    },
    delete: (t) => {
      run(t, 0, ["E5", "B4", "G4", "D4"], 52, {
        from: 0.3,
        to: -0.3,
        damp: 5,
      });
      stop(t, 262, "D4", { force: 0.6, pan: -0.3 });
      knock(t, 270, { force: 0.7, by: -4 });
    },
    copy: (t) => {
      pluck(t, 0, "E5", { force: 0.85, damp: 8, pan: -0.4 });
      pluck(t, 78, "E5", { damp: 5, pan: 0.4 });
    },
    undo: (t) => {
      stop(t, 0, "F#5", { force: 0.7, pan: 0.3 });
      run(t, 44, ["E5", "A4"], 58, { from: 0.2, to: -0.4, damp: 5 });
    },
    like: (t) => {
      pluck(t, 0, "D5", { force: 0.5, damp: 6 });
      pluck(t, 46, "D6", { damp: 1.9, nail: 0.3 });
    },
    success: (t) => {
      pluck(t, 0, "D5", { force: 0.8, damp: 2, pan: -0.25 });
      pluck(t, 92, "F#5", { force: 0.85, damp: 1.8 });
      pluck(t, 184, "A5", { damp: 1.1, pan: 0.25 });
    },
    error: (t) => {
      // A tine that's stopped too soon, twice.
      for (const [at, name] of [
        [0, "F4"],
        [132, "C#4"],
      ]) {
        stop(t, at, name, { force: 1.2 });
        pluck(t, at, name, { force: 0.8, damp: 8, hollow: 0.9 });
      }
    },
    warning: (t) => {
      for (const at of [0, 176]) {
        pluck(t, at, "B4", { force: 0.9, damp: 3, pan: -0.15 });
        pluck(t, at + 8, "E5", { force: 0.8, damp: 3, pan: 0.15 });
      }
    },
    info: (t) => pluck(t, 0, "A5", { damp: 1.4, hollow: 0.25 }),
    progress: (t) => pluck(t, 0, "A4", { damp: 13, nail: 0.1, hollow: 0.1 }),
    complete: (t) => {
      pluck(t, 0, "A4", { force: 0.8, damp: 2, pan: -0.2 });
      pluck(t, 134, "D5", { damp: 1.1, pan: 0 });
      pluck(t, 148, "F#5", { force: 0.8, damp: 1.1, pan: 0.25 });
    },
    notify: (t) => {
      pluck(t, 0, "B5", { force: 0.85, damp: 1.8, pan: -0.2 });
      pluck(t, 138, "F#5", { force: 0.9, damp: 1.2, pan: 0.2 });
    },
    send: (t) =>
      run(t, 0, ["D5", "F#5", "A5", "D6"], 36, {
        from: -0.3,
        to: 0.7,
        damp: 3,
      }),
    receive: (t) => {
      pluck(t, 0, "A5", { force: 0.7, damp: 5, pan: -0.4 });
      pluck(t, 88, "F#5", { damp: 2.6, pan: -0.05 });
    },
    lock: (t) => {
      pluck(t, 0, "A4", { force: 0.7, damp: 5 });
      stop(t, 104, "A4", { force: 0.5 });
      knock(t, 112, { force: 1.1, by: -3, hard: 1.5 });
      pluck(t, 112, "D4", { force: 0.6, damp: 5, hollow: 0 });
    },
    unlock: (t) => {
      knock(t, 0, { force: 0.7, by: 3, hard: 1.6 });
      run(t, 66, ["D4", "A4", "E5"], 74, { from: -0.2, to: 0.2, damp: 1.8 });
    },
    celebrate: (t) => {
      run(t, 0, ["D4", "A4", "D5", "F#5", "A5"], 64, {
        from: -0.5,
        to: 0.5,
        damp: 1.7,
      });
      pluck(t, 372, "D4", { force: 0.8, damp: 0.9, pan: -0.3 });
      pluck(t, 380, "A5", { force: 0.8, damp: 0.9 });
      pluck(t, 388, "D6", { force: 0.85, damp: 0.9, pan: 0.3 });
    },
  },
  hands: {
    notes: "A3 B3 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      pluck(t, at, name, { force, damp: 1.3 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      knock(t, at, { force: 0.9 * force, by: by + 6, hard: 2, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      knock(t, at, { force: 1.1 * force, by: by - 3, hard: 0.9, pan });
      return stop(t, at, shifted("D4", by), { force: 0.35 * force, pan });
    },
    move: over(box, { bright: 0.8 }),
  },
};
