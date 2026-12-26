import { over, shifted } from "../gestures.mjs";
import { note, walls } from "../studio.mjs";

// Small bowls and flat gongs of cast bronze. Bronze loses next to nothing, so
// a hand has to stop it. Its overtones are at 2.77 and 5.2 times, not at whole
// steps, and as no casting is quite round, each pitch is two a few hertz apart:
// that's the slow shimmer.
const bowl = (hz) => ({
  name: "bowl",
  hz,
  modes: [
    [1, 1, 1 + 2.6 / hz],
    [2.77, 0.5, 2.77 + 4 / hz],
    [5.18, 0.24, 5.18 + 6 / hz],
    [5.33, 0.16],
    [7.66, 0.1],
  ],
  loss: 0.0007,
  grows: 0.25,
  held: 1.6,
});
const gong = {
  name: "gong",
  hz: 196,
  modes: [
    [1, 0.8, 1.012],
    [1.52, 0.5],
    [2.02, 0.7],
    [2.61, 0.45, 2.64],
    [3.42, 0.32],
    [4.8, 0.22],
  ],
  crowd: { from: 900, to: 3600, count: 14, level: 0.09 },
  loss: 0.0016,
  held: 3.4,
};
/** The stick, wound with cloth. */
const felt = {
  name: "felt",
  hz: 310,
  modes: [
    [1, 1],
    [2.1, 0.5],
    [3.6, 0.2],
  ],
  loss: 0.1,
  held: 150,
};

/** `soft` is how much cloth, `damp` is how firmly a hand holds it. */
const touch = (
  t,
  at,
  name,
  { force = 1, damp = 1, pan = 0, soft = 1, knock = 0.3 } = {},
) => {
  const hz = note(name);
  return t
    .strike(bowl(hz), {
      at,
      force,
      contact: 0.42 * soft,
      damp,
      pan,
      send: 0.45,
    })
    .strike(felt, { at, force: force * knock, contact: 0.9 * soft, pan });
};
/** Struck and held at once: it only says its name. */
const choke = (t, at, name, options = {}) =>
  touch(t, at, name, { damp: 16, soft: 0.6, knock: 0.6, ...options });
const crash = (t, at, { force = 1, damp = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(gong, {
      at,
      force,
      contact: 1.1,
      hz: gong.hz * 2 ** (by / 12),
      damp,
      pan,
      send: 0.45,
      bend: 0.35,
      bendFor: 90,
    })
    .strike(felt, { at, force: force * 0.6, contact: 1.4, pan });
/** A stick drawn round the rim until it sings. */
const sing = (t, at, len, name, { level = 0.3, pan = 0, to = pan } = {}) => {
  const hz = note(name);
  for (const [off, side] of [
    [0, -0.2],
    [2.6, 0.2],
  ])
    t.tone({
      at,
      hz: hz + off,
      level,
      attack: len * 0.72,
      hold: len * 0.05,
      fade: len * 0.12,
      partials: [1, 0.05, 0.02],
      pan: pan + side,
      to: to + side,
      send: 0.5,
    });
  return t.scrape({
    at,
    len,
    speed: [
      [0, 0.1],
      [0.8, 0.3],
      [1, 0.15],
    ],
    grain: 0.2,
    level: level * 0.14,
    pan,
    to,
  });
};
const run = (t, at, names, gap, options = {}) =>
  names.forEach((name, i) => {
    const { from = 0, to = 0, ...rest } = options;
    touch(t, at + i * gap, name, {
      force: 0.6 + (0.35 * i) / names.length,
      pan: from + ((to - from) * i) / Math.max(names.length - 1, 1),
      ...rest,
    });
  });

export const bronze = {
  id: "bronze",
  name: "Bronze",
  about: "Small bowls and gongs, touched and stopped by hand. Deep and calm.",
  suits: "meditation, focus timers, museums and rare moments",
  kind: "notes",
  room: {
    walls: walls({
      size: [6, 8, 3.4],
      from: [2.6, 3, 0.9],
      ears: [3, 4.4, 1.2],
      soft: 0.35,
    }),
    distance: 2,
    tail: 1.1,
    bright: 3600,
    level: 0.16,
  },
  sounds: {
    hover: (t) => choke(t, 0, "A5", { force: 0.6, damp: 28 }),
    click: (t) => choke(t, 0, "E5"),
    press: (t) => choke(t, 0, "A4", { soft: 1.2, knock: 0.8 }),
    release: (t) => choke(t, 0, "B5", { damp: 13, soft: 0.4 }),
    "double-click": (t) => {
      choke(t, 0, "E5", { force: 0.8, damp: 22 });
      choke(t, 98, "E5");
    },
    "long-press": (t) => {
      sing(t, 0, 300, "E4", { level: 0.4 });
      touch(t, 246, "E5", { damp: 5 });
    },
    "toggle-on": (t) => {
      choke(t, 0, "A4", { force: 0.7, pan: -0.2 });
      touch(t, 76, "E5", { damp: 6, pan: 0.2 });
    },
    "toggle-off": (t) => {
      choke(t, 0, "E5", { force: 0.7, damp: 18, pan: 0.2 });
      choke(t, 76, "A4", { damp: 9, pan: -0.2, soft: 1.1 });
    },
    check: (t) => {
      choke(t, 0, "F#5", { force: 0.6 });
      touch(t, 70, "B5", { damp: 4.5, soft: 0.7 });
    },
    uncheck: (t) => {
      choke(t, 0, "B5", { force: 0.6, damp: 22 });
      choke(t, 72, "F#5", { force: 0.8, damp: 12, soft: 1 });
    },
    select: (t) => choke(t, 0, "F#5", { damp: 11, soft: 0.8 }),
    slide: (t) => choke(t, 0, "E6", { damp: 24, soft: 0.4 }),
    "step-up": (t) => {
      choke(t, 0, "E5", { force: 0.4, damp: 30 });
      choke(t, 30, "B5", { damp: 20 });
    },
    "step-down": (t) => {
      choke(t, 0, "B5", { force: 0.4, damp: 30 });
      choke(t, 30, "E5", { damp: 20 });
    },
    key: (t) =>
      choke(t, 0, "F#6", { damp: 46, soft: 0.4, knock: 1.6 + t.random() }),
    backspace: (t) => choke(t, 0, "B4", { damp: 40, soft: 0.7, knock: 1.6 }),
    enter: (t) => {
      crash(t, 0, { force: 0.7, damp: 9, by: 4 });
      choke(t, 6, "E4", { damp: 9, soft: 0.8 });
    },
    tab: (t) => {
      choke(t, 0, "C#5", { force: 0.4, damp: 30, pan: -0.2 });
      choke(t, 36, "F#5", { damp: 13, pan: 0.1 });
    },
    next: (t) =>
      run(t, 0, ["A4", "C#5", "E5"], 48, { from: -0.5, to: 0.5, damp: 8 }),
    back: (t) =>
      run(t, 0, ["E5", "C#5", "A4"], 48, { from: 0.5, to: -0.5, damp: 9 }),
    refresh: (t) => {
      sing(t, 0, 460, "A4", { level: 0.42, pan: -0.5, to: 0.5 });
      run(t, 120, ["E5", "F#5", "A5"], 90, { from: -0.3, to: 0.3, damp: 7 });
      touch(t, 440, "A5", { damp: 2 });
    },
    open: (t) => {
      touch(t, 0, "A4", { force: 0.55, damp: 9 });
      touch(t, 58, "A5", { force: 0.9, damp: 5 });
    },
    close: (t) => {
      touch(t, 0, "A5", { force: 0.55, damp: 14 });
      touch(t, 58, "A4", { force: 0.9, damp: 9, soft: 1.3 });
    },
    expand: (t) =>
      run(t, 0, ["E5", "F#5", "B5"], 42, { from: -0.2, to: 0.2, damp: 11 }),
    collapse: (t) =>
      run(t, 0, ["B5", "F#5", "E5"], 40, { from: 0.2, to: -0.2, damp: 14 }),
    dialog: (t) => {
      crash(t, 0, { force: 0.9, damp: 2.4 });
      touch(t, 90, "E5", { force: 0.6, damp: 2.2, soft: 1.4 });
    },
    lift: (t) => {
      choke(t, 0, "C#5", { force: 0.4, damp: 26 });
      choke(t, 44, "A5", { force: 0.8, damp: 10, soft: 0.5 });
    },
    drop: (t) => {
      crash(t, 0, { force: 0.9, damp: 12, by: 2 });
      choke(t, 0, "A4", { force: 0.4, damp: 12 });
      choke(t, 90, "A4", { force: 0.3, damp: 22 });
      choke(t, 134, "A4", { force: 0.13, damp: 22 });
    },
    add: (t) => {
      choke(t, 0, "A4", { force: 0.6, damp: 9, pan: -0.15 });
      touch(t, 74, "C#5", { force: 0.7, damp: 3, pan: 0 });
      touch(t, 86, "F#5", { force: 0.8, damp: 3, pan: 0.2 });
    },
    delete: (t) => {
      run(t, 0, ["F#5", "C#5", "A4"], 66, { from: 0.3, to: -0.2, damp: 11 });
      crash(t, 206, { force: 1.1, damp: 6, by: -3, pan: -0.2 });
    },
    copy: (t) => {
      choke(t, 0, "F#5", { force: 0.9, damp: 15, pan: -0.45 });
      choke(t, 80, "F#5", { damp: 9, pan: 0.45 });
    },
    undo: (t) => {
      choke(t, 0, "B5", { force: 0.6, damp: 20, pan: 0.35 });
      choke(t, 52, "A5", { force: 0.7, damp: 18, pan: 0 });
      choke(t, 104, "C#5", { force: 0.9, damp: 10, pan: -0.35 });
    },
    like: (t) => {
      choke(t, 0, "A4", { force: 0.4, damp: 13 });
      touch(t, 50, "E6", { damp: 3.6, soft: 0.6 });
    },
    success: (t) => {
      touch(t, 0, "A4", { force: 0.8, damp: 3.4, pan: -0.25 });
      touch(t, 104, "E5", { force: 0.85, damp: 2.8 });
      touch(t, 208, "A5", { damp: 1.6, pan: 0.25 });
    },
    error: (t) => {
      // Stopped with the flat of the hand, and two that don't agree.
      for (const [at, by, one, two] of [
        [0, 0, "D#4", "E4"],
        [140, -5, "A3", "A#3"],
      ]) {
        crash(t, at, { force: 0.8, damp: 13, by });
        choke(t, at, one, { force: 0.9, damp: 13 });
        choke(t, at + 4, two, { force: 0.8, damp: 13 });
      }
    },
    warning: (t) => {
      for (const at of [0, 182]) {
        touch(t, at, "E5", { force: 0.8, damp: 5, pan: -0.15 });
        touch(t, at, "B5", { force: 0.55, damp: 5, pan: 0.15 });
      }
    },
    info: (t) => touch(t, 0, "F#5", { damp: 2, soft: 1.2 }),
    progress: (t) => choke(t, 0, "C#5", { damp: 26, soft: 1.6, knock: 0.1 }),
    complete: (t) => {
      touch(t, 0, "E5", { force: 0.7, damp: 3, pan: -0.2 });
      touch(t, 150, "A5", { force: 0.8, damp: 1.4, pan: 0.2 });
      touch(t, 158, "A4", { force: 0.9, damp: 1.4 });
    },
    notify: (t) => {
      touch(t, 0, "E6", { force: 0.7, damp: 2.8, pan: -0.2, soft: 0.8 });
      touch(t, 148, "B5", { force: 0.9, damp: 1.8, pan: 0.2 });
    },
    send: (t) => {
      sing(t, 0, 230, "E5", { level: 0.24, pan: -0.3, to: 0.7 });
      run(t, 0, ["E5", "A5", "E6"], 58, { from: -0.2, to: 0.6, damp: 7 });
    },
    receive: (t) => {
      choke(t, 0, "A5", { force: 0.65, damp: 14, pan: -0.4 });
      touch(t, 92, "E5", { damp: 5, pan: -0.05 });
    },
    lock: (t) => {
      touch(t, 0, "E5", { force: 0.6, damp: 9 });
      crash(t, 116, { force: 1.1, damp: 5, by: -5 });
      choke(t, 116, "A4", { force: 0.5, damp: 8 });
    },
    unlock: (t) => {
      choke(t, 0, "A3", { force: 0.7, damp: 10 });
      touch(t, 92, "A4", { force: 0.8, damp: 4 });
      touch(t, 184, "E5", { force: 0.7, damp: 2.2, pan: -0.1 });
      touch(t, 192, "C#6", { force: 0.7, damp: 2.2, pan: 0.15 });
    },
    celebrate: (t) => {
      run(t, 0, ["A4", "C#5", "E5", "F#5", "A5"], 80, {
        from: -0.5,
        to: 0.5,
        damp: 3,
      });
      crash(t, 420, { force: 0.8, damp: 1.4 });
      touch(t, 426, "A5", { force: 0.7, damp: 1.3, pan: -0.2 });
      touch(t, 434, "E6", { force: 0.6, damp: 1.3, pan: 0.25 });
    },
  },
  hands: {
    notes: "A3 B3 C#4 E4 F#4 A4 B4 C#5 E5 F#5 A5 B5",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      touch(t, at, name, {
        force,
        damp: 1.7 * damp,
        soft: damp > 4 ? 0.65 : 0.9,
        pan,
      }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      choke(t, at, shifted("E5", by), { force: 0.8 * force, damp: 26, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      choke(t, at, shifted("A3", by), {
        force: 1.1 * force,
        damp: 20,
        knock: 1,
        pan,
      }),
    move: over(gong, { bright: 0.8 }),
  },
};
