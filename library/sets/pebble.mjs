import { pace } from "../gestures.mjs";
import { bounces, DESK, note } from "../studio.mjs";

// River stones. One that fits in a hand rings far above what anyone hears, so
// what's left is the click of it being pushed aside, and its size is its pitch.
// Only long, flat ones have a note, as the bars of a stone chime do.
const stone = (cm) => ({
  name: "stone",
  hz: 14000 / cm,
  modes: [
    [1, 0.1],
    [1.62, 0.07],
    [2.3, 0.04],
  ],
  loss: 0.012,
  held: 700,
  size: cm,
});
/** The earth, or the palm, under them. */
const ground = {
  name: "ground",
  hz: 290,
  modes: [
    [1, 1],
    [1.8, 0.6],
    [3.1, 0.3],
  ],
  loss: 0.12,
  held: 90,
};
const slab = {
  name: "slab",
  hz: 784,
  modes: [
    [1, 1],
    [2.76, 0.42],
    [5.4, 0.2],
    [7.1, 0.1],
  ],
  loss: 0.0052,
  held: 9,
};

/** Two stones touch: both are heard, each by its size, in centimetres. */
const tock = (
  t,
  at,
  cm,
  { force = 1, pan = 0, other = 1.45, rattle = 0.4, soft = 0.3 } = {},
) =>
  t
    .strike(ground, {
      at,
      force: force * soft,
      contact: 1.1,
      hz: ground.hz * (3 / cm) ** 0.35,
      pan: pan * 0.5,
    })
    .strike(stone(cm), { at, force, contact: 0.07, rattle, pan })
    .strike(stone(cm * other), {
      at,
      force: force * 0.8,
      contact: 0.09,
      pan,
    });
/** A small stone on a flat one that lies on moss. `damp` is how much of it. */
const chime = (t, at, name, { force = 1, damp = 1, pan = 0, tap = 0.5 } = {}) =>
  t
    .strike(slab, {
      at,
      force,
      contact: 0.22,
      hz: note(name),
      damp,
      pan,
      send: 0.35,
    })
    .strike(stone(2.1), { at, force: force * tap, contact: 0.08, pan });
/** Stone drawn over stone. */
const grind = (t, at, len, speed, options = {}) =>
  t.scrape({
    at,
    len,
    speed,
    grain: 0.5,
    edge: 0.25,
    level: 0.5,
    send: 0.2,
    ...options,
  });
/** A handful of them, let go. */
const spill = (t, at, len, count, from, to, { pan = 0, end = pan } = {}) => {
  for (let i = 0; i < count; i++) {
    const share = (i + 0.8 * t.random()) / count;
    tock(t, at + len * share ** 0.8, from + (to - from) * share, {
      force: (0.25 + 0.5 * t.random()) * (1 - 0.5 * share),
      pan: pan + (end - pan) * share + 0.25 * t.either(),
      other: 1.2 + 0.5 * t.random(),
    });
  }
  return t;
};

export const pebble = {
  id: "pebble",
  name: "Pebble",
  about: "River stones, picked up and put down. Dry and round.",
  suits: "journals, maps, outdoor apps and anything calm",
  kind: "outdoors",
  room: {
    near: [[1.4, 0.3, 0.1]],
    walls: DESK,
    distance: 2.6,
    tail: 0.3,
    bright: 4200,
    level: 0.1,
  },
  sounds: {
    hover: (t) =>
      grind(
        t,
        0,
        34,
        [
          [0, 0.15],
          [0.5, 0.6],
          [1, 0.15],
        ],
        { level: 1 },
      ),
    click: (t) => tock(t, 0, 2.6),
    press: (t) => {
      tock(t, 0, 4.4, { other: 1.2 });
      chime(t, 0, "A4", { force: 0.35, damp: 14, tap: 0 });
    },
    release: (t) => {
      grind(t, 0, 24, [
        [0, 0.2],
        [1, 0.7],
      ]);
      tock(t, 20, 1.8, { force: 0.9 });
    },
    "double-click": (t) => {
      tock(t, 0, 2.7, { force: 0.8 });
      tock(t, 92, 2.4);
    },
    "long-press": (t) => {
      grind(t, 0, 235, [
        [0, 0.08],
        [0.8, 0.42],
        [1, 0.2],
      ]);
      tock(t, 238, 3, { force: 1.2 });
      chime(t, 238, "D5", { force: 0.5, damp: 6, tap: 0 });
    },
    "toggle-on": (t) => {
      tock(t, 0, 4, { force: 0.7, pan: -0.15 });
      tock(t, 68, 2.2, { force: 1, pan: 0.15 });
      chime(t, 68, "G5", { force: 0.4, damp: 5, tap: 0 });
    },
    "toggle-off": (t) => {
      tock(t, 0, 2.2, { force: 0.7, pan: 0.15 });
      tock(t, 68, 4.2, { force: 1, pan: -0.15 });
      chime(t, 68, "C5", { force: 0.35, damp: 9, tap: 0 });
    },
    check: (t) => {
      tock(t, 0, 3, { force: 0.55 });
      chime(t, 62, "E6", { force: 0.9, damp: 3.2, tap: 0.9 });
    },
    uncheck: (t) => {
      chime(t, 0, "B5", { force: 0.5, damp: 9, tap: 0.6 });
      tock(t, 66, 3.8, { force: 0.9 });
    },
    select: (t) => {
      tock(t, 0, 2.1, { force: 0.9 });
      chime(t, 1, "D6", { force: 0.4, damp: 8, tap: 0 });
    },
    slide: (t) => {
      tock(t, 0, 1.5, { force: 0.45, rattle: 0, soft: 0.05 });
      tock(t, 13, 1.8, { rattle: 0, soft: 0.1 });
    },
    "step-up": (t) => {
      tock(t, 0, 2.8, { force: 0.4 });
      tock(t, 32, 1.6);
    },
    "step-down": (t) => {
      tock(t, 0, 1.9, { force: 0.4 });
      tock(t, 34, 3.6);
    },
    key: (t) => {
      tock(t, 0, 2.3, { other: 2, rattle: 0.15, soft: 0.8 });
      chime(t, 0, "E5", { force: 0.22, damp: 22, tap: 0 });
    },
    backspace: (t) => {
      grind(t, 0, 34, 0.3, { level: 0.6 });
      tock(t, 26, 4.2, { other: 1.5, rattle: 0.1, soft: 0.7 });
    },
    enter: (t) => {
      tock(t, 0, 3.2, { force: 0.9 });
      tock(t, 26, 5, { force: 1, other: 1.15 });
      chime(t, 26, "G4", { force: 0.4, damp: 9, tap: 0 });
    },
    tab: (t) => {
      grind(
        t,
        0,
        46,
        [
          [0, 0.3],
          [0.5, 0.75],
          [1, 0.3],
        ],
        { level: 0.4 },
      );
      tock(t, 44, 2.9);
    },
    next: (t) => {
      grind(
        t,
        0,
        130,
        [
          [0, 0.2],
          [0.6, 1],
          [1, 0.35],
        ],
        { pan: -0.6, to: 0.4 },
      );
      tock(t, 118, 2.3, { force: 0.9, pan: 0.45 });
    },
    back: (t) => {
      grind(
        t,
        0,
        130,
        [
          [0, 0.7],
          [0.3, 0.85],
          [1, 0.15],
        ],
        { pan: 0.6, to: -0.4 },
      );
      tock(t, 118, 4, { force: 0.9, pan: -0.45 });
    },
    refresh: (t) => {
      // Round in the palm, twice.
      for (const [at, pan] of [
        [0, -0.5],
        [215, 0.4],
      ])
        grind(
          t,
          at,
          230,
          [
            [0, 0.12],
            [0.5, 0.7],
            [1, 0.12],
          ],
          { pan, to: -pan },
        );
      tock(t, 452, 2.4, { force: 1.1 });
      chime(t, 452, "G5", { force: 0.7, damp: 2.4, tap: 0 });
    },
    open: (t) => {
      grind(t, 0, 62, [
        [0, 0.15],
        [1, 0.8],
      ]);
      tock(t, 58, 2.6, { force: 0.7 });
      chime(t, 60, "A5", { force: 0.7, damp: 4, tap: 0 });
    },
    close: (t) => {
      grind(t, 0, 56, [
        [0, 0.75],
        [1, 0.2],
      ]);
      tock(t, 54, 4.6, { force: 1, other: 1.2 });
      chime(t, 54, "D5", { force: 0.4, damp: 9, tap: 0 });
    },
    expand: (t) => {
      tock(t, 0, 3.6, { force: 0.45, pan: -0.2 });
      tock(t, 44, 2.7, { force: 0.65 });
      tock(t, 84, 1.9, { force: 0.9, pan: 0.2 });
    },
    collapse: (t) => {
      tock(t, 0, 1.9, { force: 0.5, pan: 0.2 });
      tock(t, 40, 2.8, { force: 0.65 });
      tock(t, 76, 4.2, { force: 1, pan: -0.2 });
    },
    dialog: (t) => {
      tock(t, 0, 5.4, { force: 0.9, other: 1.1 });
      chime(t, 0, "G4", { force: 1, damp: 2.4, tap: 0, pan: -0.1 });
      chime(t, 116, "D5", { force: 0.8, damp: 2, pan: 0.1 });
    },
    lift: (t) => {
      grind(t, 0, 40, [
        [0, 0.12],
        [1, 0.9],
      ]);
      tock(t, 36, 1.7, { force: 0.6 });
    },
    drop: (t) => {
      for (const { at, force } of bounces({ gap: 88, keep: 0.42, count: 4 }))
        tock(t, at, 4.2 - 0.3 * force, { force: force * 1.1, other: 1.2 });
      chime(t, 0, "E4", { force: 0.45, damp: 8, tap: 0 });
    },
    add: (t) => {
      // One more, into a bowl of them.
      tock(t, 0, 2.4, { force: 1, soft: 0.2 });
      chime(t, 2, "C6", { force: 0.6, damp: 2.6, tap: 0 });
      spill(t, 48, 150, 5, 2.6, 3.4, { end: 0.3 });
    },
    delete: (t) => {
      spill(t, 0, 330, 17, 2, 4.6, { pan: 0.2, end: -0.5 });
      tock(t, 352, 5.4, { force: 0.8, other: 1.1, pan: -0.4 });
    },
    copy: (t) => {
      tock(t, 0, 2.5, { force: 0.9, pan: -0.35 });
      tock(t, 72, 2.5, { force: 1, pan: 0.35, other: 1.3 });
      chime(t, 72, "E5", { force: 0.25, damp: 9, tap: 0, pan: 0.35 });
    },
    undo: (t) => {
      grind(
        t,
        0,
        105,
        [
          [0, 0.8],
          [1, 0.12],
        ],
        { pan: 0.4, to: -0.4, level: 0.4 },
      );
      tock(t, 40, 2.3, { force: 0.5, pan: 0.1 });
      tock(t, 108, 3.4, { pan: -0.35 });
    },
    like: (t) => {
      tock(t, 0, 2.8, { force: 0.45 });
      chime(t, 52, "G6", { force: 0.9, damp: 2.2, tap: 0.5 });
      chime(t, 58, "C6", { force: 0.35, damp: 3, tap: 0 });
    },
    success: (t) => {
      chime(t, 0, "C5", { force: 0.8, damp: 2, pan: -0.2 });
      chime(t, 96, "G5", { force: 0.85, damp: 1.7 });
      chime(t, 192, "C6", { force: 1, damp: 1.1, pan: 0.2 });
    },
    error: (t) => {
      for (const [at, force] of [
        [0, 1],
        [126, 1.15],
      ]) {
        tock(t, at, 6, { force, other: 1.06 });
        chime(t, at, at ? "C#4" : "E4", { force: 0.7, damp: 7, tap: 0 });
        chime(t, at, at ? "D4" : "F4", { force: 0.5, damp: 7, tap: 0 });
      }
    },
    warning: (t) => {
      for (const at of [0, 164]) {
        tock(t, at, 3, { force: 0.9 });
        chime(t, at, "A5", { force: 0.7, damp: 3.4, tap: 0 });
        chime(t, at, "E5", { force: 0.5, damp: 3.4, tap: 0 });
      }
    },
    info: (t) => chime(t, 0, "E6", { damp: 1.5, tap: 0.4 }),
    progress: (t) => {
      tock(t, 0, 3.1, { force: 0.8, other: 1.15 });
      chime(t, 0, "A5", { force: 0.16, damp: 12, tap: 0 });
    },
    complete: (t) => {
      tock(t, 0, 3.6, { force: 0.8 });
      chime(t, 0, "G4", { force: 0.7, damp: 2.4, tap: 0, pan: -0.15 });
      chime(t, 138, "E5", { force: 0.9, damp: 1.3, pan: 0.05 });
      chime(t, 146, "C6", { force: 0.6, damp: 1.2, pan: 0.2 });
    },
    notify: (t) => {
      chime(t, 0, "D6", { force: 0.85, damp: 2, pan: -0.15 });
      chime(t, 132, "A5", { force: 0.55, damp: 2.2, tap: 0.3 });
      chime(t, 132, "D6", { force: 0.85, damp: 1.4, pan: 0.15 });
    },
    send: (t) => {
      // Skimmed over a pond, each skip sooner than the last.
      bounces({ gap: 82, keep: 0.72, count: 5 }).forEach(({ at, force }, i) =>
        tock(t, at, 3.2 - 0.35 * i, {
          force: 0.4 + 0.6 * force,
          pan: -0.4 + 0.27 * i,
        }),
      );
    },
    receive: (t) => {
      tock(t, 0, 2, { force: 0.6, pan: -0.4 });
      tock(t, 74, 3.3, { force: 0.95, pan: -0.1 });
      chime(t, 74, "A5", { force: 0.55, damp: 3.4, tap: 0, pan: -0.1 });
    },
    lock: (t) => {
      grind(
        t,
        0,
        210,
        [
          [0, 0.1],
          [0.6, 0.34],
          [1, 0.12],
        ],
        { grain: 0.9, level: 0.7 },
      );
      tock(t, 214, 6.4, { force: 1.2, other: 1.05 });
      chime(t, 214, "D4", { force: 0.7, damp: 6, tap: 0 });
    },
    unlock: (t) => {
      tock(t, 0, 5.2, { force: 0.8, other: 1.1 });
      grind(
        t,
        20,
        165,
        [
          [0, 0.1],
          [1, 0.6],
        ],
        { grain: 0.8, level: 0.5 },
      );
      chime(t, 190, "G5", { force: 0.85, damp: 1.8 });
      chime(t, 198, "D6", { force: 0.5, damp: 1.8, tap: 0 });
    },
    celebrate: (t) => {
      ["C5", "D5", "G5", "A5", "D6"].forEach((name, i) =>
        chime(t, i * 78, name, {
          force: 0.7 + 0.06 * i,
          damp: 1.8,
          pan: -0.4 + 0.2 * i,
        }),
      );
      spill(t, 400, 330, 12, 2, 3, { pan: -0.4, end: 0.5 });
      chime(t, 440, "C5", { force: 0.7, damp: 0.9, pan: -0.2 });
      chime(t, 446, "G5", { force: 0.7, damp: 0.9 });
      chime(t, 452, "E6", { force: 0.7, damp: 0.9, pan: 0.25 });
    },
  },
  hands: {
    notes: "E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      chime(t, at, name, { force, damp: 0.5 + 1.2 * damp, pan, tap: 0.35 }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      tock(t, at, 2.4 * 2 ** (-by / 12), { force: 0.85 * force, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      tock(t, at, 4.2 * 2 ** (-by / 12), {
        force: 1.1 * force,
        pan,
        other: 1.2,
        soft: 0.9,
      }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      grind(t, at, len, pace(up), { level: 0.55 * level, pan, to }),
  },
  own: {
    // Two small ones, one right after the other, as it's over at once.
    shutter: (t) => {
      tock(t, 0, 1.5, { force: 0.9, pan: -0.15 });
      tock(t, 34, 1.9, { force: 0.6, pan: 0.05 });
      tock(t, 92, 1.7, { force: 1, pan: 0.15 });
    },
  },
};
