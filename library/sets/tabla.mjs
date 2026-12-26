import { DESK, note, teeth } from "../studio.mjs";

// The two drums of a tabla. A plain skin has no clear note, but the black paste
// in the middle of these pulls their pitches onto whole multiples, up to five,
// which is why they sing. The low one is bent by the heel of the hand while it
// sounds: pressed as it's struck, it climbs.
const right = {
  name: "right",
  hz: 294,
  modes: [
    [1, 0.5],
    [2, 1],
    [3, 0.62],
    [4.02, 0.3],
    [5.04, 0.16],
  ],
  loss: 0.0062,
  held: 10,
};
const left = {
  name: "left",
  hz: 98,
  modes: [
    [1, 1],
    [2.03, 0.62],
    [2.96, 0.42],
    [4.1, 0.26],
    [5.2, 0.14],
  ],
  loss: 0.018,
  held: 9,
};
/** Fingers flat on the paste: the skin can't ring at all. */
const closed = {
  name: "closed",
  hz: 520,
  modes: [
    [1, 0.8],
    [1.7, 0.8],
    [2.6, 0.7],
    [3.9, 0.45],
    [5.8, 0.25],
    [8.1, 0.12],
  ],
  loss: 0.055,
  held: 210,
};
const shell = {
  name: "shell",
  hz: 390,
  modes: [
    [1, 0.7],
    [2.3, 0.5],
    [4.2, 0.25],
  ],
  loss: 0.05,
  held: 160,
};

/** The first finger on the rim: bright, and it rings. */
const na = (t, at, name, { force = 1, damp = 1, pan = 0, rim = 0.5 } = {}) =>
  t
    .strike(right, {
      at,
      force,
      contact: 0.24,
      hz: note(name),
      damp,
      pan,
      bend: 0.25,
      bendFor: 18,
      send: 0.35,
    })
    .strike(closed, {
      at,
      force: force * rim,
      contact: 0.14,
      hz: 1150,
      pan,
    });
/** Open, in the middle: the lowest pitch, and round. */
const tun = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t
    .strike(
      {
        ...right,
        modes: [
          [1, 1],
          [2, 0.34],
          [3, 0.12],
        ],
      },
      {
        at,
        force,
        contact: 0.8,
        hz: note(name),
        damp,
        pan,
        bend: 0.5,
        bendFor: 26,
        send: 0.35,
      },
    )
    .strike(closed, { at, force: force * 0.2, contact: 0.5, hz: 600, pan });
/** The low drum. `climb` is how far the heel takes it, in half steps. */
const ge = (
  t,
  at,
  { force = 1, damp = 1, by = 0, climb = 4, over = 70, pan = 0 } = {},
) =>
  t
    .strike(left, {
      at,
      force,
      contact: 0.9,
      hz: left.hz * 2 ** ((by + climb) / 12),
      damp,
      pan,
      bend: -climb,
      bendFor: over,
      send: 0.3,
    })
    .strike(closed, { at, force: force * 0.22, contact: 0.5, hz: 420, pan });
/** A flat hand on the low one. */
const ka = (t, at, { force = 1, pan = 0, by = 0 } = {}) =>
  t
    .strike(closed, {
      at,
      force,
      contact: 0.34,
      hz: closed.hz * 0.8 * 2 ** (by / 12),
      pan,
    })
    .noise({
      at,
      len: 16,
      hz: 1700,
      q: 0.6,
      level: force * 0.22,
      peak: 0.08,
      curve: 3,
      pan,
    });
/** Fingertips, one after another. */
const te = (t, at, { force = 1, pan = 0, by = 0 } = {}) =>
  t.strike(closed, {
    at,
    force,
    contact: 0.17,
    hz: closed.hz * 1.35 * 2 ** (by / 12),
    damp: 1.3,
    pan,
  });
const roll = (
  t,
  at,
  len,
  count,
  speed,
  { force = 0.6, rise = 0, by = 0, pan = 0, to = pan } = {},
) =>
  teeth(count, len, speed).forEach(({ at: later }, i) =>
    te(t, at + later, {
      force: force * (0.55 + (0.45 * i) / count) * (i % 2 ? 0.8 : 1),
      by: by + (rise * i) / count + (i % 2 ? 2 : 0),
      pan: pan + ((to - pan) * i) / count,
    }),
  );

export const tabla = {
  id: "tabla",
  name: "Tabla",
  about: "Fingers on two tuned drums. Quick, supple and alive.",
  suits: "music, dance, sport and anything with rhythm",
  kind: "notes",
  room: {
    near: [
      [0.8, 0.2, 0.3],
      [2.2, 0.22, -0.3],
    ],
    walls: DESK,
    distance: 3,
    tail: 0.45,
    bright: 4400,
    level: 0.12,
  },
  sounds: {
    hover: (t) =>
      // Only a finger over the skin.
      t.scrape({
        len: 44,
        speed: [
          [0, 0.15],
          [0.5, 0.6],
          [1, 0.15],
        ],
        grain: 0.4,
        body: right,
        damp: 6,
      }),
    click: (t) => na(t, 0, "D4", { damp: 7, rim: 0.9 }),
    press: (t) => ka(t, 0),
    release: (t) => na(t, 0, "D5", { damp: 5, rim: 0.7 }),
    "double-click": (t) => {
      na(t, 0, "D4", { force: 0.8, damp: 10, rim: 0.9 });
      na(t, 94, "D4", { damp: 7, rim: 0.9 });
    },
    "long-press": (t) => {
      roll(
        t,
        0,
        215,
        9,
        [
          [0, 0.5],
          [1, 1],
        ],
        { rise: 4, pan: -0.2, to: 0.2 },
      );
      na(t, 238, "D4", { damp: 3 });
    },
    "toggle-on": (t) => {
      te(t, 0, { force: 0.7, pan: -0.2 });
      na(t, 68, "G4", { damp: 4, pan: 0.2 });
    },
    "toggle-off": (t) => {
      na(t, 0, "G4", { force: 0.6, damp: 12, pan: 0.2 });
      ka(t, 70, { force: 1, by: -3, pan: -0.2 });
    },
    check: (t) => {
      te(t, 0, { force: 0.6, by: 2 });
      na(t, 60, "A4", { damp: 3 });
    },
    uncheck: (t) => {
      na(t, 0, "A4", { force: 0.5, damp: 14 });
      tun(t, 68, "D4", { force: 0.9, damp: 8 });
    },
    select: (t) => tun(t, 0, "A4", { damp: 5 }),
    slide: (t) => te(t, 0, { by: 7 }),
    "step-up": (t) => {
      te(t, 0, { force: 0.4, by: 0 });
      na(t, 30, "B4", { damp: 13 });
    },
    "step-down": (t) => {
      te(t, 0, { force: 0.4, by: 3 });
      na(t, 30, "E4", { damp: 13 });
    },
    key: (t) => te(t, 0, { by: 0.7 * t.either() }),
    backspace: (t) => {
      te(t, 0, { force: 0.6, by: -4 });
      ge(t, 3, { force: 0.5, damp: 11, climb: -3, over: 20, by: 7 });
    },
    enter: (t) => {
      ge(t, 0, { damp: 4, climb: 2 });
      na(t, 2, "D4", { force: 0.6, damp: 6 });
    },
    tab: (t) => {
      te(t, 0, { force: 0.5, by: 4, pan: -0.2 });
      tun(t, 42, "E4", { damp: 6, pan: 0.1 });
    },
    next: (t) => {
      roll(t, 0, 88, 4, 1, { force: 0.7, rise: 5, pan: -0.6, to: 0.2 });
      na(t, 112, "A4", { damp: 5, pan: 0.45 });
    },
    back: (t) => {
      roll(t, 0, 88, 4, 1, {
        force: 0.7,
        rise: -5,
        by: 4,
        pan: 0.6,
        to: -0.2,
      });
      tun(t, 112, "D4", { damp: 6, pan: -0.45 });
    },
    refresh: (t) => {
      // A full turn of the rhythm, and it lands on one.
      roll(
        t,
        0,
        400,
        16,
        [
          [0, 0.7],
          [0.6, 1],
          [1, 0.9],
        ],
        { force: 0.6, rise: 5, pan: -0.5, to: 0.5 },
      );
      na(t, 105, "D4", { force: 0.6, damp: 6, pan: -0.2 });
      na(t, 265, "D4", { force: 0.7, damp: 6, pan: 0.2 });
      ge(t, 432, { damp: 1.6, climb: 5, over: 110 });
      na(t, 432, "A4", { force: 0.8, damp: 1.8 });
    },
    open: (t) => {
      ge(t, 0, { force: 0.8, damp: 3, climb: 7, over: 46 });
      na(t, 62, "A4", { force: 0.7, damp: 4 });
    },
    close: (t) => {
      na(t, 0, "A4", { force: 0.6, damp: 12 });
      ge(t, 56, { force: 0.9, damp: 5, climb: -5, over: 40, by: 3 });
    },
    expand: (t) => {
      tun(t, 0, "D4", { force: 0.6, damp: 7, pan: -0.2 });
      tun(t, 44, "G4", { force: 0.75, damp: 6 });
      tun(t, 88, "A4", { force: 0.9, damp: 5, pan: 0.2 });
    },
    collapse: (t) => {
      tun(t, 0, "A4", { force: 0.6, damp: 9, pan: 0.2 });
      tun(t, 40, "G4", { force: 0.75, damp: 9 });
      tun(t, 80, "D4", { force: 0.9, damp: 8, pan: -0.2 });
    },
    dialog: (t) => {
      ge(t, 0, { damp: 1.3, climb: 5, over: 120, pan: -0.15 });
      tun(t, 96, "D4", { force: 0.8, damp: 1.8, pan: 0.15 });
    },
    lift: (t) => {
      te(t, 0, { force: 0.5, by: -2 });
      te(t, 34, { force: 0.6, by: 2 });
      na(t, 66, "D5", { force: 0.8, damp: 10 });
    },
    drop: (t) => {
      ge(t, 0, { force: 1.1, damp: 3.4, climb: -4, over: 30, by: 2 });
      ka(t, 0, { force: 0.5 });
      te(t, 92, { force: 0.3, by: -4 });
      te(t, 140, { force: 0.13, by: -3 });
    },
    add: (t) => {
      te(t, 0, { force: 0.6, by: 0 });
      ge(t, 56, { force: 0.7, damp: 2.2, climb: 7, over: 60 });
      na(t, 56, "D5", { force: 0.8, damp: 2.4 });
    },
    delete: (t) => {
      roll(t, 0, 150, 6, 1, { force: 0.8, rise: -9, by: 5, to: -0.2 });
      ge(t, 180, { force: 1.1, damp: 2.4, climb: -7, over: 90, by: 7 });
      ka(t, 180, { force: 0.7, by: -5 });
    },
    copy: (t) => {
      na(t, 0, "E4", { force: 0.9, damp: 8, pan: -0.45 });
      na(t, 76, "E4", { damp: 5.5, pan: 0.45 });
    },
    undo: (t) => {
      roll(t, 0, 80, 4, 1, {
        force: 0.7,
        rise: -4,
        by: 5,
        pan: 0.4,
        to: -0.1,
      });
      ge(t, 96, { force: 0.9, damp: 4, climb: -6, over: 50, by: 6, pan: -0.3 });
    },
    like: (t) => {
      ge(t, 0, { force: 0.5, damp: 5, climb: 5, over: 30, by: 5 });
      na(t, 56, "D5", { damp: 2.2, rim: 0.35 });
    },
    success: (t) => {
      na(t, 0, "D4", { force: 0.8, damp: 2.4, pan: -0.2 });
      na(t, 94, "A4", { force: 0.85, damp: 2.2, pan: 0.1 });
      ge(t, 188, { force: 0.7, damp: 1.4, climb: 5, over: 100 });
      na(t, 188, "D5", { damp: 1.4, pan: 0.2 });
    },
    error: (t) => {
      for (const [at, by] of [
        [0, 0],
        [128, -4],
      ]) {
        ka(t, at, { force: 1.2, by });
        ge(t, at, { force: 0.8, damp: 7, climb: -2, over: 30, by });
        t.strike(shell, { at, force: 0.6, contact: 0.3 });
      }
    },
    warning: (t) => {
      for (const at of [0, 160]) {
        na(t, at, "E4", { force: 0.9, damp: 3.4 });
        te(t, at + 72, { force: 0.5, by: 3 });
      }
    },
    info: (t) => tun(t, 0, "D5", { damp: 1.7 }),
    progress: (t) => tun(t, 0, "D4", { damp: 13 }),
    complete: (t) => {
      roll(t, 0, 90, 4, 1, { force: 0.6, rise: 4 });
      ge(t, 116, { damp: 1, climb: 6, over: 140, pan: -0.1 });
      na(t, 116, "D4", { force: 0.8, damp: 1.1 });
      na(t, 124, "A4", { force: 0.6, damp: 1.1, pan: 0.2 });
    },
    notify: (t) => {
      na(t, 0, "D5", { force: 0.85, damp: 2.4, pan: -0.2 });
      te(t, 78, { force: 0.4, by: 4 });
      na(t, 144, "A4", { damp: 1.7, pan: 0.2 });
    },
    send: (t) => {
      ge(t, 0, { force: 0.7, damp: 2.4, climb: 12, over: 90, pan: -0.2 });
      roll(t, 26, 110, 5, 1, { force: 0.6, rise: 8, pan: -0.1, to: 0.7 });
    },
    receive: (t) => {
      te(t, 0, { force: 0.6, by: 4, pan: -0.45 });
      tun(t, 58, "G4", { force: 0.7, damp: 5, pan: -0.2 });
      tun(t, 118, "D4", { damp: 4 });
    },
    lock: (t) => {
      roll(t, 0, 80, 3, 1, { force: 0.7, rise: -4, by: 2 });
      ge(t, 112, { force: 1.1, damp: 4, climb: -3, over: 40, by: -2 });
      ka(t, 112, { force: 0.8, by: -4 });
    },
    unlock: (t) => {
      ka(t, 0, { force: 0.6 });
      ge(t, 70, { force: 0.8, damp: 2.4, climb: 8, over: 90 });
      na(t, 158, "A4", { force: 0.7, damp: 2.4 });
      na(t, 236, "D5", { force: 0.9, damp: 1.6 });
    },
    celebrate: (t) => {
      // Three times the same phrase, and it ends on the first beat.
      [0, 152, 304].forEach((at, i) => {
        te(t, at, { force: 0.7, by: 2 * i, pan: -0.3 });
        te(t, at + 38, { force: 0.6, by: 2 * i + 3, pan: 0.3 });
        na(t, at + 76, ["D4", "G4", "A4"][i], { force: 0.85, damp: 3 });
      });
      ge(t, 462, { force: 1, damp: 0.9, climb: 7, over: 170, pan: -0.15 });
      na(t, 462, "D5", { force: 0.9, damp: 1, pan: 0.15 });
      na(t, 468, "D4", { force: 0.7, damp: 1 });
    },
  },
  hands: {
    notes: "G3 A3 B3 D4 E4 G4 A4 B4 D5 E5 G5 A5",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      damp > 4
        ? tun(t, at, name, { force, damp: 1.1 * damp, pan })
        : na(t, at, name, { force, damp: 1.3 * damp, pan, rim: 0.35 }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      te(t, at, { force: 0.9 * force, by, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      ge(t, at, { force, damp: 3.4, by, climb: -3, over: 30, pan });
      return ka(t, at, { force: 0.45 * force, by, pan });
    },
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      roll(t, at, len, Math.max(3, Math.round(len / 26)), 1, {
        force: 0.6 * level,
        rise: 6 * up,
        pan,
        to,
      }),
  },
};
