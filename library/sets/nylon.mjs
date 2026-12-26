import { pace, shifted } from "../gestures.mjs";
import { DESK, note, string } from "../studio.mjs";

// A classical guitar, mostly stopped by the palm. A string has every whole
// multiple of its pitch, except those that stand still where it's plucked, so
// near the bridge it's thin and over the hole it's round. Nothing hears the
// string itself: it's the box that speaks, and it answers first.
const over = string({ spot: 0.27, count: 20 });
const near = string({ spot: 0.09, count: 26 });
/** Touched in its middle, half of them can't sound. */
const touched = string({ spot: 0.31, count: 7, stiff: 0.0001 });
const strung = (modes) => ({
  name: "string",
  hz: 220,
  modes,
  loss: 0.0011,
  grows: 0.75,
  held: 2.6,
});
const top = {
  name: "top",
  hz: 104,
  modes: [
    [1, 0.7],
    [2.02, 1],
    [2.75, 0.6],
    [4.1, 0.5],
    [5.9, 0.32],
    [8.6, 0.2],
    [12.4, 0.1],
  ],
  loss: 0.035,
  held: 38,
};

const pluck = (
  t,
  at,
  name,
  {
    force = 1,
    damp = 1,
    pan = 0,
    nail = 0,
    box = 0.35,
    bend = 0,
    bendFor = 40,
    send = 0.35,
  } = {},
) => {
  const hz = note(name);
  return t
    .strike(strung(nail ? near : over), {
      at,
      force,
      contact: nail ? 0.08 : 0.32,
      hz,
      damp,
      pan,
      bend,
      bendFor,
      send,
    })
    .strike(top, {
      at,
      force: force * box,
      contact: nail ? 0.4 : 0.9,
      pan: pan * 0.5,
    });
};
/** Under the side of the hand. */
const palm = (t, at, name, options = {}) =>
  pluck(t, at, name, { damp: 13, box: 0.6, ...options });
/** A harmonic: a finger rests on the string, and only a bell is left. */
const bell = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t
    .strike(strung(touched), {
      at,
      force,
      contact: 0.2,
      hz: note(name),
      damp,
      pan,
      send: 0.5,
    })
    .strike(top, { at, force: force * 0.12, contact: 0.8, pan: pan * 0.5 });
const knock = (t, at, { force = 1, by = 0, hard = 1, pan = 0 } = {}) =>
  t.strike(top, {
    at,
    force,
    contact: 0.7 / hard,
    hz: top.hz * 2 ** (by / 12),
    damp: 1.3,
    pan,
  });
/** A finger along a wound string: its windings go by, 0.3 mm apart. */
const squeak = (
  t,
  at,
  len,
  speed,
  { pan = 0, to = pan, level = 0.3, name = "A3" } = {},
) =>
  t.scrape({
    at,
    len,
    speed,
    grain: 0.32,
    level,
    body: { ...strung(over), held: 60 },
    hz: note(name),
    sings: 0.8,
    air: 0.7,
    pan,
    to,
    send: 0.25,
  });
/** The thumb falls across them. */
const strum = (
  t,
  at,
  names,
  { gap = 11, from = -0.2, to = 0.2, damp = 1, force = 0.6 } = {},
) =>
  names.forEach((name, i) =>
    pluck(t, at + i * gap, name, {
      force: force * (0.9 + 0.2 * t.random()),
      damp,
      box: i ? 0.12 : 0.5,
      pan: from + ((to - from) * i) / Math.max(names.length - 1, 1),
    }),
  );
const run = (t, at, names, gap, { from = 0, to = 0, ...options } = {}) =>
  names.forEach((name, i) =>
    pluck(t, at + i * gap, name, {
      force: 0.65 + (0.3 * i) / names.length,
      damp: 4,
      box: 0.3,
      pan: from + ((to - from) * i) / Math.max(names.length - 1, 1),
      ...options,
    }),
  );

export const nylon = {
  id: "nylon",
  name: "Nylon",
  about: "A classical guitar under a resting palm. Warm and human.",
  suits: "music, portfolios, cafés and personal sites",
  kind: "notes",
  room: {
    near: [
      [1.1, 0.24, 0.2],
      [2.7, 0.2, -0.4],
    ],
    walls: DESK,
    distance: 3.2,
    tail: 0.58,
    bright: 4200,
    level: 0.14,
  },
  sounds: {
    hover: (t) => palm(t, 0, "A4", { damp: 26, box: 0.05 }),
    click: (t) => palm(t, 0, "D4", { damp: 12, nail: 1, box: 1 }),
    press: (t) => palm(t, 0, "E3", { damp: 16, box: 1 }),
    release: (t) => palm(t, 0, "E4", { damp: 15, nail: 1, box: 0.4 }),
    "double-click": (t) => {
      palm(t, 0, "A3", { force: 0.8, damp: 18 });
      palm(t, 96, "B3", { damp: 13 });
    },
    "long-press": (t) => {
      // One finger after the other on the same string.
      for (let i = 0; i < 6; i++)
        pluck(t, i * 40, "A3", {
          force: 0.3 + 0.1 * i,
          damp: 7,
          nail: i % 2,
          box: 0.15,
        });
      pluck(t, 242, "E4", { damp: 3 });
    },
    "toggle-on": (t) => {
      palm(t, 0, "A3", { force: 0.7, pan: -0.15 });
      pluck(t, 72, "E4", { damp: 4.5, pan: 0.15 });
    },
    "toggle-off": (t) => {
      palm(t, 0, "E4", { force: 0.7, damp: 16, pan: 0.15 });
      palm(t, 72, "A3", { damp: 8, pan: -0.15 });
    },
    check: (t) => {
      palm(t, 0, "E4", { force: 0.6 });
      bell(t, 66, "A5", { damp: 5 });
    },
    uncheck: (t) => {
      palm(t, 0, "A4", { force: 0.6, damp: 17 });
      palm(t, 70, "D4", { force: 0.9, damp: 9 });
    },
    select: (t) => palm(t, 0, "E4", { damp: 7, box: 0.3 }),
    slide: (t) => palm(t, 0, "E5", { damp: 24, nail: 1, box: 0.2 }),
    "step-up": (t) =>
      // Hammered on: no second pluck.
      pluck(t, 0, "E4", { damp: 13, bend: -5, bendFor: 9, box: 0.4 }),
    "step-down": (t) =>
      pluck(t, 0, "A3", { damp: 13, bend: 5, bendFor: 9, box: 0.4 }),
    key: (t) => knock(t, 0, { by: 9 + 0.6 * t.either(), hard: 3 }),
    backspace: (t) => knock(t, 0, { by: 1, hard: 2 }),
    enter: (t) => {
      knock(t, 0, { force: 1, by: -1, hard: 1.4 });
      palm(t, 3, "D3", { damp: 9, box: 0 });
    },
    tab: (t) => {
      squeak(
        t,
        0,
        46,
        [
          [0, 0.2],
          [1, 0.7],
        ],
        { level: 0.25 },
      );
      palm(t, 42, "B3", { damp: 9 });
    },
    next: (t) => {
      squeak(
        t,
        0,
        110,
        [
          [0, 0.15],
          [0.7, 0.9],
          [1, 0.5],
        ],
        { pan: -0.6, to: 0.3 },
      );
      pluck(t, 98, "E4", { damp: 6, pan: 0.35, bend: -2, bendFor: 14 });
    },
    back: (t) => {
      squeak(
        t,
        0,
        110,
        [
          [0, 0.8],
          [0.3, 0.7],
          [1, 0.12],
        ],
        { pan: 0.6, to: -0.3 },
      );
      pluck(t, 98, "A3", { damp: 7, pan: -0.35, bend: 2, bendFor: 14 });
    },
    refresh: (t) => {
      run(t, 0, ["D4", "A4", "E4", "A4", "D4", "A4"], 62, {
        from: -0.5,
        to: 0.5,
        damp: 5,
      });
      strum(t, 392, ["D4", "A4", "D5"], { damp: 1.6 });
    },
    open: (t) => {
      strum(t, 0, ["A3", "E4", "A4"], { gap: 24, damp: 4 });
    },
    close: (t) => {
      strum(t, 0, ["A4", "E4", "A3"], {
        gap: 24,
        damp: 8,
        from: 0.2,
        to: -0.2,
      });
      knock(t, 84, { force: 0.5, by: 2 });
    },
    expand: (t) => run(t, 0, ["B3", "E4", "A4"], 40, { from: -0.2, to: 0.2 }),
    collapse: (t) =>
      run(t, 0, ["A4", "E4", "B3"], 38, { from: 0.2, to: -0.2, damp: 7 }),
    dialog: (t) =>
      strum(t, 0, ["D3", "A3", "E4", "A4"], { gap: 18, damp: 1.8 }),
    lift: (t) => {
      squeak(
        t,
        0,
        36,
        [
          [0, 0.2],
          [1, 0.9],
        ],
        { level: 0.22 },
      );
      palm(t, 30, "A4", { force: 0.8, damp: 11, nail: 1, box: 0.1 });
    },
    drop: (t) => {
      knock(t, 0, { force: 1, by: 2, hard: 1.6 });
      palm(t, 0, "D3", { force: 0.6, damp: 10, nail: 1, box: 0 });
      knock(t, 88, { force: 0.36, by: -1 });
      knock(t, 134, { force: 0.14 });
    },
    add: (t) => {
      knock(t, 0, { force: 0.5, by: 4 });
      pluck(t, 58, "A3", { force: 0.8, damp: 3, pan: -0.15 });
      bell(t, 72, "E5", { force: 0.9, damp: 2.6, pan: 0.15 });
    },
    delete: (t) => {
      run(t, 0, ["E4", "B3", "G3"], 60, { damp: 9, from: 0.2, to: -0.1 });
      pluck(t, 184, "D3", {
        force: 1.1,
        damp: 6,
        bend: 4,
        bendFor: 60,
        box: 1,
        pan: -0.2,
      });
    },
    copy: (t) => {
      palm(t, 0, "D4", { force: 0.9, damp: 10, pan: -0.4 });
      palm(t, 78, "D4", { damp: 7, pan: 0.4 });
    },
    undo: (t) => {
      // The finger slides back down the neck.
      pluck(t, 0, "B3", {
        damp: 5,
        bend: 7,
        bendFor: 46,
        pan: 0.1,
        box: 0.2,
      });
      squeak(
        t,
        8,
        120,
        [
          [0, 0.8],
          [1, 0.15],
        ],
        { pan: 0.4, to: -0.4, level: 0.18 },
      );
    },
    like: (t) => {
      palm(t, 0, "A3", { force: 0.5, damp: 10 });
      bell(t, 48, "E6", { damp: 3 });
      bell(t, 54, "A5", { force: 0.5, damp: 3 });
    },
    success: (t) => {
      pluck(t, 0, "A3", { force: 0.8, damp: 2.4, pan: -0.2 });
      pluck(t, 98, "E4", { force: 0.85, damp: 2.2 });
      pluck(t, 196, "C#5", { damp: 1.3, pan: 0.2, nail: 0 });
      bell(t, 200, "A5", { force: 0.5, damp: 1.6, pan: 0.25 });
    },
    error: (t) => {
      // Two dead strings.
      palm(t, 0, "F3", { force: 1, damp: 22, nail: 1, box: 1 });
      palm(t, 6, "F#3", { force: 0.8, damp: 20, box: 0.2 });
      palm(t, 134, "C3", { force: 1.1, damp: 15, nail: 1, box: 1.2 });
      palm(t, 141, "C#3", { force: 0.8, damp: 15, box: 0.2 });
    },
    warning: (t) => {
      for (const at of [0, 178])
        strum(t, at, ["B3", "E4"], { gap: 9, damp: 4, force: 0.8 });
    },
    info: (t) => bell(t, 0, "A5", { damp: 1.7 }),
    progress: (t) => bell(t, 0, "D5", { damp: 9 }),
    complete: (t) => {
      pluck(t, 0, "E3", { force: 0.7, damp: 3, pan: -0.15 });
      strum(t, 128, ["A3", "E4", "A4", "C#5"], { gap: 15, damp: 1.1 });
    },
    notify: (t) => {
      bell(t, 0, "E6", { force: 0.85, damp: 2.6, pan: -0.2 });
      bell(t, 138, "A5", { force: 1, damp: 1.7, pan: 0.2 });
    },
    send: (t) => {
      squeak(
        t,
        0,
        130,
        [
          [0, 0.2],
          [1, 1.3],
        ],
        { pan: -0.3, to: 0.6, level: 0.2 },
      );
      run(t, 0, ["A3", "E4", "A4", "E5"], 34, { from: -0.2, to: 0.6, damp: 5 });
    },
    receive: (t) => {
      pluck(t, 0, "A4", { force: 0.7, damp: 6, pan: -0.4 });
      pluck(t, 88, "D4", { force: 0.95, damp: 3.4, pan: -0.05 });
    },
    lock: (t) => {
      palm(t, 0, "A3", { force: 0.7, damp: 8 });
      knock(t, 112, { force: 1.2, by: -4, hard: 1.2 });
      palm(t, 112, "D3", { force: 0.9, damp: 6, box: 0 });
    },
    unlock: (t) => {
      knock(t, 0, { force: 0.7, by: 3, hard: 1.5 });
      run(t, 72, ["D3", "A3"], 74, { damp: 2.6, from: -0.2, to: 0 });
      bell(t, 222, "D5", { force: 0.9, damp: 1.7, pan: 0.2 });
    },
    celebrate: (t) => {
      run(t, 0, ["A3", "C#4", "E4", "A4"], 74, {
        from: -0.4,
        to: 0.3,
        damp: 2.4,
      });
      strum(t, 330, ["A2", "E3", "A3", "C#4", "E4", "A4"], {
        gap: 16,
        damp: 0.9,
        from: -0.4,
        to: 0.4,
        force: 0.7,
      });
      bell(t, 470, "E6", { force: 0.5, damp: 1.3, pan: 0.3 });
    },
  },
  hands: {
    notes: "E3 G3 A3 B3 D4 E4 G4 A4 B4 D5 E5 G5",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      pluck(t, at, name, { force, damp: 0.6 + 1.3 * damp, box: 0.3, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      knock(t, at, { force: 0.9 * force, by: by + 8, hard: 1.8, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      knock(t, at, { force: 1.1 * force, by: by + 2, pan });
      return palm(t, at, shifted("A3", by), { force: 0.6 * force, pan });
    },
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      squeak(
        t,
        at,
        len,
        pace(up).map(([share, fast]) => [share, 0.9 * fast]),
        { level: 0.5 * level, pan, to },
      ),
  },
};
