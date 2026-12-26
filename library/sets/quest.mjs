import { way } from "../gestures.mjs";
import {
  blown,
  bounces,
  note,
  rubbed,
  string,
  teeth,
  walls,
} from "../studio.mjs";

// What an adventurer carries, in a hall of stone: coins, a chest, a blade, a
// bow, a torch, a flask and a harp. Things you touch are real; only what's won
// or found gets a note.
/** A free round plate, which is what a coin is. */
const coin = {
  name: "coin",
  hz: 2700,
  modes: [
    [1, 0.8, 1.01],
    [1.73, 0.5],
    [2.33, 0.34],
    [3.91, 0.16],
  ],
  loss: 0.0009,
  held: 30,
  size: 1.6,
  click: 0.35,
};
/** The side of a chest, or a door, or a shield. */
const plank = {
  name: "plank",
  hz: 210,
  modes: [
    [1, 0.9],
    [1.72, 0.8],
    [2.56, 0.6],
    [3.9, 0.4],
    [6.1, 0.2],
  ],
  loss: 0.03,
  held: 36,
};
const iron = {
  name: "iron",
  hz: 1020,
  modes: [
    [1, 0.7],
    [1.6, 0.55],
    [2.7, 0.4],
    [4.1, 0.2],
  ],
  loss: 0.007,
  held: 74,
};
const blade = {
  name: "blade",
  hz: 740,
  modes: [
    [1, 0.35],
    [2.76, 0.8, 2.78],
    [5.4, 0.6],
    [8.93, 0.24],
  ],
  loss: 0.0005,
  held: 7,
};
const harp = {
  name: "harp",
  hz: 587,
  modes: string({ count: 14, spot: 0.38, stiff: 0.00002 }),
  loss: 0.0011,
  grows: 0.5,
  held: 3.2,
};
const crystal = {
  name: "crystal",
  hz: 1568,
  modes: [
    [1, 1, 1.004],
    [2.32, 0.3],
    [4.25, 0.12],
  ],
  loss: 0.0009,
  held: 5,
};

const semis = (by) => 2 ** (by / 12);
const clink = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, damp = 1 } = options;
  return t.strike(coin, {
    at,
    force,
    contact: 0.07,
    hz: coin.hz * semis(by),
    damp,
    pan,
    send: 0.3,
  });
};
const knock = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, contact = 0.6, damp = 1 } = options;
  return t.strike(plank, {
    at,
    force,
    contact,
    hz: plank.hz * semis(by),
    damp,
    pan,
    send: 0.35,
  });
};
const clasp = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, damp = 1 } = options;
  return t.strike(iron, {
    at,
    force: force * 0.8,
    contact: 0.12,
    hz: iron.hz * semis(by),
    rattle: 0.4,
    damp,
    pan,
  });
};
const pluck = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t.strike(harp, {
    at,
    force: force * 0.55,
    contact: 0.7,
    hz: note(name),
    damp,
    pan,
    send: 0.5,
  });
const glint = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t.strike(crystal, {
    at,
    force: force * 0.7,
    contact: 0.2,
    hz: note(name),
    damp,
    pan,
    send: 0.55,
  });
/** A few sparks of light, high up and scattered. */
const dust = (t, at, len, { level = 0.2, rate = 40, pan = 0, to = pan } = {}) =>
  t.crackle({
    at,
    len,
    rate,
    hz: [
      [0, 3200],
      [1, 5200],
    ],
    level,
    ring: 14,
    spread: 0.5,
    swell: 0.6,
    pan,
    to,
    wide: 0.7,
    send: 0.6,
  });
const swing = (t, at, len, hz, options = {}) => {
  const { level = 0.6, pan = 0, to = pan, peak = 0.5, thick = 2.4 } = options;
  return t.whoosh({
    at,
    len,
    speed: blown(hz, thick, peak),
    thick,
    q: options.q ?? 1.6,
    level,
    pan,
    to,
    send: 0.4,
  });
};
/** Steel along steel, or out of a leather sheath. */
const drawn = (t, at, len, hz, options = {}) => {
  const { level = 0.35, pan = 0, to = pan, sings = 1 } = options;
  return t.scrape({
    at,
    len,
    speed: rubbed(hz, 0.5, 0.75),
    grain: 0.5,
    edge: 0.1,
    level,
    body: blade,
    sings,
    air: 0.45,
    damp: options.damp ?? 1,
    pan,
    to,
    send: 0.4,
  });
};
const vellum = (t, at, len, hz, options = {}) => {
  const { level = 0.5, pan = 0, to = pan } = options;
  return t
    .crackle({
      at,
      len,
      rate: 420,
      hz,
      level,
      ring: 0.7,
      swell: 0.5,
      pan,
      to,
    })
    .noise({
      at,
      len,
      hz,
      q: 0.8,
      level: level * 0.22,
      peak: 0.4,
      grit: 0.5,
      pan,
      to,
    });
};
/** A boot on flagstones, with some grit under it. */
const step = (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
  knock(t, at, { force: force * 0.8, by: 2 + by, contact: 1.1, damp: 2, pan });
  t.crackle({
    at: at + 3,
    len: 34,
    rate: 500,
    hz: 1900 * semis(by),
    level: 0.5 * force,
    ring: 0.7,
    pan,
  });
  return t;
};
/** Wood under strain: a bow, a lid, a rope. */
const strain = (t, at, len, count, hz, { force = 0.3, pan = 0 } = {}) => {
  teeth(count, len, [
    [0, 0.5],
    [1, 1],
  ]).forEach(({ at: later }, i) =>
    t.strike(plank, {
      at: at + later + 1.4 * t.either(),
      force: force * (0.6 + 0.4 * t.random()),
      contact: 0.22,
      hz: hz[0] * (hz[1] / hz[0]) ** (i / count),
      damp: 2.4,
      pan,
    }),
  );
  return t;
};
/** A horn from the wall: breath, and overtones that come with it. */
const horn = (t, at, len, name, { level = 0.4, pan = 0 } = {}) => {
  const hz = note(name);
  for (const [times, much] of [
    [1, 1],
    [2, 0.6],
    [3, 0.36],
    [4, 0.16],
  ])
    t.sing({
      at: at + times * 4,
      len: len - times * 6,
      low: hz * times * 0.985,
      high: hz * times,
      turn: [0.35, 0],
      level: level * much,
      rich: 0.2,
      breath: 0.06,
      soft: 0.34 + 0.16 * times,
      pan,
      send: 0.6,
    });
  return t;
};

export const quest = {
  id: "quest",
  name: "Quest",
  about: "Coins, a chest, a blade, a bow and a harp, in a hall of stone.",
  suits: "indie games, rewards, streaks and learning by playing",
  kind: "scenes",
  room: {
    near: [[1.6, 0.16, 0.2]],
    walls: walls({
      size: [6.2, 9, 4.4],
      from: [2.7, 2, 1.2],
      ears: [3.2, 3.6, 1.6],
      soft: 0.2,
    }),
    distance: 1.7,
    tail: 1.1,
    bright: 5200,
    level: 0.19,
  },
  sounds: {
    hover: (t) => glint(t, 0, "D7", { damp: 9 }),
    click: (t) => {
      knock(t, 0, { force: 0.8, by: 10, contact: 0.3, damp: 1.6 });
      clasp(t, 1, { force: 0.5, by: 6, damp: 1.4 });
    },
    press: (t) => {
      // A glove closes around it.
      strain(t, 0, 46, 7, [900, 640], { force: 0.45 });
      knock(t, 30, { force: 0.8, by: 1, contact: 1.2, damp: 2 });
    },
    release: (t) => {
      pluck(t, 0, "A5", { force: 0.7, damp: 9 });
      strain(t, 0, 24, 3, [900, 1500], { force: 0.4 });
    },
    "double-click": (t) => {
      clasp(t, 0, { by: 1 });
      knock(t, 1, { force: 0.5, by: 8, contact: 0.3 });
      clasp(t, 106, { force: 1.1, by: 5 });
      knock(t, 107, { force: 0.5, by: 12, contact: 0.3 });
    },
    "long-press": (t) => {
      // The bow is bent, held, and let go.
      strain(t, 0, 270, 19, [420, 900], { force: 0.34, pan: -0.15 });
      pluck(t, 296, "D5", { force: 1.3, damp: 7 });
      swing(
        t,
        298,
        110,
        [
          [0, 3000],
          [1, 1400],
        ],
        { level: 0.5, peak: 0.15, pan: 0, to: 0.5 },
      );
    },
    "toggle-on": (t) => {
      // The torch takes.
      swing(
        t,
        0,
        170,
        [
          [0, 380],
          [1, 1300],
        ],
        { level: 0.9, thick: 9, q: 0.8, peak: 0.35 },
      );
      t.crackle({ at: 30, len: 150, rate: 130, hz: 2100, level: 0.6, ring: 1 });
    },
    "toggle-off": (t) => {
      swing(
        t,
        0,
        90,
        [
          [0, 1500],
          [1, 420],
        ],
        { level: 0.8, thick: 9, q: 0.8, peak: 0.12 },
      );
      t.noise({
        at: 60,
        len: 130,
        hz: [
          [0, 4200],
          [1, 2400],
        ],
        q: 0.7,
        level: 0.2,
        peak: 0.12,
        grit: 0.4,
      });
      knock(t, 0, { force: 0.5, by: -1 });
    },
    check: (t) => {
      // Crossed off the list, with a quill.
      t.scrape({
        len: 58,
        speed: rubbed(
          [
            [0, 1700],
            [1, 3400],
          ],
          0.16,
          0.7,
        ),
        grain: 0.16,
        level: 0.5,
        pan: -0.1,
        to: 0.15,
      });
      pluck(t, 62, "D6", { force: 0.8, damp: 3 });
    },
    uncheck: (t) => {
      t.scrape({
        len: 74,
        speed: rubbed(
          [
            [0, 2600],
            [1, 1200],
          ],
          0.16,
          0.3,
        ),
        grain: 0.16,
        level: 0.5,
        pan: 0.15,
        to: -0.1,
      });
      knock(t, 78, { force: 0.5, by: 5, contact: 0.5, damp: 2 });
    },
    select: (t) => {
      clink(t, 0, { force: 0.5, by: 2, damp: 2.6 });
      knock(t, 1, { force: 0.7, by: 8, contact: 0.4, damp: 1.6 });
    },
    slide: (t) => clasp(t, 0, { by: 8, damp: 1.8 }),
    "step-up": (t) => {
      clink(t, 0, { force: 0.6, by: 0, damp: 5 });
      clink(t, 40, { force: 0.9, by: 5, damp: 3 });
    },
    "step-down": (t) => {
      clink(t, 0, { force: 0.6, by: 3, damp: 5 });
      clink(t, 40, { force: 0.9, by: -4, damp: 3.4 });
      knock(t, 41, { force: 0.25, by: 6, damp: 2 });
    },
    key: (t) =>
      knock(t, 0, {
        by: 14 + 0.8 * t.either(),
        contact: 0.26,
        damp: 2,
      }),
    backspace: (t) => {
      knock(t, 0, { by: 5, contact: 0.5, damp: 2 });
      t.crackle({ at: 4, len: 26, rate: 420, hz: 1700, level: 0.3, ring: 0.6 });
    },
    enter: (t) => {
      clasp(t, 0, { force: 0.7, by: 0 });
      knock(t, 9, { force: 1, by: 3, contact: 0.5 });
    },
    tab: (t) => {
      vellum(
        t,
        0,
        92,
        [
          [0, 1500],
          [1, 3000],
        ],
        { level: 0.7, pan: -0.2, to: 0.25 },
      );
      knock(t, 88, { force: 0.4, by: 9, damp: 2 });
    },
    next: (t) => {
      step(t, 0, { force: 0.8, by: 0, pan: -0.45 });
      step(t, 138, { force: 1, by: 4, pan: 0.4 });
    },
    back: (t) => {
      step(t, 0, { force: 0.9, by: 1, pan: 0.45 });
      t.scrape({
        at: 40,
        len: 90,
        speed: rubbed(1300, 0.7),
        grain: 0.7,
        level: 0.3,
        pan: 0.3,
        to: -0.3,
      });
      step(t, 146, { force: 1, by: -4, pan: -0.4 });
    },
    refresh: (t) => {
      // The hourglass is turned.
      knock(t, 0, { force: 0.6, by: 7, contact: 0.4 });
      swing(
        t,
        10,
        210,
        [
          [0, 500],
          [1, 1300],
        ],
        { level: 0.5, thick: 6, pan: -0.5, to: 0.5 },
      );
      knock(t, 232, { force: 0.9, by: 5, contact: 0.4 });
      t.crackle({
        at: 236,
        len: 420,
        rate: [
          [0, 900],
          [1, 260],
        ],
        hz: 3300,
        level: 0.32,
        ring: 0.35,
      });
      glint(t, 240, "A6", { force: 0.5, damp: 2 });
    },
    open: (t) => {
      // The lid of a chest, and what's in it.
      clasp(t, 0, { force: 0.7, by: 3 });
      strain(t, 24, 150, 13, [420, 820], { force: 0.42 });
      glint(t, 168, "A6", { force: 0.4, damp: 4 });
    },
    close: (t) => {
      strain(t, 0, 52, 5, [760, 520], { force: 0.3 });
      knock(t, 66, { force: 1.2, by: -1, contact: 0.7 });
      clasp(t, 72, { force: 0.5, by: -2 });
    },
    expand: (t) => {
      // A map, unrolled over the table.
      vellum(
        t,
        0,
        210,
        [
          [0, 900],
          [1, 2900],
        ],
        { level: 0.8, pan: -0.35, to: 0.45 },
      );
      knock(t, 206, { force: 0.4, by: 6, contact: 0.8, damp: 2, pan: 0.4 });
    },
    collapse: (t) => {
      vellum(
        t,
        0,
        170,
        [
          [0, 2700],
          [1, 900],
        ],
        { level: 0.8, pan: 0.45, to: -0.3 },
      );
      knock(t, 172, { force: 0.9, by: 0, contact: 0.9, damp: 1.8, pan: -0.3 });
    },
    dialog: (t) => {
      horn(t, 0, 210, "A4", { level: 0.42, pan: -0.1 });
      horn(t, 190, 480, "D5", { level: 0.5, pan: 0.1 });
    },
    lift: (t) => {
      drawn(
        t,
        0,
        120,
        [
          [0, 1400],
          [1, 3600],
        ],
        { level: 0.4, damp: 3, pan: -0.1, to: 0.25 },
      );
    },
    drop: (t) => {
      // A full pouch lands.
      knock(t, 0, { force: 1.1, by: 0, contact: 1.1, damp: 1.6 });
      for (let i = 0; i < 5; i++)
        clink(t, 6 + i * 17 + 9 * t.random(), {
          force: 0.32 * 0.8 ** i,
          by: 3 * t.either(),
          damp: 3,
          pan: 0.3 * t.either(),
        });
    },
    add: (t) => {
      clink(t, 0, { force: 0.8, by: 0, damp: 1.4, pan: -0.1 });
      clink(t, 92, { force: 1, by: 5, damp: 0.8, pan: 0.1 });
      knock(t, 100, { force: 0.5, by: 4, contact: 1, damp: 2 });
    },
    delete: (t) => {
      // The flask goes against the wall.
      swing(
        t,
        0,
        150,
        [
          [0, 600],
          [1, 1700],
        ],
        { level: 0.6, thick: 7, pan: -0.4, to: 0.2, peak: 0.85 },
      );
      knock(t, 150, { force: 0.8, by: 3, contact: 0.4, pan: 0.2 });
      for (let i = 0; i < 12; i++)
        t.strike(crystal, {
          at: 150 + 190 * t.random() ** 2,
          force: 0.5 * t.random() + 0.12,
          contact: 0.09,
          hz: 1500 * 2 ** (1.4 * t.random()),
          damp: 7,
          pan: 0.2 + 0.6 * t.either(),
          send: 0.4,
        });
      t.crackle({
        at: 156,
        len: 230,
        rate: 260,
        hz: 1500,
        level: 0.5,
        ring: 1.6,
        wide: 0.5,
      });
    },
    copy: (t) => {
      // Two runes light up.
      for (const [at, pan] of [
        [0, -0.5],
        [92, 0.5],
      ]) {
        knock(t, at, { force: 0.5, by: 11, contact: 0.24, damp: 2, pan });
        glint(t, at + 2, "E6", { force: 0.6, damp: 5, pan });
      }
    },
    undo: (t) => {
      // The spell, backwards.
      t.tone({
        hz: note("D5"),
        level: 0.4,
        attack: 46,
        fade: 46,
        bend: 11,
        bendFor: 70,
        partials: [1, 0.3, 0.1],
        wide: 10,
        pan: 0.4,
        to: -0.4,
        send: 0.5,
      });
      swing(
        t,
        0,
        190,
        [
          [0, 2600],
          [1, 700],
        ],
        { level: 0.35, pan: 0.5, to: -0.5, peak: 0.3 },
      );
    },
    like: (t) => {
      // A heart fills up again.
      t.bubble({ hz: 620, level: 0.7, rise: 0.4, fade: 26, send: 0.3 });
      t.bubble({ at: 66, hz: 930, level: 0.8, rise: 0.4, fade: 26, send: 0.3 });
      pluck(t, 128, "B5", { force: 0.7, damp: 2.4 });
    },
    success: (t) => {
      ["G5", "B5", "D6"].forEach((name, i) =>
        pluck(t, i * 78, name, {
          force: 0.8 + 0.1 * i,
          damp: 1.3,
          pan: -0.25 + 0.25 * i,
        }),
      );
      clink(t, 160, { force: 0.35, by: 4, damp: 1.4, pan: 0.2 });
      dust(t, 170, 260, { level: 0.14 });
    },
    error: (t) => {
      // Turned away by a shield.
      for (const [at, by] of [
        [0, 0],
        [140, -3],
      ]) {
        t.strike(blade, {
          at,
          force: 0.6,
          contact: 0.12,
          hz: 420 * semis(by),
          rattle: 0.6,
          damp: 5,
        });
        knock(t, at + 1, { force: 1.2, by: by - 1, contact: 0.6 });
      }
    },
    warning: (t) => {
      for (const at of [0, 200]) {
        t.strike(blade, {
          at,
          force: 0.7,
          contact: 0.16,
          hz: 392,
          damp: 2.4,
          send: 0.4,
        });
        pluck(t, at, "F5", { force: 0.7, damp: 4 });
        pluck(t, at + 3, "B5", { force: 0.5, damp: 4 });
      }
    },
    info: (t) => {
      glint(t, 0, "B5", { force: 1, damp: 1.8 });
      dust(t, 30, 150, { level: 0.1 });
    },
    progress: (t) =>
      t.bubble({ hz: 720, level: 1, rise: 0.3, fade: 20, send: 0.3 }),
    complete: (t) => {
      clasp(t, 0, { force: 0.5, by: 2 });
      ["D5", "G5", "A5", "D6", "G6"].forEach((name, i) =>
        pluck(t, 30 + i * 62, name, {
          force: 0.7 + 0.08 * i,
          damp: 1,
          pan: -0.4 + 0.2 * i,
        }),
      );
      glint(t, 290, "D7", { force: 0.4, damp: 1.2 });
    },
    notify: (t) => {
      // Something small and bright found you.
      dust(t, 0, 130, { level: 0.2, rate: 90, pan: -0.5, to: 0 });
      glint(t, 90, "D7", { force: 0.7, damp: 1.6, pan: -0.15 });
      glint(t, 200, "G6", { force: 0.9, damp: 1.2, pan: 0.15 });
    },
    send: (t) => {
      // An arrow, away.
      pluck(t, 0, "G4", { force: 1, damp: 8, pan: -0.4 });
      swing(
        t,
        2,
        230,
        [
          [0, 3300],
          [1, 1500],
        ],
        { level: 0.8, pan: -0.35, to: 0.8, peak: 0.2, thick: 1.6 },
      );
    },
    receive: (t) => {
      swing(
        t,
        0,
        110,
        [
          [0, 1300],
          [1, 3000],
        ],
        { level: 0.5, pan: -0.8, to: -0.1, peak: 0.9, thick: 1.6 },
      );
      knock(t, 108, { force: 1.1, by: 5, contact: 0.24 });
      // The shaft goes on shaking.
      for (const { at, force } of bounces({
        at: 122,
        gap: 14,
        keep: 0.88,
        count: 9,
        force: 0.4,
      }))
        t.strike(plank, { at, force, contact: 0.3, hz: 560, damp: 2.6 });
    },
    lock: (t) => {
      // A gate comes down on its chain.
      teeth(15, 340, [
        [0, 0.4],
        [1, 1],
      ]).forEach(({ at, fast }, i) =>
        clasp(t, at, {
          force: 0.24 + 0.3 * fast,
          by: -3 + (i % 3) - i * 0.15,
          damp: 1.4,
          pan: 0.4 * t.either(),
        }),
      );
      knock(t, 362, { force: 1.4, by: 1, contact: 0.7, damp: 0.8 });
      t.strike(blade, {
        at: 362,
        force: 0.5,
        contact: 0.2,
        hz: 330,
        rattle: 0.5,
        damp: 3,
      });
    },
    unlock: (t) => {
      clasp(t, 0, { force: 0.6, by: 5 });
      clasp(t, 90, { force: 1, by: 0 });
      knock(t, 92, { force: 0.8, by: 2 });
      strain(t, 140, 280, 20, [300, 620], { force: 0.4, pan: 0.1 });
      ["D6", "G6", "B6"].forEach((name, i) =>
        glint(t, 330 + i * 70, name, {
          force: 0.5 + 0.1 * i,
          damp: 1.2,
          pan: -0.3 + 0.3 * i,
        }),
      );
      dust(t, 380, 420, { level: 0.14 });
    },
    celebrate: (t) => {
      // Up a level: the whole harp, the horns, and a chest tipped over.
      ["G4", "B4", "D5", "G5", "A5", "B5", "D6", "G6"].forEach((name, i) =>
        pluck(t, i * 44, name, {
          force: 0.6 + 0.05 * i,
          damp: 1,
          pan: -0.6 + 0.17 * i,
        }),
      );
      for (const [name, pan] of [
        ["G4", -0.3],
        ["D5", 0.3],
        ["B4", 0],
      ])
        horn(t, 350, 760, name, { level: 0.24, pan });
      for (let i = 0; i < 20; i++) {
        const share = (i + t.random()) / 20;
        clink(t, 440 + 700 * share ** 1.3, {
          force: (0.42 - 0.3 * share) * (0.4 + 0.6 * t.random()),
          by: 5 * t.either(),
          damp: 1.6,
          pan: 0.8 * t.either(),
        });
      }
      dust(t, 360, 900, { level: 0.16 });
    },
  },
  hands: {
    notes: "G4 A4 B4 D5 E5 G5 A5 B5 D6 E6 G6 A6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      pluck(t, at, name, { force, damp: 1.2 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      knock(t, at, {
        force: 0.85 * force,
        by: by + 11,
        contact: 0.28,
        damp: 1.8,
        pan,
      }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      knock(t, at, { force: 1.1 * force, by, contact: 1, damp: 1.5, pan });
      return clasp(t, at + 2, { force: 0.35 * force, by, damp: 1.5, pan });
    },
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      swing(t, at, len, way(up, 0.8), {
        level: 0.8 * level,
        peak: up > 0 ? 0.65 : up < 0 ? 0.3 : 0.5,
        pan,
        to,
      }),
  },
  own: {
    // The scroll was worth something.
    coupon: (t) => {
      vellum(t, 0, 120, [
        [0, 1500],
        [1, 3200],
      ]);
      clink(t, 126, { force: 0.7, by: 0, damp: 1.6, pan: -0.15 });
      clink(t, 178, { force: 0.8, by: 4, damp: 1.2, pan: 0.2 });
      glint(t, 184, "D6", { force: 0.6, damp: 1.6 });
    },
    // The whole hall hears it.
    "level-up": (t) => {
      horn(t, 0, 130, "D5", { level: 0.34, pan: -0.15 });
      horn(t, 136, 130, "D5", { level: 0.34, pan: -0.15 });
      horn(t, 272, 460, "A5", { level: 0.42, pan: 0.1 });
      ["D5", "G5", "A5", "D6"].forEach((name, i) =>
        pluck(t, 272 + i * 34, name, {
          force: 0.6,
          damp: 1.1,
          pan: -0.4 + 0.27 * i,
        }),
      );
      dust(t, 300, 420, { level: 0.16, pan: -0.5, to: 0.5 });
    },
  },
};
