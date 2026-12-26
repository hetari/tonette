import { over, shifted } from "../gestures.mjs";
import { note, walls } from "../studio.mjs";

// Soft mallets on bars of rosewood. A marimba's bars are cut away underneath,
// so the second pitch is two octaves up. Presses are short, on a bar that a
// finger stops; what has something to say is left to ring.
const bar = {
  name: "bar",
  hz: 523,
  modes: [
    [1, 1],
    [3.98, 0.3],
    [6.1, 0.05],
    [9.4, 0.08],
    [16, 0.02],
  ],
  loss: 0.0036,
  grows: 0.22,
  held: 3,
};
/** The tube under it, which holds the lowest pitch a little longer. */
const pipe = {
  name: "pipe",
  hz: 523,
  modes: [[1, 1]],
  loss: 0.0014,
  held: 4.5,
};
const stick = {
  name: "stick",
  hz: 1420,
  modes: [
    [1, 0.7],
    [2.4, 0.5],
    [4.1, 0.3],
  ],
  loss: 0.045,
  held: 300,
};
const frame = {
  name: "frame",
  hz: 205,
  modes: [
    [1, 1],
    [1.9, 0.45],
    [3.1, 0.2],
  ],
  loss: 0.05,
  held: 70,
};

/** A mallet wound with yarn, on a bar. `damp` is how much a finger stops it. */
const hit = (
  t,
  at,
  name,
  { force = 1, damp = 1, pan = 0, hard = 1, wood = 0.25 } = {},
) => {
  const hz = note(name);
  // Lower bars get a softer mallet, or it's all knock and no note.
  const contact = (1.5 * (523 / hz) ** 0.35) / hard;
  return t
    .strike(bar, { at, force, contact, hz, damp, pan, send: 0.35 })
    .strike(pipe, {
      at: at + 4,
      force: force * 0.3,
      contact: 2.4,
      hz,
      damp,
      pan,
      send: 0.5,
    })
    .strike(stick, { at, force: force * wood, contact: 0.3 / hard, pan })
    .noise({
      at,
      len: 13,
      hz: 1150 * hard,
      q: 0.6,
      level: force * 0.09,
      peak: 0.12,
      curve: 3,
      pan,
    });
};
const knock = (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(stick, {
      at,
      force: force * 0.8,
      contact: 0.24,
      hz: stick.hz * 2 ** (by / 12),
      pan,
    })
    .strike(frame, {
      at,
      force: force * 0.9,
      contact: 1.2,
      hz: frame.hz * 2 ** (by / 12),
      pan,
    });
/** The mallet runs along them. */
const sweep = (t, at, names, gap, options = {}) =>
  names.forEach((name, i) =>
    hit(t, at + i * gap, name, {
      force: 0.45 + (0.4 * i) / names.length,
      damp: 3,
      pan:
        (options.pan ?? 0) +
        ((options.to ?? 0) - (options.pan ?? 0)) * (i / names.length),
      ...options.hit,
    }),
  );

export const marimba = {
  id: "marimba",
  name: "Marimba",
  about: "Soft mallets on wooden bars. Friendly and musical.",
  suits: "consumer apps, learning, health and anything cheerful",
  kind: "notes",
  room: {
    near: [[1.9, 0.18, -0.2]],
    walls: walls({
      size: [4.6, 6.1, 2.9],
      from: [2, 1.3, 0.9],
      ears: [2.2, 2.6, 1.6],
      soft: 0.4,
    }),
    distance: 1.5,
    tail: 0.62,
    bright: 4200,
    level: 0.17,
  },
  sounds: {
    hover: (t) => hit(t, 0, "G5", { damp: 14, wood: 0.1, hard: 0.7 }),
    click: (t) => hit(t, 0, "C5", { damp: 7, wood: 0.6, hard: 1.5 }),
    press: (t) => hit(t, 0, "G4", { damp: 8, wood: 0.5, hard: 1.2 }),
    release: (t) => hit(t, 0, "G5", { damp: 11, wood: 0.7, hard: 1.7 }),
    "double-click": (t) => {
      hit(t, 0, "C5", { force: 0.85, damp: 9, wood: 0.6, hard: 1.5 });
      hit(t, 96, "C5", { damp: 7, wood: 0.6, hard: 1.6 });
    },
    "long-press": (t) => {
      // A roll that grows, and lands.
      for (let i = 0; i < 6; i++)
        hit(t, i * 38, i % 2 ? "D4" : "C4", {
          force: 0.25 + 0.09 * i,
          damp: 5,
          wood: 0.12,
          pan: i % 2 ? 0.2 : -0.2,
        });
      hit(t, 236, "G4", { force: 1, damp: 4, wood: 0.4 });
    },
    "toggle-on": (t) => {
      hit(t, 0, "G4", { force: 0.7, damp: 8, pan: -0.12 });
      hit(t, 66, "C5", { force: 1, damp: 4.5, wood: 0.4, pan: 0.12 });
    },
    "toggle-off": (t) => {
      hit(t, 0, "C5", { force: 0.7, damp: 8, pan: 0.12 });
      hit(t, 66, "G4", { force: 1, damp: 5.5, wood: 0.35, pan: -0.12 });
    },
    check: (t) => {
      hit(t, 0, "E5", { force: 0.7, damp: 6 });
      hit(t, 78, "A5", { force: 0.95, damp: 3, wood: 0.4 });
    },
    uncheck: (t) => {
      hit(t, 0, "A5", { force: 0.6, damp: 8 });
      hit(t, 78, "D5", { force: 0.85, damp: 6 });
    },
    select: (t) => hit(t, 0, "E5", { damp: 7, wood: 0.35, hard: 1.2 }),
    slide: (t) => hit(t, 0, "A5", { damp: 16, wood: 0.5, hard: 1.6 }),
    "step-up": (t) => {
      hit(t, 0, "A4", { force: 0.4, damp: 16 });
      hit(t, 28, "E5", { damp: 12, wood: 0.35, hard: 1.4 });
    },
    "step-down": (t) => {
      hit(t, 0, "E5", { force: 0.4, damp: 16 });
      hit(t, 28, "A4", { damp: 13, wood: 0.35, hard: 1.4 });
    },
    key: (t) => knock(t, 0, { by: 4 }),
    backspace: (t) => knock(t, 0, { by: -3 }),
    enter: (t) => {
      knock(t, 0, { force: 0.9, by: -4 });
      hit(t, 4, "E4", { force: 1, damp: 6, wood: 0.9, hard: 1.9 });
    },
    tab: (t) => {
      knock(t, 0, { force: 0.35, by: 2 });
      hit(t, 6, "A4", { damp: 7, wood: 0.3 });
    },
    next: (t) =>
      sweep(t, 0, ["G4", "A4", "C5", "D5"], 30, { pan: -0.5, to: 0.6 }),
    back: (t) =>
      sweep(t, 0, ["D5", "C5", "A4", "G4"], 30, { pan: 0.5, to: -0.6 }),
    refresh: (t) => {
      sweep(t, 0, ["C5", "D5", "E5", "G5", "A5", "G5", "E5", "D5"], 46, {
        pan: -0.5,
        to: 0.5,
        hit: { damp: 4 },
      });
      hit(t, 372, "C5", { force: 1, damp: 2.4 });
    },
    open: (t) => {
      hit(t, 0, "C5", { force: 0.6, damp: 7 });
      hit(t, 44, "E5", { force: 0.7, damp: 6 });
      hit(t, 88, "G5", { force: 0.85, damp: 3.4 });
    },
    close: (t) => {
      hit(t, 0, "G5", { force: 0.6, damp: 8 });
      hit(t, 38, "E5", { force: 0.7, damp: 8 });
      hit(t, 76, "C5", { force: 0.9, damp: 5.5 });
    },
    expand: (t) => {
      hit(t, 0, "D5", { force: 0.65, damp: 8, wood: 0.15 });
      hit(t, 54, "G5", { force: 0.8, damp: 5, wood: 0.15 });
    },
    collapse: (t) => {
      hit(t, 0, "G5", { force: 0.6, damp: 9, wood: 0.15 });
      hit(t, 54, "D5", { force: 0.8, damp: 7, wood: 0.15 });
    },
    dialog: (t) => {
      hit(t, 0, "E4", { force: 1, damp: 1.8, pan: -0.15 });
      hit(t, 8, "A4", { force: 0.8, damp: 1.8, pan: 0.15 });
      hit(t, 118, "D5", { force: 0.55, damp: 1.6 });
    },
    lift: (t) => {
      hit(t, 0, "A4", { force: 0.4, damp: 12, wood: 0.5 });
      hit(t, 34, "E5", { force: 0.8, damp: 8, wood: 0.1 });
    },
    drop: (t) => {
      knock(t, 0, { force: 0.8, by: -5 });
      hit(t, 0, "E4", { force: 1, damp: 5, wood: 0.4 });
      hit(t, 84, "E4", { force: 0.28, damp: 8 });
      hit(t, 136, "E4", { force: 0.12, damp: 10 });
    },
    add: (t) => {
      hit(t, 0, "G4", { force: 0.7, damp: 4, pan: 0.2 });
      hit(t, 72, "C5", { force: 0.8, damp: 3 });
      hit(t, 80, "E5", { force: 0.75, damp: 2.2 });
    },
    delete: (t) => {
      sweep(t, 0, ["E5", "C5", "A4", "F4"], 40, { hit: { damp: 6 } });
      knock(t, 172, { force: 1, by: -6 });
      hit(t, 172, "E4", { force: 0.8, damp: 5, wood: 0.9, hard: 2 });
    },
    copy: (t) => {
      hit(t, 0, "D5", { force: 0.85, damp: 8, wood: 0.5, pan: -0.3 });
      hit(t, 74, "D5", { force: 0.95, damp: 5, wood: 0.5, pan: 0.3 });
    },
    undo: (t) =>
      sweep(t, 0, ["G5", "E5", "D5"], 46, {
        pan: 0.35,
        to: -0.45,
        hit: { damp: 6 },
      }),
    like: (t) => {
      hit(t, 0, "G4", { force: 0.5, damp: 9 });
      hit(t, 48, "C6", { force: 0.9, damp: 2, hard: 1.2 });
    },
    success: (t) => {
      hit(t, 0, "C5", { force: 0.8, damp: 2.2, pan: -0.2 });
      hit(t, 98, "E5", { force: 0.85, damp: 2 });
      hit(t, 196, "G5", { force: 1, damp: 1.1, pan: 0.2 });
    },
    error: (t) => {
      hit(t, 0, "F#4", { force: 0.9, damp: 5, wood: 1.4, hard: 2.6 });
      hit(t, 8, "G4", { force: 0.5, damp: 5, hard: 2 });
      hit(t, 138, "D#4", { force: 1.1, damp: 4, wood: 1.1, hard: 2.2 });
      hit(t, 146, "E4", { force: 0.7, damp: 3.6 });
    },
    warning: (t) => {
      for (const at of [0, 172]) {
        hit(t, at, "A4", { force: 0.9, damp: 3 });
        hit(t, at, "D5", { force: 0.7, damp: 3 });
      }
    },
    info: (t) => hit(t, 0, "G5", { damp: 1.4, wood: 0.2 }),
    progress: (t) => hit(t, 0, "C5", { damp: 12, wood: 0.25 }),
    complete: (t) => {
      hit(t, 0, "G4", { force: 0.85, damp: 2, pan: -0.15 });
      hit(t, 142, "C5", { force: 1, damp: 1, pan: 0.05 });
      hit(t, 150, "E5", { force: 0.6, damp: 1, pan: 0.25 });
    },
    notify: (t) => {
      hit(t, 0, "A5", { force: 0.85, damp: 1.8, pan: -0.15 });
      hit(t, 128, "D6", { force: 0.85, damp: 1.1, pan: 0.15 });
    },
    send: (t) =>
      sweep(t, 0, ["C5", "E5", "G5", "C6"], 34, {
        pan: -0.2,
        to: 0.7,
        hit: { damp: 3.4 },
      }),
    receive: (t) => {
      hit(t, 0, "G5", { force: 0.7, damp: 4, pan: -0.35 });
      hit(t, 86, "E5", { force: 0.95, damp: 2.4 });
    },
    lock: (t) => {
      hit(t, 0, "G4", { force: 0.7, damp: 6 });
      knock(t, 96, { force: 1.1, by: -5 });
      hit(t, 96, "D4", { force: 0.8, damp: 5, wood: 0.9, hard: 2 });
    },
    unlock: (t) => {
      hit(t, 0, "C4", { force: 0.7, damp: 5 });
      hit(t, 84, "G4", { force: 0.8, damp: 3.4 });
      hit(t, 168, "E5", { force: 0.95, damp: 1.5 });
    },
    celebrate: (t) => {
      ["C5", "E5", "G5", "A5", "C6"].forEach((name, i) =>
        hit(t, i * 74, name, {
          force: 0.7 + 0.07 * i,
          damp: 1.7,
          pan: -0.4 + 0.2 * i,
        }),
      );
      hit(t, 444, "C5", { force: 0.8, damp: 0.9, pan: -0.25 });
      hit(t, 448, "G5", { force: 0.8, damp: 0.9 });
      hit(t, 452, "E6", { force: 0.7, damp: 0.9, pan: 0.25 });
    },
  },
  hands: {
    notes: "C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      hit(t, at, name, { force, damp: 0.4 + 1.1 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      knock(t, at, { force: 0.9 * force, by: by + 3, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      knock(t, at, { force, by: by - 5, pan });
      return hit(t, at, shifted("E4", by), {
        force: 0.7 * force,
        damp: 8,
        wood: 0.6,
        pan,
      });
    },
    move: over(frame, { bright: 0.85 }),
  },
};
