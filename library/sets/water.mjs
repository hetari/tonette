import { shifted, way } from "../gestures.mjs";
import { note, walls } from "../studio.mjs";

// Drops and bubbles. The plink of a drop isn't the drop: it's the bubble it
// pulls under, a moment later, and its size sets the pitch: a millimetre and a
// half is about 2,000 a second. One that has to be a note falls into a glass,
// and the glass keeps it.
const glass = {
  name: "glass",
  hz: 800,
  modes: [
    [1, 1],
    [2.71, 0.12],
    [5.1, 0.05],
  ],
  loss: 0.002,
  held: 9,
};

const drop = (
  t,
  at,
  name,
  { level = 1, rise = 0.12, fade = 26, pan = 0, tap = 0.25, late = 5 } = {},
) => {
  const hz = typeof name === "number" ? name : note(name);
  // What rings long enough to be a note has to stay on it.
  const long = fade >= 34;
  const climb = long ? rise * 0.3 : rise;
  t.crackle({
    at,
    len: 9,
    rate: 700,
    hz: 5200,
    level: tap * level * 0.8,
    ring: 0.3,
    pan,
    send: 0.3,
  })
    .noise({
      at,
      len: 7,
      hz: 5600,
      q: 0.7,
      level: tap * level * 0.5,
      peak: 0.1,
      curve: 3,
      pan,
      send: 0.3,
    })
    .bubble({
      at: at + late,
      hz,
      level,
      rise: climb,
      fade: long ? fade * 0.62 : fade * 0.9,
      pan,
      send: 0.45,
    });
  if (long)
    t.strike(glass, {
      at: at + late,
      force: level * 0.55,
      contact: 1.6 * (800 / hz) ** 0.5,
      hz,
      damp: 1000 / (fade * 1.25) / (Math.PI * hz * glass.loss + glass.held),
      pan,
      send: 0.5,
    });
  // It takes a few small ones down with it, and those only last as long as
  // heat and sound let them.
  for (let i = 0; i < 3; i++)
    t.bubble({
      at: at + late + 9 + 34 * t.random(),
      hz: hz * (1.5 + 1.7 * t.random()),
      level: level * 0.14 * t.random(),
      pan: pan + 0.3 * t.either(),
      send: 0.4,
    });
  return t;
};
/** Air goes through something narrow: a run of bubbles, each a bit off. */
const glug = (
  t,
  at,
  len,
  from,
  to,
  count,
  { level = 0.6, pan = 0, end = pan, fade = 24 } = {},
) => {
  for (let i = 0; i < count; i++) {
    const share = i / Math.max(count - 1, 1);
    t.bubble({
      at: at + len * share + t.either() * 4,
      hz: from * (to / from) ** share * (1 + 0.05 * t.either()),
      level: level * (0.7 + 0.5 * t.random()),
      rise: 0.18,
      fade: fade * 0.85,
      pan: pan + (end - pan) * share + 0.12 * t.either(),
      send: 0.35,
    });
  }
  return t;
};
/** Many small ones at once. */
const fizz = (
  t,
  at,
  len,
  rate,
  from,
  to,
  { level = 0.12, pan = 0, end = pan } = {},
) => {
  for (let time = 0; time < len;) {
    const share = time / len;
    t.bubble({
      at: at + time,
      hz: from * (to / from) ** share * 2 ** (t.either() * 0.7),
      level: level * t.random() * Math.sin(Math.PI * Math.min(share + 0.15, 1)),
      rise: 0.1,
      pan: pan + (end - pan) * share + 0.4 * t.either(),
      send: 0.3,
    });
    time += (-Math.log(1 - t.random() * 0.97) * 1000) / rate;
  }
  return t;
};
/** Water moved by a hand: a rush, and all the bubbles in it. */
const swash = (
  t,
  at,
  len,
  hz,
  { level = 0.16, peak = 0.5, pan = 0, to = pan } = {},
) => {
  t.noise({
    at,
    len,
    hz,
    q: 0.9,
    level: level * 0.7,
    peak,
    grit: 0.6,
    pan,
    to,
    curve: 1.5,
    send: 0.3,
  });
  const [low, high] = [hz[0][1], hz.at(-1)[1]];
  return fizz(t, at, len, 170, low * 0.9, high * 0.9, {
    level: level * 0.9,
    pan,
    end: to,
  });
};

export const water = {
  id: "water",
  name: "Water",
  about: "Drops, bubbles and a still pool. Round and fresh.",
  suits: "wellness, weather, music and playful apps",
  kind: "outdoors",
  room: {
    // Tiles, which keep hardly anything.
    walls: walls({
      size: [2.3, 3.1, 2.5],
      from: [0.7, 0.6, 0.8],
      ears: [1, 1.3, 1.5],
      soft: 0.25,
    }),
    distance: 1.1,
    tail: 0.75,
    bright: 7500,
    level: 0.15,
  },
  sounds: {
    hover: (t) => t.bubble({ hz: 1900, fade: 11, level: 1, rise: 0.08 }),
    click: (t) => drop(t, 0, "C6", { fade: 17, tap: 0.5 }),
    press: (t) => drop(t, 0, "C5", { fade: 26, rise: 0.05, tap: 0.4 }),
    release: (t) =>
      drop(t, 0, "G6", { fade: 12, rise: 0.2, tap: 0.3, late: 2 }),
    "double-click": (t) => {
      drop(t, 0, "C6", { fade: 15, level: 0.85, tap: 0.5 });
      drop(t, 94, "D6", { fade: 16, tap: 0.5 });
    },
    "long-press": (t) => {
      glug(t, 0, 200, 420, 760, 7, { level: 0.32, fade: 18 });
      drop(t, 226, "G5", { fade: 34, rise: 0.2 });
    },
    "toggle-on": (t) => {
      drop(t, 0, "G5", { level: 0.7, fade: 15, pan: -0.15 });
      drop(t, 66, "D6", { fade: 24, rise: 0.18, pan: 0.15 });
    },
    "toggle-off": (t) => {
      drop(t, 0, "D6", { level: 0.7, fade: 13, rise: 0.04, pan: 0.15 });
      drop(t, 66, "G5", { fade: 26, rise: 0.02, pan: -0.15 });
    },
    check: (t) => {
      drop(t, 0, "E6", { level: 0.7, fade: 12 });
      drop(t, 74, "A6", { fade: 24, rise: 0.12 });
    },
    uncheck: (t) => {
      drop(t, 0, "G6", { level: 0.6, fade: 11, rise: 0.02 });
      drop(t, 74, "C6", { level: 0.9, fade: 18, rise: 0.02 });
    },
    select: (t) => drop(t, 0, "E6", { fade: 15, tap: 0.35 }),
    slide: (t) =>
      t
        .bubble({ hz: note("A6"), fade: 7, rise: 0.08 })
        .noise({ len: 5, hz: 7000, level: 0.25, peak: 0.1 }),
    "step-up": (t) =>
      t
        .bubble({ hz: note("E6"), fade: 12, rise: 0.3 })
        .noise({ len: 5, hz: 7000, level: 0.2, peak: 0.1 }),
    "step-down": (t) =>
      t
        .bubble({ hz: note("A5"), fade: 14, rise: 0.02 })
        .noise({ len: 5, hz: 5000, level: 0.2, peak: 0.1 }),
    key: (t) => drop(t, 0, "D6", { fade: 8, tap: 0.9, late: 3 }),
    backspace: (t) =>
      drop(t, 0, "F5", { fade: 11, tap: 0.8, rise: 0.02, late: 3 }),
    enter: (t) => {
      drop(t, 0, "C5", { fade: 34, tap: 0.7, rise: 0.1 });
      drop(t, 52, "G5", { level: 0.45, fade: 20 });
    },
    tab: (t) => {
      swash(
        t,
        0,
        46,
        [
          [0, 900],
          [1, 1900],
        ],
        { level: 0.16 },
      );
      drop(t, 22, "A5", { fade: 18, tap: 0.3 });
    },
    next: (t) => {
      swash(
        t,
        0,
        170,
        [
          [0, 700],
          [0.6, 2300],
          [1, 1400],
        ],
        { level: 0.5, pan: -0.6, to: 0.6 },
      );
      glug(t, 26, 104, 640, 1250, 5, {
        level: 0.42,
        pan: -0.4,
        end: 0.5,
        fade: 16,
      });
    },
    back: (t) => {
      swash(
        t,
        0,
        170,
        [
          [0, 1700],
          [0.4, 2000],
          [1, 600],
        ],
        { level: 0.5, peak: 0.4, pan: 0.6, to: -0.6 },
      );
      glug(t, 26, 104, 1150, 560, 5, {
        level: 0.42,
        pan: 0.4,
        end: -0.5,
        fade: 16,
      });
    },
    refresh: (t) => {
      // Once round the basin.
      swash(
        t,
        0,
        460,
        [
          [0, 500],
          [0.5, 2400],
          [1, 700],
        ],
        { level: 0.5, pan: -0.7, to: 0.7 },
      );
      fizz(t, 40, 380, 60, 900, 1900, { level: 0.35, pan: -0.5, end: 0.5 });
      drop(t, 452, "C6", { fade: 34 });
    },
    open: (t) => {
      glug(t, 0, 84, 520, 1180, 4, { level: 0.55, fade: 17 });
      drop(t, 104, "G6", { level: 0.75, fade: 18, rise: 0.2 });
    },
    close: (t) => {
      glug(t, 0, 76, 1500, 700, 4, { level: 0.5, fade: 13 });
      drop(t, 92, "C5", { level: 0.95, fade: 24, rise: 0.02 });
    },
    expand: (t) => glug(t, 0, 116, 620, 1500, 5, { level: 0.6, fade: 15 }),
    collapse: (t) => glug(t, 0, 116, 1400, 560, 5, { level: 0.6, fade: 15 }),
    dialog: (t) => {
      // Something large goes in.
      swash(
        t,
        0,
        130,
        [
          [0, 1500],
          [1, 420],
        ],
        { level: 0.4, peak: 0.15 },
      );
      drop(t, 14, "D4", { fade: 80, rise: 0.12, tap: 0.6 });
      drop(t, 124, "D5", { level: 0.42, fade: 50 });
    },
    lift: (t) => {
      swash(
        t,
        0,
        62,
        [
          [0, 1100],
          [1, 3000],
        ],
        { level: 0.22, peak: 0.3 },
      );
      drop(t, 8, "D6", { level: 0.8, fade: 20, rise: 0.34, tap: 0.1 });
    },
    drop: (t) => {
      swash(
        t,
        0,
        96,
        [
          [0, 2400],
          [1, 500],
        ],
        { level: 0.42, peak: 0.06 },
      );
      drop(t, 6, "E4", { fade: 50, rise: 0.18, tap: 0.7 });
      drop(t, 112, "A5", { level: 0.2, fade: 18 });
    },
    add: (t) => {
      drop(t, 0, "G4", { fade: 42, rise: 0.22, tap: 0.5 });
      drop(t, 104, "C6", { level: 0.7, fade: 32 });
      drop(t, 152, "E6", { level: 0.42, fade: 26, pan: 0.25 });
    },
    delete: (t) => {
      // Down the drain.
      glug(t, 0, 300, 900, 230, 11, { level: 0.6, fade: 30 });
      swash(
        t,
        0,
        330,
        [
          [0, 1900],
          [1, 320],
        ],
        { level: 0.24, peak: 0.3 },
      );
      drop(t, 332, "C4", { fade: 60, rise: 0.01, tap: 0.2 });
    },
    copy: (t) => {
      drop(t, 0, "D6", { level: 0.85, fade: 15, pan: -0.35, tap: 0.4 });
      drop(t, 76, "D6", { level: 0.95, fade: 20, pan: 0.35, tap: 0.4 });
    },
    undo: (t) => {
      ["A6", "E6", "C6"].forEach((name, i) =>
        drop(t, i * 48, name, {
          level: 0.65 + 0.12 * i,
          fade: 13 + 4 * i,
          rise: 0.02,
          pan: 0.35 - 0.35 * i,
        }),
      );
    },
    like: (t) => {
      drop(t, 0, "C5", { level: 0.8, fade: 26, rise: 0.5 });
      fizz(t, 46, 130, 90, 2400, 4200, { level: 0.34 });
      drop(t, 56, "G6", { level: 0.62, fade: 24 });
    },
    success: (t) => {
      drop(t, 0, "C6", { level: 0.8, fade: 36, pan: -0.2 });
      drop(t, 102, "E6", { level: 0.85, fade: 36 });
      drop(t, 204, "G6", { level: 1, fade: 62, pan: 0.2 });
    },
    error: (t) => {
      for (const [at, hz] of [
        [0, 196],
        [146, 165],
      ]) {
        t.bubble({ at, hz, level: 1, rise: 0, fade: 48, send: 0.3 });
        t.bubble({
          at: at + 3,
          hz: hz * 1.06,
          level: 0.75,
          rise: 0,
          fade: 44,
          send: 0.3,
        });
        t.bubble({ at: at + 2, hz: hz * 3.1, level: 0.62, rise: 0, fade: 34 });
        swash(
          t,
          at,
          60,
          [
            [0, 900],
            [1, 300],
          ],
          { level: 0.4, peak: 0.05 },
        );
      }
    },
    warning: (t) => {
      for (const at of [0, 178]) {
        drop(t, at, "A5", { fade: 40, rise: 0.02, tap: 0.6 });
        drop(t, at + 2, "D6", { level: 0.5, fade: 30, rise: 0.02 });
      }
    },
    info: (t) => drop(t, 0, "G5", { fade: 58, rise: 0.06, tap: 0.4 }),
    progress: (t) => drop(t, 0, "A5", { fade: 13, rise: 0.16, tap: 0.3 }),
    complete: (t) => {
      glug(t, 0, 110, 480, 900, 5, { level: 0.34, fade: 18 });
      drop(t, 128, "G5", { level: 0.85, fade: 42, pan: -0.12 });
      drop(t, 264, "C6", { level: 1, fade: 74, pan: 0.12 });
    },
    notify: (t) => {
      drop(t, 0, "E6", { level: 0.9, fade: 42, pan: -0.2 });
      drop(t, 134, "A6", { level: 0.9, fade: 60, pan: 0.2 });
    },
    send: (t) => {
      drop(t, 0, "G5", { level: 0.7, fade: 20, rise: 0.5, pan: -0.1 });
      swash(
        t,
        10,
        190,
        [
          [0, 900],
          [1, 4600],
        ],
        { level: 0.34, peak: 0.35, pan: -0.1, to: 0.7 },
      );
      glug(t, 40, 104, 1100, 2600, 5, {
        level: 0.24,
        pan: 0,
        end: 0.7,
        fade: 11,
      });
    },
    receive: (t) => {
      swash(
        t,
        0,
        80,
        [
          [0, 3200],
          [1, 1000],
        ],
        { level: 0.2, peak: 0.7, pan: -0.6, to: 0 },
      );
      drop(t, 74, "G6", { level: 0.6, fade: 18, pan: -0.2 });
      drop(t, 138, "C6", { level: 1, fade: 34 });
    },
    lock: (t) => {
      drop(t, 0, "E5", { level: 0.7, fade: 18, rise: 0.02 });
      swash(
        t,
        60,
        100,
        [
          [0, 1700],
          [1, 400],
        ],
        { level: 0.28, peak: 0.2 },
      );
      drop(t, 98, "G3", { level: 1.1, fade: 56, rise: 0.01, tap: 0.3 });
    },
    unlock: (t) => {
      drop(t, 0, "G4", { level: 0.85, fade: 28, rise: 0.26 });
      drop(t, 88, "D5", { level: 0.85, fade: 28, rise: 0.2 });
      drop(t, 176, "A5", { level: 1, fade: 50, rise: 0.14 });
    },
    celebrate: (t) => {
      ["C6", "E6", "G6", "C7"].forEach((name, i) =>
        drop(t, i * 80, name, {
          level: 0.8,
          fade: 44 + 8 * i,
          pan: -0.4 + 0.27 * i,
        }),
      );
      fizz(t, 290, 760, 70, 2200, 5200, { level: 0.4 });
      drop(t, 410, "G5", { level: 0.8, fade: 80 });
    },
  },
  hands: {
    notes: "E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      drop(t, at, name, { level: force, fade: 58 / damp ** 0.65, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      drop(t, at, shifted("D6", by), {
        level: 0.9 * force,
        fade: 9,
        tap: 0.9,
        late: 3,
        pan,
      }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      swash(t, at, 60, way(-1, 0.7), {
        level: 0.32 * force,
        peak: 0.06,
        pan,
      });
      return drop(t, at + 2, shifted("G4", by), {
        level: force,
        fade: 32,
        rise: 0.2,
        tap: 0.7,
        pan,
      });
    },
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      swash(t, at, len, way(up, 0.7), {
        level: 0.45 * level,
        peak: up > 0 ? 0.6 : up < 0 ? 0.3 : 0.5,
        pan,
        to,
      }),
  },
};
