import { way } from "../gestures.mjs";
import { blown, note, walls } from "../studio.mjs";

// What a launch film sounds like: air that moves with the picture, a rise that
// makes you wait, and a hit that lands on the cut. A hit is three things at
// once, or it's only loud: a crack, a body, and a low push under them.
/** The body of a hit: a big drum with its skin slack. */
const drum = {
  name: "drum",
  hz: 104,
  modes: [
    [1, 0.8],
    [1.59, 0.8],
    [2.14, 0.7],
    [2.65, 0.5],
    [3.6, 0.42],
    [5.2, 0.3],
    [7.7, 0.18],
  ],
  loss: 0.02,
  held: 15,
};
/** A clean, close tick: a fingernail on the rim. */
const rim = {
  name: "rim",
  hz: 1480,
  modes: [
    [1, 0.8],
    [1.71, 0.5],
    [2.9, 0.34],
    [4.4, 0.16],
  ],
  loss: 0.018,
  held: 210,
  size: 2,
  click: 0.45,
};
/** A sheet of thin metal in the next room, for what stays after a hit. */
const pane = {
  name: "pane",
  hz: 1174.66,
  modes: [
    [1, 0.5, 1.005],
    [2, 0.34, 2.008],
    [3.01, 0.16],
  ],
  crowd: { from: 1900, to: 6800, count: 26, level: 0.05 },
  loss: 0.0006,
  held: 3.2,
};

const semis = (by) => 2 ** (by / 12);
const tock = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, body = 0.7, damp = 1 } = options;
  t.strike(rim, {
    at,
    force: force * 0.9,
    contact: 0.09,
    hz: rim.hz * semis(by),
    damp,
    pan,
  });
  return t.strike(drum, {
    at,
    force: force * body,
    contact: 0.4,
    hz: 330 * semis(by / 2),
    damp: 5,
    pan: pan * 0.4,
  });
};
const swish = (t, at, len, hz, options = {}) => {
  const { level = 0.7, pan = 0, to = pan, peak = 0.5, thick = 3 } = options;
  return t.whoosh({
    at,
    len,
    speed: blown(hz, thick, peak),
    thick,
    q: options.q ?? 1.1,
    wake: 0.55,
    gusts: 0.1,
    level,
    pan,
    to,
    send: options.send ?? 0.4,
  });
};
/** Tension, let go of at the end. */
const rise = (t, at, len, name, { level = 0.4, up = 12, air = 1 } = {}) => {
  const hz = note(name);
  for (const [times, much, side] of [
    [1, 1, -0.35],
    [1.004, 0.8, 0.35],
    [2, 0.4, 0],
  ])
    t.sing({
      at,
      len,
      low: hz * times * semis(-up),
      high: hz * times,
      turn: [0.5, 0.96],
      level: level * much * 0.6,
      rich: 0.4,
      breath: 0.1,
      soft: 1.1,
      pan: side,
      send: 0.4,
    });
  return t.noise({
    at,
    len,
    hz: [
      [0, 500],
      [1, 4600],
    ],
    q: 0.8,
    level: level * 0.34 * air,
    peak: 0.94,
    curve: 1,
    send: 0.4,
  });
};
const hit = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, crack = 1, low = 1 } = options;
  t.strike(drum, {
    at,
    force: force * 1.1,
    contact: 0.7,
    hz: drum.hz * 1.5 * semis(by),
    bend: 5,
    bendFor: 26,
    pan,
    send: 0.6,
  });
  t.tone({
    at,
    hz: 58 * semis(by),
    level: force * 0.5 * low,
    attack: 2,
    fade: 150,
    bend: 16,
    bendFor: 30,
    partials: [1, 0.5, 0.26, 0.12],
    send: 0.25,
  });
  t.strike(rim, {
    at,
    force: force * 0.7 * crack,
    contact: 0.12,
    hz: 900 * semis(by),
    pan,
    send: 0.5,
  });
  return t.noise({
    at,
    len: 130,
    hz: [
      [0, 3000],
      [1, 700],
    ],
    q: 0.6,
    level: force * 0.3 * crack,
    peak: 0.01,
    curve: 4,
    pan,
    send: 0.6,
  });
};
const glow = (t, at, name, options = {}) => {
  const { force = 0.5, damp = 1, pan = 0 } = options;
  return t.strike(pane, {
    at,
    force,
    contact: 0.35,
    hz: note(name),
    damp,
    pan,
    send: 0.7,
  });
};
/** One long note, as from strings: it opens rather than starts. */
const pad = (t, at, name, options = {}) => {
  const { level = 0.3, attack = 40, hold = 60, fade = 260, pan = 0 } = options;
  return t.tone({
    at,
    hz: note(name),
    level,
    attack,
    hold,
    fade,
    partials: [1, 0.5, 0.3, 0.17, 0.09],
    wide: 11,
    pan,
    bend: options.bend ?? 0,
    bendFor: options.bendFor ?? 60,
    send: 0.6,
  });
};
const pop = (t, at, name, options = {}) => {
  const { level = 0.7, pan = 0, fade = 26, up = 9 } = options;
  return t.tone({
    at,
    hz: note(name),
    level,
    attack: 2,
    fade,
    partials: [1, 0.2, 0.05],
    bend: -up,
    bendFor: 14,
    pan,
    send: 0.4,
  });
};

export const reel = {
  id: "reel",
  name: "Reel",
  about: "Air, rises and hits that land on the cut. Wide, sleek and cinematic.",
  suits: "launch videos, product films, trailers and big reveals",
  kind: "scenes",
  room: {
    near: [],
    walls: walls({
      size: [11, 15, 6.5],
      from: [5, 4, 1.8],
      ears: [5.6, 6.2, 1.8],
      soft: 0.4,
    }),
    distance: 1.5,
    tail: 1.5,
    bright: 6800,
    level: 0.18,
    floor: 38,
  },
  sounds: {
    hover: (t) =>
      swish(
        t,
        0,
        90,
        [
          [0, 1700],
          [1, 3000],
        ],
        { peak: 0.4 },
      ),
    click: (t) => tock(t, 0, { body: 1 }),
    press: (t) => {
      swish(
        t,
        0,
        44,
        [
          [0, 1800],
          [1, 700],
        ],
        { level: 0.5, peak: 0.6 },
      );
      t.strike(drum, { at: 34, force: 1, contact: 0.9, hz: 232, damp: 3 });
    },
    release: (t) => {
      pop(t, 0, "E5", { level: 0.6 });
      swish(
        t,
        4,
        70,
        [
          [0, 1200],
          [1, 3000],
        ],
        { level: 0.4, peak: 0.3 },
      );
    },
    "double-click": (t) => {
      tock(t, 0, { force: 0.8, by: -2, body: 0.9 });
      tock(t, 96, { force: 1, by: 4 });
    },
    "long-press": (t) => {
      rise(t, 0, 320, "A4", { level: 0.4 });
      hit(t, 312, { force: 0.5, by: 7, low: 0.4 });
    },
    "toggle-on": (t) => {
      swish(
        t,
        0,
        80,
        [
          [0, 900],
          [1, 3200],
        ],
        { level: 0.6, pan: -0.3, to: 0.2, peak: 0.75 },
      );
      tock(t, 72, { by: 5, pan: 0.15 });
    },
    "toggle-off": (t) => {
      tock(t, 0, { force: 0.8, by: -3, pan: 0.15 });
      swish(
        t,
        6,
        130,
        [
          [0, 2100],
          [1, 500],
        ],
        { level: 0.7, pan: 0.2, to: -0.3, peak: 0.2 },
      );
    },
    check: (t) => {
      tock(t, 0, { force: 0.7, by: 2, body: 0.4 });
      glow(t, 40, "A6", { force: 0.4, damp: 5 });
    },
    uncheck: (t) => {
      swish(
        t,
        0,
        70,
        [
          [0, 2700],
          [1, 1000],
        ],
        { level: 0.5, peak: 0.8 },
      );
      tock(t, 66, { force: 0.8, by: -7, body: 0.8 });
    },
    select: (t) => {
      pop(t, 0, "A5", { level: 0.5, fade: 20 });
      tock(t, 0, { force: 0.6, by: 3, body: 0.3 });
    },
    slide: (t) => tock(t, 0, { by: 5, body: 0.15, damp: 1.6 }),
    "step-up": (t) => {
      tock(t, 0, { force: 0.5, by: 0, body: 0.2 });
      pop(t, 26, "D6", { level: 0.5, fade: 14, up: 5 });
    },
    "step-down": (t) => {
      tock(t, 0, { force: 0.5, by: 0, body: 0.2 });
      pop(t, 26, "F#5", { level: 0.6, fade: 18, up: -5 });
    },
    key: (t) => {
      // A title, one letter at a time.
      tock(t, 0, { by: -3 + 0.8 * t.either(), body: 0.5, damp: 1.4 });
      t.noise({ len: 16, hz: 2600, q: 0.7, level: 0.14, peak: 0.05 });
    },
    backspace: (t) => {
      swish(
        t,
        0,
        36,
        [
          [0, 1100],
          [1, 2000],
        ],
        { level: 0.4, peak: 0.9 },
      );
      tock(t, 32, { force: 0.9, by: -11, body: 0.6, damp: 1.4 });
    },
    enter: (t) => hit(t, 0, { force: 0.8, by: 8, low: 0.4, crack: 0.7 }),
    tab: (t) =>
      swish(
        t,
        0,
        150,
        [
          [0, 1100],
          [1, 1900],
        ],
        { pan: -0.4, to: 0.4 },
      ),
    next: (t) => {
      // A whip pan.
      swish(
        t,
        0,
        210,
        [
          [0, 700],
          [0.6, 3100],
          [1, 1700],
        ],
        { level: 0.9, pan: -0.9, to: 0.8, peak: 0.6 },
      );
      tock(t, 150, { force: 0.45, by: 4, pan: 0.4, body: 0.6 });
    },
    back: (t) => {
      swish(
        t,
        0,
        230,
        [
          [0, 1700],
          [0.4, 2100],
          [1, 420],
        ],
        { level: 0.9, pan: 0.9, to: -0.8, peak: 0.35, thick: 5 },
      );
      t.strike(drum, {
        at: 150,
        force: 0.6,
        contact: 0.6,
        hz: 210,
        damp: 3,
        pan: -0.4,
      });
    },
    refresh: (t) => {
      // Twice round the room.
      swish(
        t,
        0,
        330,
        [
          [0, 500],
          [1, 1900],
        ],
        { level: 0.7, pan: -0.8, to: 0.8, peak: 0.6 },
      );
      swish(
        t,
        230,
        330,
        [
          [0, 800],
          [1, 3000],
        ],
        { level: 0.7, pan: 0.8, to: -0.6, peak: 0.6 },
      );
      glow(t, 500, "D6", { force: 0.6, damp: 1.6 });
      tock(t, 498, { force: 0.5, by: 3, body: 0.5 });
    },
    open: (t) => {
      swish(
        t,
        0,
        170,
        [
          [0, 600],
          [1, 2600],
        ],
        { level: 0.6, peak: 0.7 },
      );
      pad(t, 0, "D5", { level: 0.3, attack: 90, hold: 0, fade: 60, bend: -5 });
      pad(t, 40, "A5", { level: 0.24, attack: 70, hold: 0, fade: 80 });
    },
    close: (t) => {
      pad(t, 0, "A4", { level: 0.3, attack: 8, hold: 0, fade: 44, bend: 7 });
      swish(
        t,
        0,
        110,
        [
          [0, 2300],
          [1, 600],
        ],
        { level: 0.6, peak: 0.3 },
      );
      t.strike(drum, { at: 96, force: 0.9, contact: 0.6, hz: 196, damp: 2.6 });
    },
    expand: (t) => {
      ["D5", "A5", "D6"].forEach((name, i) => {
        pop(t, i * 58, name, {
          level: 0.4 + 0.08 * i,
          fade: 24,
          pan: -0.35 + 0.35 * i,
        });
        swish(
          t,
          i * 58,
          76,
          [
            [0, 1100 + 500 * i],
            [1, 1800 + 700 * i],
          ],
          { level: 0.4, pan: -0.35 + 0.35 * i },
        );
      });
    },
    collapse: (t) => {
      ["D6", "A5", "D5"].forEach((name, i) =>
        pop(t, i * 54, name, {
          level: 0.42,
          fade: 20,
          up: -6,
          pan: 0.35 - 0.35 * i,
        }),
      );
      t.strike(drum, { at: 160, force: 0.8, contact: 0.7, hz: 220, damp: 3 });
    },
    dialog: (t) => {
      // The lights go down.
      hit(t, 0, { force: 0.8, by: 5, crack: 0.5, low: 0.7 });
      pad(t, 10, "D4", { level: 0.34, attack: 30, fade: 380, pan: -0.2 });
      pad(t, 10, "A4", { level: 0.3, attack: 60, fade: 360, pan: 0.2 });
    },
    lift: (t) => {
      swish(
        t,
        0,
        130,
        [
          [0, 700],
          [1, 1800],
        ],
        { level: 0.6, peak: 0.8, thick: 6 },
      );
      pop(t, 6, "F#5", { level: 0.35, fade: 40, up: 12 });
    },
    drop: (t) => {
      swish(
        t,
        0,
        62,
        [
          [0, 1700],
          [1, 700],
        ],
        { level: 0.4, peak: 0.8 },
      );
      hit(t, 58, { force: 0.8, by: 3, crack: 0.5, low: 0.6 });
    },
    add: (t) => {
      swish(
        t,
        0,
        130,
        [
          [0, 800],
          [1, 2800],
        ],
        { level: 0.5, peak: 0.85, pan: -0.5, to: 0 },
      );
      tock(t, 122, { by: 2, body: 1 });
      glow(t, 124, "F#6", { force: 0.7, damp: 2.4 });
    },
    delete: (t) => {
      // Everything falls away.
      for (const [name, pan] of [
        ["D5", -0.3],
        ["G#5", 0.3],
      ])
        t.sing({
          len: 420,
          low: note(name) * 0.2,
          high: note(name),
          turn: [0.02, 0.5],
          level: 0.24,
          rich: 0.5,
          breath: 0.14,
          soft: 0.5,
          pan,
          send: 0.5,
        });
      swish(
        t,
        0,
        420,
        [
          [0, 2500],
          [1, 350],
        ],
        { level: 0.5, peak: 0.12 },
      );
      hit(t, 420, { force: 0.9, by: 2, low: 0.8, crack: 0.6 });
    },
    copy: (t) => {
      for (const [at, pan] of [
        [0, -0.7],
        [92, 0.7],
      ]) {
        swish(
          t,
          at,
          70,
          [
            [0, 1400],
            [1, 2500],
          ],
          { level: 0.5, pan },
        );
        tock(t, at + 24, { force: 0.8, by: 1, pan: pan * 0.7, body: 0.5 });
      }
    },
    undo: (t) => {
      // The hit, played backwards.
      t.noise({
        len: 190,
        hz: [
          [0, 700],
          [1, 2900],
        ],
        q: 0.7,
        level: 0.4,
        peak: 0.95,
        pan: 0.5,
        to: -0.4,
        send: 0.3,
      });
      t.tone({
        hz: note("A4"),
        level: 0.4,
        attack: 180,
        fade: 9,
        bend: -8,
        bendFor: 90,
        partials: [1, 0.4, 0.2],
        send: 0.3,
      });
      tock(t, 190, { force: 0.6, by: -5, pan: -0.3, body: 0.5 });
    },
    like: (t) => {
      pop(t, 0, "A5", { level: 0.5, fade: 22 });
      pop(t, 70, "E6", { level: 0.6, fade: 34 });
      glow(t, 72, "E7", { force: 0.3, damp: 4 });
    },
    success: (t) => {
      rise(t, 0, 210, "D5", { level: 0.3, up: 7, air: 0.8 });
      tock(t, 204, { force: 1, by: 0, body: 1.2 });
      ["D5", "A5", "D6", "F#6"].forEach((name, i) =>
        pad(t, 204, name, {
          level: 0.26 - 0.03 * i,
          attack: 6,
          hold: 40,
          fade: 300,
          pan: -0.45 + 0.3 * i,
        }),
      );
      glow(t, 206, "D6", { force: 0.4, damp: 1.4 });
    },
    error: (t) => {
      // Two dark stabs.
      for (const [at, by] of [
        [0, 0],
        [170, -2],
      ]) {
        for (const [name, pan] of [
          ["D4", -0.3],
          ["G#4", 0.3],
        ])
          t.tone({
            at,
            hz: note(name) * semis(by),
            level: 0.42,
            attack: 4,
            hold: 50,
            fade: 44,
            partials: [1, 0.8, 0.6, 0.44, 0.3, 0.2],
            wide: 16,
            pan,
            send: 0.5,
          });
        t.strike(drum, { at, force: 1, contact: 0.5, hz: 180, damp: 2 });
      }
    },
    warning: (t) => {
      for (const at of [0, 230]) {
        pad(t, at, "A4", { level: 0.4, attack: 30, hold: 60, fade: 50 });
        pad(t, at, "A#4", { level: 0.3, attack: 30, hold: 60, fade: 50 });
        tock(t, at, { force: 0.6, by: -4, body: 0.8 });
      }
    },
    info: (t) => {
      glow(t, 0, "A5", { force: 0.9, damp: 1.8 });
      swish(
        t,
        0,
        120,
        [
          [0, 1500],
          [1, 2500],
        ],
        { level: 0.2 },
      );
    },
    progress: (t) => {
      pop(t, 0, "D5", { level: 0.6, fade: 20, up: 4 });
      t.noise({ len: 30, hz: 1700, q: 0.8, level: 0.12, peak: 0.3 });
    },
    complete: (t) => {
      // It rises, it waits, and it lands.
      rise(t, 0, 430, "A4", { level: 0.36 });
      hit(t, 470, { force: 1, by: 2, low: 0.9 });
      ["D5", "A5", "E6"].forEach((name, i) =>
        pad(t, 474, name, {
          level: 0.24,
          attack: 12,
          hold: 90,
          fade: 340,
          pan: -0.4 + 0.4 * i,
        }),
      );
      glow(t, 474, "D6", { force: 0.7, damp: 0.8 });
    },
    notify: (t) => {
      glow(t, 0, "D6", { force: 0.7, damp: 1.8, pan: -0.25 });
      tock(t, 0, { force: 0.4, by: 0, body: 0.8 });
      glow(t, 170, "F#6", { force: 0.9, damp: 1.2, pan: 0.25 });
    },
    send: (t) => {
      tock(t, 0, { force: 0.5, by: 0, pan: -0.3 });
      swish(
        t,
        4,
        340,
        [
          [0, 900],
          [0.5, 3200],
          [1, 2300],
        ],
        { level: 0.9, pan: -0.4, to: 0.95, peak: 0.42, send: 0.6 },
      );
    },
    receive: (t) => {
      swish(
        t,
        0,
        170,
        [
          [0, 900],
          [1, 2300],
        ],
        { level: 0.7, pan: -0.95, to: -0.05, peak: 0.9 },
      );
      pop(t, 164, "D5", { level: 0.8, fade: 46, up: 5 });
    },
    lock: (t) => {
      // Two halves of the picture close.
      swish(
        t,
        0,
        200,
        [
          [0, 600],
          [1, 1700],
        ],
        { level: 0.6, pan: -0.9, to: -0.1, peak: 0.88 },
      );
      swish(
        t,
        0,
        200,
        [
          [0, 700],
          [1, 1900],
        ],
        { level: 0.6, pan: 0.9, to: 0.1, peak: 0.88 },
      );
      hit(t, 196, { force: 1.1, by: 0, crack: 1.2 });
      tock(t, 290, { force: 0.5, by: -4, body: 0.9 });
    },
    unlock: (t) => {
      // And open on the light.
      tock(t, 0, { force: 0.7, by: 1, body: 0.9 });
      rise(t, 30, 300, "D5", { level: 0.26, up: 5, air: 1.2 });
      ["D5", "F#5", "A5", "E6"].forEach((name, i) =>
        pad(t, 130 + i * 44, name, {
          level: 0.24,
          attack: 150,
          hold: 60,
          fade: 300,
          pan: [-0.6, 0.6, -0.3, 0.3][i],
        }),
      );
      glow(t, 330, "A6", { force: 0.4, damp: 1 });
    },
    celebrate: (t) => {
      rise(t, 0, 400, "D5", { level: 0.36 });
      hit(t, 420, { force: 1.1, by: 2 });
      ["D5", "A5", "D6", "F#6"].forEach((name, i) =>
        pad(t, 424, name, {
          level: 0.24,
          attack: 8,
          hold: 200,
          fade: 360,
          pan: -0.6 + 0.4 * i,
        }),
      );
      ["D6", "F#6", "A6", "D7", "A6", "D7"].forEach((name, i) =>
        glow(t, 520 + i * 104, name, {
          force: 0.5 - 0.03 * i,
          damp: 1.6,
          pan: i % 2 ? 0.55 : -0.55,
        }),
      );
      hit(t, 940, { force: 0.45, by: 7, low: 0.4, crack: 0.6 });
    },
  },
  hands: {
    notes: "A4 B4 D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) => {
      pop(t, at, name, {
        level: 0.55 * force,
        fade: 110 / damp ** 0.8,
        up: 5,
        pan,
      });
      return glow(t, at, name, { force: 0.3 * force, damp: 1.5 * damp, pan });
    },
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      tock(t, at, { force: 0.9 * force, by: by + 1, pan, body: 0.5 }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      hit(t, at, { force: 0.8 * force, by: by + 3, pan, crack: 0.6, low: 0.6 }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      swish(t, at, len, way(up, 0.8), {
        level: 0.8 * level,
        peak: up > 0 ? 0.7 : up < 0 ? 0.3 : 0.5,
        pan,
        to,
      }),
  },
};
