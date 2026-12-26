import { pace } from "../gestures.mjs";
import { DESK, note, teeth } from "../studio.mjs";

// Zips, press studs and heavy cloth. A zip has no pitch of its own: its teeth
// go by one at a time, and a faster hand makes them a higher buzz. Cloth is
// thousands of threads that let go one by one, a few of them louder than the
// rest, and it swallows whatever touches it.
const tooth = {
  name: "tooth",
  hz: 3000,
  modes: [
    [1, 0.7],
    [1.7, 0.45],
    [2.6, 0.2],
  ],
  loss: 0.02,
  held: 950,
  size: 1.5,
  click: 0.6,
};
const stud = {
  name: "stud",
  hz: 1570,
  modes: [
    [1, 0.9],
    [1.83, 0.6],
    [2.9, 0.4],
    [4.4, 0.18],
  ],
  loss: 0.012,
  held: 230,
  size: 1.9,
  click: 0.7,
};
const rivet = {
  name: "rivet",
  hz: 1047,
  modes: [
    [1, 1],
    [2.41, 0.4],
    [4.3, 0.16],
  ],
  loss: 0.004,
  held: 30,
};
/** What's under it: a leg, a table, a hand. */
const under = {
  name: "under",
  hz: 215,
  modes: [
    [1, 1],
    [1.7, 0.7],
    [2.8, 0.45],
    [4.5, 0.2],
  ],
  loss: 0.12,
  held: 120,
};

/** A press stud: it gives, then it catches. */
const snap = (t, at, { force = 1, by = 0, pan = 0, soft = 0.7 } = {}) => {
  const up = 2 ** (by / 12);
  return t
    .strike(stud, {
      at,
      force: force * 0.35,
      contact: 0.12,
      hz: stud.hz * 1.35 * up,
      damp: 1.8,
      pan,
    })
    .strike(stud, {
      at: at + 7,
      force,
      contact: 0.09,
      hz: stud.hz * up,
      rattle: 0.25,
      pan,
    })
    .strike(under, {
      at: at + 7,
      force: force * soft,
      contact: 1.3,
      hz: under.hz * up ** 0.5,
      pan: pan * 0.5,
    });
};
/** Teeth past the slider. `speed` is the hand. */
const zip = (
  t,
  at,
  len,
  count,
  speed,
  { force = 0.6, by = 0, rise = 0, pan = 0, to = pan } = {},
) =>
  teeth(count, len, speed).forEach(({ at: later, fast }, i) => {
    const share = i / count;
    t.strike(tooth, {
      at: at + later,
      force: force * (0.35 + 0.65 * fast) * (0.8 + 0.4 * t.random()),
      contact: 0.09,
      hz: tooth.hz * 2 ** ((by + rise * share) / 12) * (1 + 0.05 * t.either()),
      pan: pan + (to - pan) * share,
      send: 0.15,
    });
  });
const cloth = (
  t,
  at,
  len,
  { level = 0.3, pan = 0, to = pan, bright = 1, swell = 1 } = {},
) =>
  t
    .scrape({
      at,
      len,
      speed: [
        [0, 0.12 * bright],
        [0.45, 0.62 * bright],
        [1, 0.14 * bright],
      ],
      grain: 0.62,
      level: level * 0.9,
      pan,
      to,
    })
    .crackle({
      at,
      len,
      rate: 420,
      hz: 1500 * bright,
      level: level * 1.1,
      ring: 0.5,
      swell,
      pan,
      to,
    });
/** Hooks and loops, pulled apart. */
const rip = (t, at, len, { level = 0.6, pan = 0, to = pan, rise = 1 } = {}) =>
  t.crackle({
    at,
    len,
    rate: 1100,
    hz: [
      [0, 1300],
      [1, 1300 * rise],
    ],
    level,
    alpha: 1.3,
    ring: 0.7,
    range: 60,
    pan,
    to,
  });
const pat = (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(under, {
      at,
      force,
      contact: 1.8,
      hz: under.hz * 2 ** (by / 12),
      pan,
    })
    .crackle({ at, len: 26, rate: 500, hz: 1300, level: force * 0.3, pan });
/** The small brass ones, tapped with a nail. */
const tap = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t
    .strike(rivet, {
      at,
      force,
      contact: 0.12,
      hz: note(name),
      damp,
      pan,
      send: 0.35,
    })
    .strike(under, { at, force: force * 0.3, contact: 1, pan: pan * 0.5 });

export const denim = {
  id: "denim",
  name: "Denim",
  about: "Zips, press studs and heavy cloth. Tactile and worn in.",
  suits: "fashion, shops, luggage and travel",
  kind: "things",
  room: {
    near: [[0.9, 0.16, 0.2]],
    walls: DESK,
    distance: 2.2,
    tail: 0.24,
    bright: 3600,
    level: 0.08,
  },
  sounds: {
    hover: (t) => cloth(t, 0, 62, { level: 1, bright: 0.9 }),
    click: (t) => snap(t, 0),
    press: (t) => {
      pat(t, 0, { by: 8 });
      t.strike(stud, { at: 3, force: 0.3, contact: 0.2, hz: 1100, damp: 1.6 });
    },
    release: (t) => {
      cloth(t, 0, 26, { level: 0.3, bright: 1.3 });
      t.strike(stud, { at: 18, force: 0.8, contact: 0.1, hz: 2200, damp: 1.6 });
    },
    "double-click": (t) => {
      snap(t, 0, { force: 0.8 });
      snap(t, 98, { by: 2 });
    },
    "long-press": (t) => {
      zip(
        t,
        0,
        225,
        26,
        [
          [0, 0.25],
          [1, 1],
        ],
        { rise: 5, force: 0.5 },
      );
      snap(t, 238, { by: 2 });
    },
    "toggle-on": (t) => {
      zip(
        t,
        0,
        58,
        11,
        [
          [0, 0.6],
          [1, 1],
        ],
        { by: 1, rise: 6, pan: -0.2, to: 0.1 },
      );
      snap(t, 62, { by: 4, pan: 0.15, soft: 0.4 });
    },
    "toggle-off": (t) => {
      zip(
        t,
        0,
        58,
        11,
        [
          [0, 1],
          [1, 0.5],
        ],
        { by: 5, rise: -8, pan: 0.2, to: -0.1 },
      );
      pat(t, 64, { by: -2, pan: -0.15 });
    },
    check: (t) => {
      snap(t, 0, { force: 0.6, by: 0, soft: 0.3 });
      tap(t, 62, "E6", { damp: 4 });
    },
    uncheck: (t) => {
      tap(t, 0, "D6", { force: 0.5, damp: 9 });
      snap(t, 58, { force: 0.8, by: -4 });
    },
    select: (t) => {
      tap(t, 0, "B5", { damp: 7 });
      cloth(t, 0, 24, { level: 0.14 });
    },
    slide: (t) =>
      t.strike(stud, { force: 0.8, contact: 0.09, hz: 2500, damp: 2.4 }),
    "step-up": (t) =>
      zip(
        t,
        0,
        40,
        6,
        [
          [0, 0.5],
          [1, 1],
        ],
        { rise: 9, force: 1 },
      ),
    "step-down": (t) =>
      zip(
        t,
        0,
        44,
        5,
        [
          [0, 1],
          [1, 0.5],
        ],
        { rise: -9, force: 1 },
      ),
    key: (t) => {
      t.strike(stud, {
        force: 0.7,
        contact: 0.13,
        hz: 1850 * (1 + 0.04 * t.either()),
        damp: 2,
      });
      pat(t, 1, { force: 0.3, by: 10 });
    },
    backspace: (t) => {
      pat(t, 0, { force: 0.9, by: 9 });
      cloth(t, 2, 46, { level: 0.7, bright: 0.8 });
    },
    enter: (t) => {
      pat(t, 0, { force: 1.1, by: -2 });
      snap(t, 6, { force: 0.8, by: -5 });
    },
    tab: (t) => {
      cloth(t, 0, 56, { level: 0.5, pan: -0.2, to: 0.2 });
      t.strike(stud, { at: 44, force: 0.6, contact: 0.13, damp: 1.6 });
    },
    next: (t) => {
      zip(
        t,
        0,
        135,
        25,
        [
          [0, 0.3],
          [0.7, 1],
          [1, 0.7],
        ],
        { rise: 7, pan: -0.6, to: 0.6 },
      );
      cloth(t, 0, 135, { level: 0.2, pan: -0.6, to: 0.6 });
    },
    back: (t) => {
      zip(
        t,
        0,
        135,
        25,
        [
          [0, 0.8],
          [0.3, 1],
          [1, 0.25],
        ],
        { by: 5, rise: -8, pan: 0.6, to: -0.6 },
      );
      cloth(t, 0, 135, { level: 0.2, pan: 0.6, to: -0.6 });
    },
    refresh: (t) => {
      // Open, and shut again.
      zip(
        t,
        0,
        190,
        34,
        [
          [0, 0.4],
          [0.6, 1],
          [1, 0.3],
        ],
        { rise: 6, pan: -0.5, to: 0.5 },
      );
      zip(
        t,
        220,
        180,
        34,
        [
          [0, 0.4],
          [0.5, 1],
          [1, 0.4],
        ],
        { by: 4, rise: -5, pan: 0.5, to: -0.1 },
      );
      snap(t, 420, { force: 1 });
    },
    open: (t) => {
      snap(t, 0, { force: 0.7, by: 3, soft: 0.3 });
      cloth(t, 14, 90, { level: 0.6, bright: 1.25, pan: -0.15, to: 0.15 });
    },
    close: (t) => {
      cloth(t, 0, 60, { level: 0.5, bright: 0.8, pan: 0.15, to: -0.05 });
      snap(t, 52, { force: 1, by: -3 });
    },
    expand: (t) => {
      zip(
        t,
        0,
        96,
        17,
        [
          [0, 0.4],
          [1, 1],
        ],
        { rise: 9, pan: -0.2, to: 0.2 },
      );
      tap(t, 98, "A5", { force: 0.4, damp: 8 });
    },
    collapse: (t) => {
      zip(
        t,
        0,
        96,
        17,
        [
          [0, 1],
          [1, 0.4],
        ],
        { by: 5, rise: -9, pan: 0.2, to: -0.2 },
      );
      pat(t, 98, { force: 0.7, by: 1 });
    },
    dialog: (t) => {
      // A bag is put down and opened.
      pat(t, 0, { force: 1, by: -5 });
      snap(t, 88, { force: 0.8, by: 0, pan: -0.15 });
      snap(t, 170, { force: 0.9, by: 3, pan: 0.15 });
      tap(t, 177, "A5", { force: 0.5, damp: 3, pan: 0.15 });
    },
    lift: (t) => {
      cloth(t, 0, 70, { level: 0.7, bright: 1.4 });
      t.strike(stud, { at: 52, force: 0.35, contact: 0.1, hz: 2400, damp: 2 });
    },
    drop: (t) => {
      pat(t, 0, { force: 1.2, by: -4 });
      cloth(t, 6, 90, { level: 0.26, bright: 0.8 });
      t.strike(stud, { at: 4, force: 0.25, contact: 0.14, rattle: 0.8 });
    },
    add: (t) => {
      // Into the pocket.
      cloth(t, 0, 84, { level: 0.6, bright: 1.1, pan: 0.1 });
      pat(t, 78, { force: 0.7, by: 3 });
      tap(t, 96, "D6", { force: 0.8, damp: 2.6 });
    },
    delete: (t) => {
      rip(t, 0, 230, { level: 0.9, pan: 0.3, to: -0.3, rise: 1.7 });
      pat(t, 262, { force: 0.8, by: -5, pan: -0.25 });
    },
    copy: (t) => {
      snap(t, 0, { force: 0.9, by: 1, pan: -0.45 });
      snap(t, 80, { by: 1, pan: 0.45 });
    },
    undo: (t) => {
      rip(t, 0, 96, { level: 0.8, pan: 0.4, to: -0.3, rise: 0.7 });
      snap(t, 100, { force: 0.7, by: -3, pan: -0.3 });
    },
    like: (t) => {
      snap(t, 0, { force: 0.5, by: 4, soft: 0.3 });
      tap(t, 46, "A6", { damp: 2.4 });
    },
    success: (t) => {
      snap(t, 0, { force: 0.8, by: 0 });
      tap(t, 74, "D6", { force: 0.8, damp: 2.6, pan: -0.15 });
      tap(t, 160, "A6", { damp: 1.6, pan: 0.15 });
    },
    error: (t) => {
      // The zip is stuck.
      for (const [at, by] of [
        [0, -4],
        [132, -8],
      ]) {
        zip(
          t,
          at,
          42,
          7,
          [
            [0, 1],
            [1, 0.3],
          ],
          { by, rise: -4, force: 0.8 },
        );
        pat(t, at + 44, { force: 1, by });
      }
    },
    warning: (t) => {
      for (const at of [0, 160]) {
        snap(t, at, { force: 0.8, by: 2, soft: 0.4 });
        tap(t, at + 7, "B5", { force: 0.8, damp: 5 });
      }
    },
    info: (t) => tap(t, 0, "E6", { damp: 1.7 }),
    progress: (t) => tap(t, 0, "A5", { damp: 14 }),
    complete: (t) => {
      // All the way up.
      zip(
        t,
        0,
        170,
        32,
        [
          [0, 0.3],
          [0.8, 1],
          [1, 0.6],
        ],
        { rise: 8, force: 0.45, pan: -0.2, to: 0.2 },
      );
      snap(t, 180, { force: 0.9, by: 0 });
      tap(t, 187, "A5", { force: 0.7, damp: 1.7, pan: -0.1 });
      tap(t, 194, "E6", { force: 0.7, damp: 1.7, pan: 0.2 });
    },
    notify: (t) => {
      tap(t, 0, "A6", { force: 0.9, damp: 2.4, pan: -0.2 });
      tap(t, 118, "E6", { damp: 1.8, pan: 0.2 });
      cloth(t, 0, 40, { level: 0.1 });
    },
    send: (t) => {
      zip(
        t,
        0,
        150,
        34,
        [
          [0, 0.2],
          [1, 1],
        ],
        { by: -2, rise: 12, pan: -0.4, to: 0.7 },
      );
      t.whoosh({
        at: 20,
        len: 190,
        speed: [
          [0, 3],
          [0.7, 14],
          [1, 4],
        ],
        thick: 5,
        q: 0.8,
        level: 0.3,
        pan: -0.3,
        to: 0.8,
      });
    },
    receive: (t) => {
      cloth(t, 0, 70, { level: 0.6, pan: -0.5, to: -0.1 });
      snap(t, 72, { force: 0.8, by: -1 });
    },
    lock: (t) => {
      zip(
        t,
        0,
        130,
        22,
        [
          [0, 0.5],
          [0.6, 1],
          [1, 0.5],
        ],
        { by: 2, rise: -4 },
      );
      snap(t, 140, { force: 0.9, by: -3, pan: -0.1 });
      snap(t, 214, { force: 1.1, by: -6, pan: 0.1 });
    },
    unlock: (t) => {
      snap(t, 0, { force: 0.8, by: -2 });
      zip(
        t,
        52,
        150,
        28,
        [
          [0, 0.4],
          [1, 1],
        ],
        { rise: 9, force: 0.5 },
      );
      tap(t, 212, "D6", { force: 0.85, damp: 2 });
    },
    celebrate: (t) => {
      [0, 78, 156, 234].forEach((at, i) =>
        snap(t, at, {
          force: 0.7 + 0.08 * i,
          by: 2 * i,
          pan: i % 2 ? 0.35 : -0.35,
          soft: 0.4,
        }),
      );
      zip(
        t,
        290,
        130,
        30,
        [
          [0, 0.4],
          [1, 1],
        ],
        { rise: 10, force: 0.4, pan: -0.4, to: 0.4 },
      );
      tap(t, 430, "D6", { force: 0.7, damp: 1.3, pan: -0.25 });
      tap(t, 438, "A6", { force: 0.8, damp: 1.3 });
      tap(t, 446, "D7", { force: 0.6, damp: 1.3, pan: 0.25 });
    },
  },
  hands: {
    notes: "D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 E7",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      tap(t, at, name, { force: 0.9 * force, damp: 1.5 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      t.strike(stud, {
        at,
        force: 0.7 * force,
        contact: 0.13,
        hz: stud.hz * 2 ** ((by - 1) / 12),
        damp: 2,
        pan,
      });
      return pat(t, at + 1, { force: 0.25 * force, by: 9, pan });
    },
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      snap(t, at, { force, by: by - 4, pan, soft: 1.2 }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) => {
      zip(t, at, len, Math.round(len / 6.5), pace(up), {
        force: 0.5 * level,
        rise: 8 * up,
        pan,
        to,
      });
      return cloth(t, at, len, { level: 0.25 * level, pan, to });
    },
  },
};
