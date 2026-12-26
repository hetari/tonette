import { way } from "../gestures.mjs";
import { blown, note, walls } from "../studio.mjs";

// Made of light rather than of things: soft tones over the ring of thin glass,
// a low push under what matters, and air that really goes by.
const lamp = {
  name: "lamp",
  hz: 1046,
  modes: [
    [1, 0.5, 1.003],
    [2.32, 0.34],
    [4.25, 0.2],
    [6.63, 0.1],
  ],
  loss: 0.0016,
  held: 11,
};
/** A soft skin, pushed rather than hit. */
const skin = {
  name: "skin",
  hz: 100,
  modes: [
    [1, 1],
    [1.59, 0.42],
    [2.14, 0.3],
    [3.16, 0.16],
  ],
  loss: 0.03,
  held: 8,
};
const tip = { name: "tip", hz: 1000, modes: [], loss: 1, held: 900, size: 1 };

const glow = (t, at, name, options = {}) => {
  const {
    level = 1,
    fade = 90,
    attack = 3,
    pan = 0,
    glint = 0.5,
    bend = 0,
    wide = 7,
    to = pan,
  } = options;
  const hz = typeof name === "number" ? name : note(name);
  // What swells in isn't touched, so nothing rings.
  if (attack < 8)
    t.strike(lamp, {
      at,
      force: level * (0.14 + 0.3 * glint),
      contact: 0.16,
      hz,
      damp: 1000 / (fade * 0.9) / (Math.PI * hz * lamp.loss + lamp.held),
      pan,
      send: 0.5,
    });
  return t.tone({
    at,
    hz,
    level: level * 0.55,
    attack,
    fade,
    bend,
    bendFor: 22,
    wide,
    partials: [1, 0.16, 0.05],
    bell: { times: 3.51, amount: glint * 0.45, fade: fade * 0.2 },
    pan,
    to,
    send: 0.5,
  });
};
/** A low push that's felt more than heard, with enough above it for a phone. */
const push = (t, at, { level = 1, hz = 92, fade = 34, bend = 14 } = {}) =>
  t.strike(skin, {
    at,
    force: level,
    contact: 1.6,
    hz,
    damp: 1000 / fade / (Math.PI * hz * skin.loss + skin.held),
    bend,
    bendFor: 9,
    send: 0.12,
  });
/** The moment of contact: the smaller it is, the higher. */
const spark = (t, at, { level = 1, hz = 5200, pan = 0, len = 9 } = {}) =>
  t
    .strike(tip, {
      at,
      force: level * 1.5,
      contact: 0.06,
      hz: 1000 * (hz / 5460) ** 2,
      pan,
      send: 0.3,
    })
    .crackle({
      at,
      len: len * 2,
      rate: 420,
      hz: hz * 0.8,
      level: level * 0.14,
      ring: 0.3,
      pan,
      send: 0.3,
    });
/** Air, past something as thin as a hair or as wide as a sleeve. */
const breath = (
  t,
  at,
  len,
  hz,
  { level = 0.14, peak = 0.5, pan = 0, to = pan } = {},
) =>
  t.whoosh({
    at,
    len,
    speed: blown(hz, 1.2, peak),
    thick: 1.2,
    q: 1.3,
    gusts: 0.2,
    level: level * 0.95,
    pan,
    to,
    send: 0.5,
  });

export const halo = {
  id: "halo",
  name: "Halo",
  about: "Soft tones with a glint and some air. Modern and clean.",
  suits: "AI, finance, software and anything new",
  kind: "notes",
  room: {
    walls: walls({
      size: [6.2, 8.4, 3.4],
      from: [2.7, 3.1, 1.4],
      ears: [3, 4.4, 1.5],
      soft: 0.4,
    }),
    distance: 1.1,
    tail: 1.05,
    bright: 6800,
    level: 0.17,
  },
  sounds: {
    hover: (t) => glow(t, 0, "G6", { fade: 14, attack: 5, glint: 0.1 }),
    click: (t) => {
      spark(t, 0, { level: 0.9 });
      push(t, 0, { level: 0.7, hz: 150, fade: 16 });
      glow(t, 1, "C6", { level: 0.6, fade: 22, attack: 1.5 });
    },
    press: (t) => {
      spark(t, 0, { level: 0.5, hz: 3200 });
      push(t, 0, { level: 0.8, hz: 150, fade: 26 });
      glow(t, 0, "G5", { level: 0.5, fade: 24, bend: 3 });
    },
    release: (t) => {
      spark(t, 0, { level: 1.4, hz: 7000 });
      glow(t, 0, "D6", { level: 0.7, fade: 24, bend: -4, attack: 2 });
    },
    "double-click": (t) => {
      for (const [at, name] of [
        [0, "C6"],
        [90, "D6"],
      ]) {
        spark(t, at, { level: 0.9 });
        push(t, at, { level: 0.55, hz: 150, fade: 14 });
        glow(t, at + 1, name, { level: 0.6, fade: 20, attack: 1.5 });
      }
    },
    "long-press": (t) => {
      t.tone({
        hz: note("C5"),
        level: 0.3,
        attack: 220,
        fade: 40,
        bend: -7,
        bendFor: 110,
        wide: 9,
        partials: [1, 0.3, 0.1],
        send: 0.4,
      });
      push(t, 226, { level: 1, hz: 104, fade: 42 });
      glow(t, 226, "G5", { level: 0.8, fade: 70 });
    },
    "toggle-on": (t) => {
      spark(t, 0, { level: 0.5 });
      glow(t, 0, "G5", { level: 0.6, fade: 26, pan: -0.15 });
      glow(t, 62, "D6", { level: 0.9, fade: 54, pan: 0.15 });
      push(t, 62, { level: 0.4, hz: 140, fade: 16 });
    },
    "toggle-off": (t) => {
      spark(t, 0, { level: 0.4 });
      glow(t, 0, "D6", { level: 0.6, fade: 22, pan: 0.15, glint: 0.25 });
      glow(t, 62, "G5", { level: 0.9, fade: 46, pan: -0.15, glint: 0.25 });
      push(t, 62, { level: 0.55, hz: 105, fade: 20 });
    },
    check: (t) => {
      glow(t, 0, "E6", { level: 0.6, fade: 28 });
      glow(t, 72, "B6", { level: 0.85, fade: 64, glint: 0.7 });
      spark(t, 72, { level: 0.5, hz: 7500 });
    },
    uncheck: (t) => {
      glow(t, 0, "B5", { level: 0.6, fade: 24, glint: 0.2 });
      glow(t, 72, "E5", { level: 0.85, fade: 40, glint: 0.2 });
    },
    select: (t) => {
      spark(t, 0, { level: 0.6 });
      glow(t, 0, "E6", { level: 0.8, fade: 32, attack: 2 });
    },
    slide: (t) => {
      spark(t, 0, { level: 0.8, len: 5 });
      glow(t, 0, "A6", { level: 0.6, fade: 11, attack: 1 });
    },
    "step-up": (t) => glow(t, 0, "E6", { fade: 18, attack: 1.5, bend: -3 }),
    "step-down": (t) => glow(t, 0, "A5", { fade: 20, attack: 1.5, bend: 3 }),
    key: (t) => {
      spark(t, 0, { level: 1.2, hz: 4200, len: 8 });
      push(t, 0, { level: 0.5, hz: 210, fade: 9 });
      glow(t, 0, "D6", { level: 0.22, fade: 10, attack: 1 });
    },
    backspace: (t) => {
      spark(t, 0, { level: 1, hz: 2600, len: 10 });
      push(t, 0, { level: 0.6, hz: 160, fade: 12 });
      glow(t, 0, "G5", { level: 0.26, fade: 13, attack: 1, bend: 4 });
    },
    enter: (t) => {
      spark(t, 0, { level: 0.9, hz: 3400 });
      push(t, 0, { level: 1, hz: 98, fade: 36 });
      glow(t, 4, "C5", { level: 0.6, fade: 60 });
      glow(t, 46, "G5", { level: 0.45, fade: 60 });
    },
    tab: (t) => {
      breath(
        t,
        0,
        60,
        [
          [0, 2200],
          [1, 5200],
        ],
        { level: 0.12 },
      );
      glow(t, 10, "A5", { level: 0.8, fade: 32 });
    },
    next: (t) => {
      breath(
        t,
        0,
        190,
        [
          [0, 1100],
          [0.6, 5200],
          [1, 3600],
        ],
        { level: 0.42, pan: -0.7, to: 0.7 },
      );
      glow(t, 62, "G5", {
        level: 0.4,
        fade: 60,
        bend: -5,
        attack: 14,
        pan: -0.2,
        to: 0.6,
      });
    },
    back: (t) => {
      breath(
        t,
        0,
        190,
        [
          [0, 3600],
          [0.4, 4400],
          [1, 900],
        ],
        { level: 0.42, peak: 0.4, pan: 0.7, to: -0.7 },
      );
      glow(t, 62, "D5", {
        level: 0.4,
        fade: 60,
        bend: 5,
        attack: 14,
        pan: 0.2,
        to: -0.6,
      });
    },
    refresh: (t) => {
      breath(
        t,
        0,
        520,
        [
          [0, 700],
          [0.5, 4800],
          [1, 1100],
        ],
        { level: 0.34, pan: -0.8, to: 0.8 },
      );
      ["C5", "G5", "D6"].forEach((name, i) =>
        glow(t, 60 + i * 110, name, {
          level: 0.4,
          fade: 90,
          attack: 24,
          pan: -0.5 + 0.5 * i,
        }),
      );
      glow(t, 470, "G6", { level: 0.6, fade: 110 });
    },
    open: (t) => {
      breath(
        t,
        0,
        130,
        [
          [0, 1400],
          [1, 6400],
        ],
        { level: 0.2 },
      );
      glow(t, 0, "C5", { level: 0.55, fade: 36, attack: 6, bend: -5 });
      glow(t, 52, "G5", { level: 0.7, fade: 70, attack: 6 });
    },
    close: (t) => {
      breath(
        t,
        0,
        104,
        [
          [0, 5600],
          [1, 1200],
        ],
        { level: 0.18, peak: 0.3 },
      );
      glow(t, 0, "G5", { level: 0.55, fade: 28, attack: 4, glint: 0.2 });
      glow(t, 48, "C5", { level: 0.8, fade: 44, attack: 4, glint: 0.2 });
    },
    expand: (t) => {
      breath(
        t,
        0,
        116,
        [
          [0, 1800],
          [1, 4600],
        ],
        { level: 0.12 },
      );
      glow(t, 0, "D5", {
        level: 0.8,
        fade: 64,
        attack: 12,
        bend: -5,
        glint: 0.2,
      });
    },
    collapse: (t) => {
      breath(
        t,
        0,
        96,
        [
          [0, 4200],
          [1, 1600],
        ],
        { level: 0.12, peak: 0.3 },
      );
      glow(t, 0, "A4", {
        level: 0.8,
        fade: 50,
        attack: 8,
        bend: 6,
        glint: 0.2,
      });
    },
    dialog: (t) => {
      push(t, 0, { level: 1, hz: 78, fade: 80, bend: 8 });
      glow(t, 6, "C5", { level: 0.55, fade: 220, attack: 14, pan: -0.3 });
      glow(t, 14, "G5", { level: 0.45, fade: 240, attack: 20, pan: 0.3 });
      breath(
        t,
        0,
        260,
        [
          [0, 900],
          [1, 3600],
        ],
        { level: 0.12 },
      );
    },
    lift: (t) => {
      spark(t, 0, { level: 0.5 });
      glow(t, 0, "A5", { level: 0.8, fade: 44, bend: -7, attack: 4 });
      breath(
        t,
        0,
        90,
        [
          [0, 2600],
          [1, 7200],
        ],
        { level: 0.12 },
      );
    },
    drop: (t) => {
      spark(t, 0, { level: 0.6, hz: 2600 });
      push(t, 0, { level: 1.2, hz: 82, fade: 52 });
      glow(t, 0, "E5", { level: 0.4, fade: 40, bend: 5, glint: 0.3 });
    },
    add: (t) => {
      push(t, 0, { level: 0.8, hz: 120, fade: 28 });
      glow(t, 0, "G5", { level: 0.6, fade: 60, pan: -0.15 });
      glow(t, 78, "C6", { level: 0.7, fade: 80 });
      glow(t, 82, "E6", { level: 0.5, fade: 120, pan: 0.2 });
    },
    delete: (t) => {
      breath(
        t,
        0,
        260,
        [
          [0, 5200],
          [1, 500],
        ],
        { level: 0.3, peak: 0.15 },
      );
      t.tone({
        hz: note("C5"),
        level: 0.55,
        attack: 3,
        fade: 90,
        bend: 12,
        bendFor: 70,
        wide: 8,
        partials: [1, 0.4, 0.2, 0.1],
        send: 0.4,
      });
      push(t, 176, { level: 1.1, hz: 70, fade: 66 });
    },
    copy: (t) => {
      glow(t, 0, "D6", { level: 0.7, fade: 24, pan: -0.4 });
      glow(t, 72, "D6", { level: 0.8, fade: 48, pan: 0.4 });
      spark(t, 0, { level: 0.5, pan: -0.4 });
      spark(t, 72, { level: 0.5, pan: 0.4 });
    },
    undo: (t) => {
      breath(
        t,
        0,
        130,
        [
          [0, 4600],
          [1, 1300],
        ],
        { level: 0.18, peak: 0.25, pan: 0.5, to: -0.5 },
      );
      glow(t, 0, "A5", { level: 0.5, fade: 26, pan: 0.3, glint: 0.25 });
      glow(t, 58, "E5", { level: 0.75, fade: 50, pan: -0.3, glint: 0.25 });
    },
    like: (t) => {
      push(t, 0, { level: 0.7, hz: 130, fade: 22 });
      glow(t, 0, "E5", { level: 0.6, fade: 30, bend: -9 });
      glow(t, 60, "B6", { level: 0.55, fade: 90, glint: 1 });
      spark(t, 60, { level: 0.4, hz: 8000 });
    },
    success: (t) => {
      push(t, 0, { level: 0.45, hz: 130, fade: 24 });
      glow(t, 0, "C5", { level: 0.7, fade: 130, pan: -0.25 });
      glow(t, 90, "G5", { level: 0.75, fade: 150 });
      glow(t, 180, "E6", { level: 0.8, fade: 240, pan: 0.25, glint: 0.8 });
    },
    error: (t) => {
      for (const [at, low] of [
        [0, "D#4"],
        [140, "C4"],
      ]) {
        push(t, at, { level: 0.9, hz: 100, fade: 36, bend: 5 });
        t.tone({
          at,
          hz: note(low),
          level: 0.7,
          attack: 3,
          hold: 40,
          fade: 38,
          wide: 22,
          partials: [1, 0.55, 0.4, 0.22, 0.14],
          send: 0.3,
        });
      }
    },
    warning: (t) => {
      for (const at of [0, 170]) {
        glow(t, at, "A5", { level: 0.85, fade: 62, glint: 0.9 });
        glow(t, at, "D5", { level: 0.5, fade: 62 });
        spark(t, at, { level: 0.4 });
      }
    },
    info: (t) => {
      glow(t, 0, "G5", { level: 0.9, fade: 170, glint: 0.6 });
      breath(
        t,
        0,
        160,
        [
          [0, 3000],
          [1, 6000],
        ],
        { level: 0.07 },
      );
    },
    progress: (t) => glow(t, 0, "G5", { fade: 24, attack: 9, glint: 0 }),
    complete: (t) => {
      breath(
        t,
        0,
        160,
        [
          [0, 1000],
          [1, 5200],
        ],
        { level: 0.18, peak: 0.85 },
      );
      push(t, 134, { level: 0.7, hz: 98, fade: 50 });
      glow(t, 0, "G4", { level: 0.6, fade: 120, attack: 10, pan: -0.2 });
      glow(t, 134, "C5", { level: 0.75, fade: 260, pan: -0.1 });
      glow(t, 142, "G5", { level: 0.6, fade: 300, pan: 0.15 });
      glow(t, 150, "E6", { level: 0.42, fade: 320, pan: 0.3 });
    },
    notify: (t) => {
      glow(t, 0, "B5", { level: 0.8, fade: 120, pan: -0.25, glint: 0.8 });
      glow(t, 124, "E6", { level: 0.85, fade: 230, pan: 0.25, glint: 0.8 });
    },
    send: (t) => {
      spark(t, 0, { level: 0.5 });
      breath(
        t,
        0,
        230,
        [
          [0, 1100],
          [1, 8200],
        ],
        { level: 0.36, peak: 0.35, pan: -0.1, to: 0.8 },
      );
      glow(t, 0, "G5", { level: 0.6, fade: 60, bend: -12, pan: 0, to: 0.6 });
    },
    receive: (t) => {
      breath(
        t,
        0,
        96,
        [
          [0, 6200],
          [1, 2000],
        ],
        { level: 0.14, peak: 0.8, pan: -0.8, to: 0 },
      );
      glow(t, 72, "E6", { level: 0.6, fade: 40, pan: -0.3 });
      glow(t, 138, "C6", { level: 0.85, fade: 84 });
    },
    lock: (t) => {
      spark(t, 0, { level: 0.5 });
      glow(t, 0, "G5", { level: 0.6, fade: 34, glint: 0.3 });
      push(t, 92, { level: 1.2, hz: 76, fade: 62 });
      glow(t, 92, "C5", { level: 0.7, fade: 80, glint: 0.2 });
      spark(t, 92, { level: 0.6, hz: 2400 });
    },
    unlock: (t) => {
      push(t, 0, { level: 0.6, hz: 110, fade: 26 });
      glow(t, 0, "C5", { level: 0.6, fade: 60, pan: -0.2 });
      glow(t, 80, "D5", { level: 0.65, fade: 80 });
      glow(t, 160, "A5", { level: 0.85, fade: 220, pan: 0.2, glint: 0.7 });
      breath(
        t,
        130,
        240,
        [
          [0, 1800],
          [1, 7000],
        ],
        { level: 0.12 },
      );
    },
    celebrate: (t) => {
      ["C5", "G5", "C6", "E6", "G6"].forEach((name, i) =>
        glow(t, i * 76, name, {
          level: 0.6,
          fade: 190 + 40 * i,
          pan: -0.6 + 0.3 * i,
          glint: 0.8,
        }),
      );
      push(t, 304, { level: 0.9, hz: 88, fade: 70 });
      breath(
        t,
        200,
        700,
        [
          [0, 2600],
          [0.3, 7600],
          [1, 4200],
        ],
        { level: 0.16, peak: 0.2 },
      );
      for (let i = 0; i < 9; i++)
        glow(t, 400 + i * 62, ["C7", "G6", "E7", "D7", "A6"][i % 5], {
          level: 0.2 - 0.016 * i,
          fade: 90,
          pan: t.either(),
          glint: 1,
        });
    },
  },
  hands: {
    notes: "G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6 A6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      glow(t, at, name, { level: 0.85 * force, fade: 150 / damp ** 0.8, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      spark(t, at, { level: 0.9 * force, hz: 4600 * 2 ** (by / 24), pan });
      return push(t, at, {
        level: 0.45 * force,
        hz: 190 * 2 ** (by / 12),
        fade: 12,
      });
    },
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      spark(t, at, { level: 0.8 * force, hz: 2800, pan });
      return push(t, at, {
        level: 0.9 * force,
        hz: 122 * 2 ** (by / 12),
        fade: 26,
      });
    },
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      breath(t, at, len, way(up, 1.3), {
        level: 0.36 * level,
        peak: up > 0 ? 0.65 : up < 0 ? 0.3 : 0.5,
        pan,
        to,
      }),
  },
};
