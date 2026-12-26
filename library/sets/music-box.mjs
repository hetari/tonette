import { pace } from "../gestures.mjs";
import { DESK, note, teeth } from "../studio.mjs";

// A steel comb, a drum with pins, and the box they're screwed to. A tooth is a
// bar held at one end, so its overtones are at 6.3 and 17.5 times: too far off
// to be heard as part of the note, which is why it sounds so pure and so small.
const tooth = {
  name: "tooth",
  hz: 1047,
  modes: [
    [1, 1],
    [6.27, 0.24],
    [17.55, 0.05],
  ],
  loss: 0.0009,
  grows: 0.2,
  held: 4,
};
const lid = {
  name: "lid",
  hz: 415,
  modes: [
    [1, 1],
    [1.62, 0.8],
    [2.47, 0.6],
    [3.9, 0.4],
    [6.1, 0.2],
  ],
  loss: 0.04,
  held: 110,
};
/** The small lever that holds the spring back. */
const pawl = {
  name: "pawl",
  hz: 2650,
  modes: [
    [1, 0.6],
    [1.52, 0.5],
    [2.33, 0.35],
  ],
  loss: 0.012,
  held: 420,
  size: 0.9,
  click: 0.5,
};

/** A pin lifts a tooth and lets it go. The box carries it. */
const pick = (
  t,
  at,
  name,
  { force = 1, damp = 1, pan = 0, pin = 0.18, box = 0.12 } = {},
) =>
  t
    .strike(pawl, {
      at,
      force: force * pin,
      contact: 0.1,
      hz: 3100,
      damp: 1.6,
      pan,
    })
    .strike(tooth, {
      at: at + 3,
      force,
      contact: 0.09,
      hz: note(name),
      damp,
      pan,
      send: 0.35,
    })
    .strike(lid, { at: at + 3, force: force * box, contact: 0.5, pan });
const tick = (t, at, { force = 1, by = 0, pan = 0, box = 0.5 } = {}) => {
  const up = 2 ** (by / 12);
  return t
    .strike(pawl, { at, force, contact: 0.08, hz: pawl.hz * up, pan })
    .strike(lid, {
      at,
      force: force * box,
      contact: 0.4,
      hz: lid.hz * up,
      pan,
    });
};
const shut = (t, at, { force = 1, by = 0 } = {}) =>
  t
    .strike(lid, {
      at,
      force,
      contact: 0.7,
      hz: lid.hz * 0.62 * 2 ** (by / 12),
      rattle: 0.3,
    })
    .strike(pawl, { at: at + 6, force: force * 0.25, contact: 0.1 });
/** The key is turned. */
const wind = (
  t,
  at,
  len,
  count,
  speed,
  { force = 0.6, by = 0, rise = 0, pan = 0, to = pan } = {},
) =>
  teeth(count, len, speed).forEach(({ at: later, fast }, i) =>
    tick(t, at + later, {
      force: force * (0.5 + 0.5 * fast) * (0.85 + 0.3 * t.random()),
      by: by + (rise * i) / count + 0.4 * t.either(),
      pan: pan + ((to - pan) * i) / count,
      box: 0.35,
    }),
  );
const run = (t, at, names, gap, { from = 0, to = 0, damp = 2, box } = {}) =>
  names.forEach((name, i) =>
    pick(t, at + i * gap, name, {
      force: 0.65 + (0.3 * i) / names.length,
      damp,
      box,
      pan: from + ((to - from) * i) / Math.max(names.length - 1, 1),
    }),
  );

export const musicBox = {
  id: "music-box",
  name: "Music Box",
  about: "A steel comb and a drum with pins, in a small box. Tiny and tender.",
  suits: "gifts, children, keepsakes and seasonal things",
  kind: "notes",
  room: {
    near: [
      [0.4, 0.34, 0.1],
      [0.9, 0.24, -0.3],
    ],
    walls: DESK,
    distance: 3,
    tail: 0.6,
    bright: 6500,
    level: 0.12,
  },
  sounds: {
    hover: (t) => pick(t, 0, "G6", { damp: 12, pin: 0.05, box: 0 }),
    click: (t) => pick(t, 0, "C6", { damp: 7, pin: 0.6, box: 0.6 }),
    press: (t) => tick(t, 0, { by: -7, box: 1.4 }),
    release: (t) => pick(t, 0, "E6", { damp: 9, pin: 0.8, box: 0.2 }),
    "double-click": (t) => {
      pick(t, 0, "C6", { force: 0.8, damp: 10, pin: 0.6, box: 0.6 });
      pick(t, 96, "D6", { damp: 7, pin: 0.6, box: 0.6 });
    },
    "long-press": (t) => {
      wind(
        t,
        0,
        215,
        7,
        [
          [0, 0.5],
          [1, 1],
        ],
        { rise: 5 },
      );
      pick(t, 240, "G5", { damp: 2.4 });
    },
    "toggle-on": (t) => {
      tick(t, 0, { force: 0.7, by: -2, pan: -0.15 });
      pick(t, 62, "G6", { damp: 3.4, pan: 0.15 });
    },
    "toggle-off": (t) => {
      pick(t, 0, "G6", { force: 0.6, damp: 10, pan: 0.15 });
      tick(t, 70, { by: -6, box: 1.1, pan: -0.15 });
      pick(t, 70, "C6", { force: 0.4, damp: 7, pan: -0.15 });
    },
    check: (t) => {
      pick(t, 0, "E6", { force: 0.6, damp: 6 });
      pick(t, 68, "A6", { damp: 2.4 });
    },
    uncheck: (t) => {
      pick(t, 0, "A6", { force: 0.55, damp: 10 });
      pick(t, 70, "D6", { force: 0.85, damp: 7 });
    },
    select: (t) => pick(t, 0, "E6", { damp: 5, pin: 0.4 }),
    slide: (t) => tick(t, 0, { by: 3, box: 0.3 }),
    "step-up": (t) => {
      tick(t, 0, { force: 0.45, by: 0, box: 0.2 });
      pick(t, 26, "E6", { damp: 13 });
    },
    "step-down": (t) => {
      tick(t, 0, { force: 0.45, by: -3, box: 0.2 });
      pick(t, 26, "A5", { damp: 13 });
    },
    key: (t) => tick(t, 0, { by: -3 + 0.6 * t.either(), box: 0.9 }),
    backspace: (t) => tick(t, 0, { by: -10, box: 1 }),
    enter: (t) => {
      shut(t, 0, { force: 0.9, by: 4 });
      pick(t, 8, "C5", { force: 0.7, damp: 6 });
    },
    tab: (t) => {
      tick(t, 0, { force: 0.5, by: 1 });
      pick(t, 32, "A5", { damp: 6 });
    },
    next: (t) => run(t, 0, ["G5", "C6", "E6"], 44, { from: -0.5, to: 0.5 }),
    back: (t) => run(t, 0, ["E6", "C6", "G5"], 44, { from: 0.5, to: -0.5 }),
    refresh: (t) => {
      wind(
        t,
        0,
        380,
        13,
        [
          [0, 0.4],
          [0.5, 1],
          [1, 0.6],
        ],
        { rise: 7, pan: -0.5, to: 0.5 },
      );
      run(t, 410, ["C6", "G6"], 74, { damp: 1.5 });
    },
    open: (t) => {
      tick(t, 0, { force: 0.8, by: -4, box: 1 });
      run(t, 44, ["C6", "G6"], 50, { from: -0.1, to: 0.15, damp: 3 });
    },
    close: (t) => {
      pick(t, 0, "G6", { force: 0.5, damp: 9 });
      shut(t, 54, { force: 1 });
    },
    expand: (t) => run(t, 0, ["A5", "D6", "E6"], 40, { damp: 5 }),
    collapse: (t) => run(t, 0, ["E6", "D6", "A5"], 38, { damp: 7 }),
    dialog: (t) => {
      tick(t, 0, { force: 0.5, by: -5, box: 1.2 });
      pick(t, 60, "C5", { damp: 1.5, pan: -0.2 });
      pick(t, 74, "G5", { force: 0.8, damp: 1.5 });
      pick(t, 88, "E6", { force: 0.7, damp: 1.5, pan: 0.2 });
    },
    lift: (t) => {
      wind(t, 0, 40, 3, 1, { force: 0.5, by: 2, rise: 4 });
      pick(t, 48, "A6", { force: 0.7, damp: 7 });
    },
    drop: (t) => {
      shut(t, 0, { force: 1.1, by: -2 });
      tick(t, 84, { force: 0.3, by: -6, box: 1 });
      tick(t, 126, { force: 0.13, by: -5, box: 1 });
      pick(t, 2, "C6", { force: 0.2, damp: 6 });
    },
    add: (t) => {
      tick(t, 0, { force: 0.6, by: -1 });
      pick(t, 56, "C6", { force: 0.8, damp: 2.6, pan: -0.15 });
      pick(t, 66, "E6", { force: 0.9, damp: 2, pan: 0.15 });
    },
    delete: (t) => {
      // It runs down.
      let at = 0;
      ["E6", "C6", "A5", "F5"].forEach((name, i) => {
        pick(t, at, name, {
          force: 0.85 - 0.08 * i,
          damp: 4,
          pan: 0.2 - 0.1 * i,
        });
        at += 46 + 17 * i;
      });
      shut(t, at - 24, { force: 0.9, by: -3 });
    },
    copy: (t) => {
      pick(t, 0, "D6", { force: 0.9, damp: 7, pan: -0.4, pin: 0.4 });
      pick(t, 74, "D6", { damp: 4.5, pan: 0.4, pin: 0.4 });
    },
    undo: (t) => {
      wind(
        t,
        0,
        90,
        5,
        [
          [0, 1],
          [1, 0.5],
        ],
        { rise: -6, pan: 0.4, to: -0.2 },
      );
      pick(t, 104, "G5", { force: 0.9, damp: 5, pan: -0.3 });
    },
    like: (t) => {
      pick(t, 0, "G5", { force: 0.5, damp: 5 });
      pick(t, 46, "E7", { damp: 1.6 });
    },
    success: (t) => {
      pick(t, 0, "C6", { force: 0.8, damp: 1.8, pan: -0.2 });
      pick(t, 92, "E6", { force: 0.85, damp: 1.6 });
      pick(t, 184, "C7", { damp: 1, pan: 0.2 });
    },
    error: (t) => {
      // The drum sticks: the same tooth twice, held down, then the case.
      for (const [at, name] of [
        [0, "F#5"],
        [118, "C5"],
      ]) {
        tick(t, at, { force: 0.9, by: -9, box: 1.5 });
        pick(t, at, name, { force: 0.9, damp: 14, pin: 0.6 });
        pick(t, at + 5, at ? "C#5" : "G5", { force: 0.6, damp: 14 });
      }
      shut(t, 118, { force: 0.6, by: -5 });
    },
    warning: (t) => {
      for (const at of [0, 164]) {
        pick(t, at, "A5", { force: 0.85, damp: 3, pan: -0.15 });
        pick(t, at, "D6", { force: 0.85, damp: 3, pan: 0.15 });
        tick(t, at, { force: 0.3, by: -4 });
      }
    },
    info: (t) => pick(t, 0, "G6", { damp: 1.3 }),
    progress: (t) => pick(t, 0, "G5", { damp: 14, pin: 0.4, box: 0.4 }),
    complete: (t) => {
      run(t, 0, ["G5", "C6"], 68, { from: -0.2, to: 0, damp: 1.8 });
      pick(t, 150, "E6", { damp: 1, pan: 0.15 });
      pick(t, 160, "C5", { force: 0.7, damp: 1, pan: -0.15 });
    },
    notify: (t) => {
      pick(t, 0, "A6", { force: 0.85, damp: 1.7, pan: -0.2 });
      pick(t, 122, "D6", { force: 0.7, damp: 1.6 });
      pick(t, 244, "A6", { force: 0.85, damp: 1.1, pan: 0.2 });
    },
    send: (t) =>
      run(t, 0, ["C6", "D6", "E6", "G6", "C7"], 30, {
        from: -0.3,
        to: 0.7,
        damp: 3,
      }),
    receive: (t) => {
      run(t, 0, ["G6", "E6"], 74, { from: -0.45, to: -0.05, damp: 3.4 });
      tick(t, 74, { force: 0.35, by: -4, box: 1 });
    },
    lock: (t) => {
      pick(t, 0, "C6", { force: 0.5, damp: 6 });
      shut(t, 70, { force: 1.1, by: -2 });
      wind(t, 150, 56, 3, 1, { force: 0.8, by: -2, rise: -3 });
    },
    unlock: (t) => {
      wind(t, 0, 60, 3, 1, { force: 0.8, by: -3, rise: 5 });
      run(t, 96, ["G5", "C6", "E6"], 76, { from: -0.2, to: 0.2, damp: 1.4 });
    },
    celebrate: (t) => {
      run(t, 0, ["C6", "E6", "G6", "E6", "G6", "C7"], 70, {
        from: -0.5,
        to: 0.5,
        damp: 1.6,
      });
      pick(t, 436, "C5", { force: 0.8, damp: 0.8, pan: -0.25 });
      pick(t, 444, "G5", { force: 0.7, damp: 0.8 });
      pick(t, 452, "E7", { force: 0.6, damp: 0.8, pan: 0.25 });
    },
  },
  hands: {
    notes: "C5 D5 E5 G5 A5 C6 D6 E6 G6 A6 C7 D7",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      pick(t, at, name, { force, damp: 1.4 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      tick(t, at, { force: 0.9 * force, by, pan }),
    land: (t, at, { force = 1, by = 0 } = {}) => shut(t, at, { force, by }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      wind(t, at, len, Math.max(3, Math.round(len / 21)), pace(up), {
        force: 0.6 * level,
        by: 1,
        rise: 6 * up,
        pan,
        to,
      }),
  },
};
