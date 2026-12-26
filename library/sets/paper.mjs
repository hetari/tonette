import { way } from "../gestures.mjs";
import { blown, DESK, note, rubbed } from "../studio.mjs";

// Cards, pages and a fingertip on a wooden desk. Almost no notes: what rises
// and falls here is the brush of paper, which is fibres going by, faster and
// slower. When it's folded or crumpled it gives in small jumps, most of them
// faint and a few loud, around a thousand or two a second high.
const desk = {
  name: "desk",
  hz: 215,
  modes: [
    [1, 1],
    [1.63, 0.5],
    [2.41, 0.32],
    [3.7, 0.16],
  ],
  loss: 0.05,
  held: 62,
};
const card = {
  name: "card",
  hz: 640,
  modes: [
    [1, 0.8],
    [1.71, 0.6],
    [2.6, 0.45],
    [3.9, 0.25],
  ],
  crowd: { from: 1800, to: 6500, count: 12, level: 0.13 },
  loss: 0.09,
  held: 210,
};
/** A cardboard tube, tapped at its open end, for the few that need a note. */
const tube = {
  name: "tube",
  hz: 523,
  modes: [
    [1, 1],
    [2.02, 0.55],
    [3.05, 0.26],
    [4.6, 0.05],
  ],
  loss: 0.014,
  held: 9,
};

const up = (hz, semitones) => hz * 2 ** (semitones / 12);

/** A fingertip lands on a stack of it. */
const pat = (t, at, { force = 1, by = 0, pan = 0, deep = 0.9 } = {}) =>
  t
    .strike(card, { at, force, contact: 0.7, hz: up(card.hz, by), pan })
    .strike(desk, {
      at,
      force: force * deep * 0.55,
      contact: 1.6,
      hz: up(desk.hz, by * 0.7),
      pan,
    })
    .noise({
      at,
      len: 26,
      hz: up(1900, by * 0.4),
      q: 0.6,
      level: 0.32 * force,
      peak: 0.04,
      curve: 3,
      pan,
    })
    .crackle({
      at,
      len: 34,
      rate: 460,
      hz: up(1800, by * 0.4),
      level: 0.4 * force,
      ring: 0.45,
      pan,
    });
/** The corner of a card springs off a thumb. */
const flick = (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(card, {
      at,
      force: force * 0.8,
      contact: 0.22,
      hz: up(card.hz * 1.5, by),
      pan,
    })
    .noise({
      at,
      len: 38,
      hz: [
        [0, up(5200, by)],
        [1, up(2400, by)],
      ],
      q: 0.8,
      level: 0.4 * force,
      peak: 0.03,
      curve: 3.5,
      pan,
    })
    .crackle({
      at: at + 1,
      len: 26,
      rate: 520,
      hz: up(2600, by),
      level: 0.45 * force,
      ring: 0.4,
      pan,
    });
/** Paper goes over paper. */
const brush = (
  t,
  at,
  len,
  hz,
  { level = 0.4, peak = 0.45, pan = 0, to = pan, curve = 1.6 } = {},
) =>
  t
    .scrape({
      at,
      len,
      speed: rubbed(hz, 0.26, peak),
      grain: 0.26,
      air: 1,
      level: level * 0.42,
      pan,
      to,
    })
    .noise({
      at,
      len,
      hz,
      q: 0.75,
      level: level * 0.55,
      peak,
      grit: 0.85,
      pan,
      to,
      curve,
    })
    .crackle({
      at,
      len,
      rate: 420,
      hz:
        typeof hz === "number" ? hz : hz.map(([share, x]) => [share, x * 0.8]),
      level: level * 0.8,
      ring: 0.4,
      swell: 1.2,
      pan,
      to,
    });
const hum = (t, at, name, { force = 0.8, damp = 1, pan = 0 } = {}) =>
  t
    .strike(tube, {
      at,
      force,
      contact: 1.1,
      hz: note(name),
      damp,
      pan,
      send: 0.4,
    })
    .noise({
      at,
      len: 22,
      hz: 1500,
      q: 0.6,
      level: 0.16 * force,
      peak: 0.05,
      curve: 3,
      pan,
    });

export const paper = {
  id: "paper",
  name: "Paper",
  about: "Cards, pages and a fingertip. Warm and quiet.",
  suits: "reading, writing, notes and calm apps",
  kind: "things",
  room: {
    near: [[0.9, 0.24, 0.2]],
    walls: DESK,
    distance: 2.6,
    tail: 0.28,
    bright: 3800,
    level: 0.2,
  },
  sounds: {
    hover: (t) =>
      brush(t, 0, 56, [
        [0, 2400],
        [1, 4000],
      ]),
    click: (t) => pat(t, 0, { force: 1, by: 2 }),
    press: (t) => pat(t, 0, { force: 1, by: -4, deep: 1.4 }),
    release: (t) => {
      flick(t, 0, { force: 0.5, by: 2 });
      pat(t, 2, { force: 0.35, by: 6, deep: 0.3 });
    },
    "double-click": (t) => {
      pat(t, 0, { force: 0.85, by: 1 });
      pat(t, 98, { force: 1, by: 3 });
    },
    "long-press": (t) => {
      pat(t, 0, { force: 0.6, by: 0 });
      brush(
        t,
        30,
        210,
        [
          [0, 700],
          [1, 2000],
        ],
        { level: 0.2, peak: 0.85 },
      );
      pat(t, 238, { force: 1, by: -3, deep: 1.3 });
    },
    "toggle-on": (t) => {
      brush(
        t,
        0,
        58,
        [
          [0, 1500],
          [1, 3800],
        ],
        { level: 0.42, peak: 0.6, pan: -0.25, to: 0.25 },
      );
      pat(t, 52, { force: 1, by: 8, deep: 0.5, pan: 0.15 });
    },
    "toggle-off": (t) => {
      brush(
        t,
        0,
        58,
        [
          [0, 3400],
          [1, 1300],
        ],
        { level: 0.42, peak: 0.4, pan: 0.25, to: -0.25 },
      );
      pat(t, 52, { force: 1, by: -5, deep: 1.2, pan: -0.15 });
    },
    check: (t) => {
      // A pencil: short down, long up.
      brush(
        t,
        0,
        44,
        [
          [0, 2800],
          [1, 1900],
        ],
        { level: 0.5, peak: 0.3, pan: -0.15 },
      );
      brush(
        t,
        62,
        92,
        [
          [0, 2200],
          [1, 5200],
        ],
        { level: 0.7, peak: 0.35, pan: -0.1, to: 0.3 },
      );
      pat(t, 60, { force: 0.45, by: 4 });
    },
    uncheck: (t) => {
      // And the eraser, back and forth.
      brush(
        t,
        0,
        62,
        [
          [0, 1100],
          [1, 1700],
        ],
        { level: 0.6, pan: -0.2, to: 0.2 },
      );
      brush(
        t,
        66,
        66,
        [
          [0, 1600],
          [1, 900],
        ],
        { level: 0.55, pan: 0.2, to: -0.2 },
      );
    },
    select: (t) => {
      flick(t, 0, { force: 0.5, by: 2 });
      hum(t, 2, "E5", { force: 0.7, damp: 5 });
    },
    slide: (t) => flick(t, 0, { force: 0.8, by: -1 }),
    "step-up": (t) => {
      flick(t, 0, { force: 0.4, by: 0 });
      flick(t, 30, { force: 0.9, by: 5 });
    },
    "step-down": (t) => {
      flick(t, 0, { force: 0.45, by: -1 });
      pat(t, 30, { force: 0.9, by: -2, deep: 0.5 });
    },
    key: (t) => pat(t, 0, { force: 1, by: 7, deep: 0.45 }),
    backspace: (t) => {
      brush(
        t,
        0,
        48,
        [
          [0, 3000],
          [1, 1100],
        ],
        { level: 0.75, peak: 0.25 },
      );
      pat(t, 2, { force: 0.5, by: 1, deep: 0.5 });
    },
    enter: (t) => {
      pat(t, 0, { force: 1.1, by: -5, deep: 1.6 });
      brush(
        t,
        26,
        96,
        [
          [0, 1700],
          [1, 3000],
        ],
        { level: 0.26, pan: 0.2, to: -0.4 },
      );
    },
    tab: (t) => {
      flick(t, 0, { force: 0.9, by: -1 });
      brush(
        t,
        6,
        64,
        [
          [0, 2800],
          [1, 1700],
        ],
        { level: 0.36, peak: 0.2 },
      );
      pat(t, 40, { force: 0.5, by: 0, deep: 0.8 });
    },
    next: (t) => {
      // The page goes over, right to left, and lies down.
      brush(
        t,
        0,
        190,
        [
          [0, 1100],
          [0.55, 4200],
          [1, 1800],
        ],
        { level: 0.75, peak: 0.55, pan: 0.6, to: -0.5 },
      );
      pat(t, 182, { force: 0.4, by: 1, deep: 0.6, pan: -0.35 });
    },
    back: (t) => {
      brush(
        t,
        0,
        190,
        [
          [0, 1700],
          [0.4, 3300],
          [1, 900],
        ],
        { level: 0.75, peak: 0.4, pan: -0.6, to: 0.5 },
      );
      pat(t, 182, { force: 0.45, by: -4, deep: 0.8, pan: 0.35 });
    },
    refresh: (t) => {
      // A deck, riffled and squared.
      for (let i = 0; i < 22; i++) {
        const share = i / 21;
        flick(t, 360 * share ** 1.25, {
          force: 0.22 + 0.4 * Math.sin(Math.PI * share),
          by: -5 + 9 * share,
          pan: 0.4 - 0.8 * share,
        });
      }
      pat(t, 412, { force: 0.9, by: -1, deep: 1.2 });
    },
    open: (t) => {
      flick(t, 0, { force: 0.5, by: -2 });
      brush(
        t,
        6,
        132,
        [
          [0, 1000],
          [1, 4600],
        ],
        { level: 0.62, peak: 0.6 },
      );
    },
    close: (t) => {
      brush(
        t,
        0,
        96,
        [
          [0, 3800],
          [1, 1000],
        ],
        { level: 0.5, peak: 0.3 },
      );
      pat(t, 90, { force: 0.9, by: -3, deep: 1.1 });
    },
    expand: (t) => {
      [0, 48, 90].forEach((at, i) => {
        flick(t, at, { force: 0.5 + 0.12 * i, by: -4 + 4 * i });
        brush(
          t,
          at,
          46,
          [
            [0, 1400 + 700 * i],
            [1, 2400 + 900 * i],
          ],
          { level: 0.3 },
        );
      });
    },
    collapse: (t) => {
      [0, 40, 88].forEach((at, i) => {
        flick(t, at, { force: 0.4 + 0.05 * i, by: 4 - 4 * i });
        brush(
          t,
          at,
          46,
          [
            [0, 3400 - 900 * i],
            [1, 2200 - 700 * i],
          ],
          { level: 0.3 },
        );
      });
      pat(t, 118, { force: 0.6, by: -3 });
    },
    dialog: (t) => {
      brush(
        t,
        0,
        170,
        [
          [0, 700],
          [1, 2300],
        ],
        { level: 0.5, peak: 0.75 },
      );
      pat(t, 164, { force: 1.2, by: -7, deep: 1.9 });
      hum(t, 166, "G4", { force: 0.8, damp: 1.6 });
    },
    lift: (t) => {
      flick(t, 0, { force: 0.45, by: 3 });
      brush(
        t,
        2,
        96,
        [
          [0, 1700],
          [1, 5600],
        ],
        { level: 0.45, peak: 0.25 },
      );
    },
    drop: (t) => {
      t.whoosh({
        len: 60,
        speed: blown(
          [
            [0, 900],
            [1, 700],
          ],
          3,
          0.85,
        ),
        thick: 3,
        q: 0.7,
        level: 0.5,
      });
      pat(t, 52, { force: 1.3, by: -6, deep: 1.9 });
      t.noise({
        at: 56,
        len: 90,
        hz: [
          [0, 1500],
          [1, 500],
        ],
        q: 0.5,
        level: 0.24,
        peak: 0.05,
      });
    },
    add: (t) => {
      brush(
        t,
        0,
        128,
        [
          [0, 2600],
          [1, 1500],
        ],
        { level: 0.5, peak: 0.6, pan: 0.4, to: 0 },
      );
      pat(t, 122, { force: 1, by: -1, deep: 1.3 });
      hum(t, 124, "E4", { force: 0.7, damp: 1.8 });
      hum(t, 204, "A4", { force: 0.7, damp: 1.6 });
    },
    delete: (t) => {
      // Crumpled, thrown, and it lands in the bin.
      for (const [ring, hz, level] of [
        [1, 1500, 1.5],
        [0.4, 3200, 0.8],
      ])
        t.crackle({
          len: 260,
          rate: [
            [0, 260],
            [0.4, 900],
            [1, 220],
          ],
          hz,
          level,
          ring,
          range: 800,
          swell: 0.7,
        });
      t.whoosh({
        at: 262,
        len: 84,
        speed: blown(
          [
            [0, 900],
            [1, 700],
          ],
          3,
        ),
        thick: 3,
        q: 0.7,
        level: 0.16,
      });
      pat(t, 352, { force: 0.9, by: -5, deep: 1.4 });
      pat(t, 420, { force: 0.3, by: -2, deep: 0.6 });
    },
    copy: (t) => {
      flick(t, 0, { force: 0.8, by: -1, pan: -0.25 });
      brush(
        t,
        20,
        60,
        [
          [0, 2000],
          [1, 3200],
        ],
        { level: 0.24 },
      );
      flick(t, 86, { force: 0.9, by: 3, pan: 0.25 });
    },
    undo: (t) => {
      brush(
        t,
        0,
        118,
        [
          [0, 3800],
          [1, 1200],
        ],
        { level: 0.6, peak: 0.25, pan: 0.4, to: -0.4 },
      );
      flick(t, 108, { force: 0.5, by: -5, pan: -0.3 });
    },
    like: (t) => {
      pat(t, 0, { force: 0.7, by: 1 });
      hum(t, 36, "E5", { force: 0.8, damp: 2 });
      flick(t, 38, { force: 0.4, by: 6 });
    },
    success: (t) => {
      hum(t, 0, "C4", { force: 0.8, damp: 1.2, pan: -0.15 });
      hum(t, 104, "E4", { force: 0.85, damp: 1.1 });
      hum(t, 208, "G4", { force: 1, damp: 0.8, pan: 0.15 });
      brush(
        t,
        150,
        120,
        [
          [0, 2000],
          [1, 5000],
        ],
        { level: 0.16 },
      );
    },
    error: (t) => {
      // Torn, short.
      t.crackle({
        len: 120,
        rate: 1500,
        hz: [
          [0, 1800],
          [1, 900],
        ],
        level: 1.3,
        alpha: 1.3,
        range: 60,
        ring: 0.6,
      });
      hum(t, 0, "D#3", { force: 1.2, damp: 2.2 });
      hum(t, 132, "D3", { force: 1.3, damp: 2 });
      t.crackle({
        at: 132,
        len: 110,
        rate: 1300,
        hz: [
          [0, 1500],
          [1, 700],
        ],
        level: 1.2,
        alpha: 1.3,
        range: 60,
        ring: 0.6,
      });
    },
    warning: (t) => {
      for (const at of [0, 176]) {
        hum(t, at, "A4", { force: 0.9, damp: 1.8 });
        pat(t, at, { force: 0.7, by: 0 });
      }
    },
    info: (t) => {
      flick(t, 0, { force: 0.4 });
      hum(t, 0, "G4", { force: 1, damp: 1 });
    },
    progress: (t) => {
      hum(t, 0, "C5", { force: 0.7, damp: 4 });
      flick(t, 0, { force: 0.3, by: 1 });
    },
    complete: (t) => {
      brush(
        t,
        0,
        120,
        [
          [0, 1300],
          [1, 3400],
        ],
        { level: 0.4, peak: 0.8 },
      );
      pat(t, 118, { force: 0.8, by: 0, deep: 1.2 });
      hum(t, 120, "A3", { force: 0.8, damp: 1.2 });
      hum(t, 262, "E4", { force: 1.1, damp: 0.75 });
    },
    notify: (t) => {
      hum(t, 0, "E4", { force: 0.9, damp: 1.1, pan: -0.15 });
      hum(t, 138, "A4", { force: 1, damp: 0.85, pan: 0.15 });
      flick(t, 0, { force: 0.35, by: 2 });
    },
    send: (t) => {
      // A paper plane.
      flick(t, 0, { force: 0.6, by: 0 });
      brush(
        t,
        8,
        236,
        [
          [0, 1100],
          [0.6, 4800],
          [1, 6200],
        ],
        { level: 0.75, peak: 0.35, pan: -0.1, to: 0.7 },
      );
    },
    receive: (t) => {
      // An envelope through the door.
      brush(
        t,
        0,
        128,
        [
          [0, 4200],
          [1, 1500],
        ],
        { level: 0.5, peak: 0.7, pan: -0.6, to: 0 },
      );
      pat(t, 124, { force: 1, by: 0, deep: 1.1 });
    },
    lock: (t) => {
      brush(
        t,
        0,
        104,
        [
          [0, 2400],
          [1, 800],
        ],
        { level: 0.45, peak: 0.6 },
      );
      pat(t, 100, { force: 1.2, by: -6, deep: 1.8 });
      pat(t, 182, { force: 0.6, by: -8, deep: 1.4 });
    },
    unlock: (t) => {
      // The seal lifts, and the flap opens.
      t.crackle({
        len: 90,
        rate: [
          [0, 500],
          [1, 1300],
        ],
        hz: [
          [0, 1700],
          [1, 3400],
        ],
        level: 1,
        range: 80,
        ring: 0.5,
      });
      brush(
        t,
        80,
        130,
        [
          [0, 1300],
          [1, 4600],
        ],
        { level: 0.5 },
      );
      hum(t, 128, "C5", { force: 0.8, damp: 1.4 });
    },
    celebrate: (t) => {
      ["C4", "E4", "G4", "C5"].forEach((name, i) =>
        hum(t, i * 88, name, {
          force: 0.8 + 0.08 * i,
          damp: 1.1 - 0.12 * i,
          pan: -0.35 + 0.23 * i,
        }),
      );
      // And confetti.
      t.crackle({
        at: 264,
        len: 720,
        rate: [
          [0, 420],
          [1, 40],
        ],
        hz: [
          [0, 4600],
          [1, 2600],
        ],
        level: 0.9,
        range: 60,
        ring: 0.4,
        pan: -0.5,
        to: 0.5,
        wide: 0.6,
      });
      t.noise({
        at: 260,
        len: 90,
        hz: [
          [0, 1200],
          [1, 3800],
        ],
        q: 0.7,
        level: 0.5,
        peak: 0.1,
      });
    },
  },
  hands: {
    notes: "C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      hum(t, at, name, { force: 0.9 * force, damp: 0.8 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      pat(t, at, { force: 0.9 * force, by: by + 6, pan, deep: 0.4 }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      pat(t, at, { force: 1.2 * force, by: by - 2, pan, deep: 1.5 }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      brush(t, at, len, way(up, 1.1), {
        level: 0.65 * level,
        peak: up > 0 ? 0.6 : up < 0 ? 0.3 : 0.45,
        pan,
        to,
      }),
  },
  own: {
    // A corner tucked in: it slides up, then clicks behind the edge.
    snap: (t) => {
      brush(t, 0, 44, way(1, 1.4), { level: 0.4, pan: -0.2, to: 0 });
      flick(t, 46, { force: 1, by: 5 });
      flick(t, 74, { force: 0.55, by: 9, pan: 0.1 });
    },
  },
};
