import { pace } from "../gestures.mjs";
import { note, teeth, walls } from "../studio.mjs";

// The ironwork of a door. What makes a lock sound right is order, more than
// tone: metal slides, a spring lets go, a tongue lands in its plate, and last
// the wood it's all screwed to answers, low and slow. Leave one out and it's
// only a click.
const tongue = {
  name: "tongue",
  hz: 1760,
  modes: [
    [1, 0.7],
    [1.47, 0.6],
    [2.21, 0.5],
    [3.36, 0.34],
    [4.9, 0.18],
  ],
  loss: 0.009,
  held: 190,
  size: 1.6,
  click: 0.5,
};
const plate = {
  name: "plate",
  hz: 690,
  modes: [
    [1, 0.8],
    [1.58, 0.7],
    [2.36, 0.6],
    [3.8, 0.35],
    [5.6, 0.2],
  ],
  loss: 0.013,
  held: 95,
};
const door = {
  name: "door",
  hz: 118,
  modes: [
    [1, 0.8],
    [1.61, 0.9],
    [2.34, 0.8],
    [3.42, 0.6],
    [5.1, 0.36],
    [7.6, 0.18],
  ],
  loss: 0.034,
  held: 34,
};
const spring = {
  name: "spring",
  hz: 330,
  modes: [
    [1, 0.4],
    [2.1, 0.5],
    [3.3, 0.5],
    [4.6, 0.4],
    [6.1, 0.3],
    [7.9, 0.2],
  ],
  loss: 0.0035,
  held: 42,
};
const key = {
  name: "key",
  hz: 3100,
  modes: [
    [1, 0.6, 1.02],
    [1.38, 0.45],
    [1.93, 0.3],
  ],
  loss: 0.0016,
  held: 52,
  size: 1,
  click: 0.35,
};
/** The bell over a shop's door. */
const bell = {
  name: "bell",
  hz: 1175,
  modes: [
    [0.5, 0.18],
    [1, 1, 1.004],
    [1.2, 0.34],
    [1.5, 0.22],
    [2, 0.5, 2.01],
    [2.66, 0.22],
    [4.1, 0.1],
  ],
  loss: 0.0007,
  held: 3.4,
};

const clack = (
  t,
  at,
  { force = 1, by = 0, pan = 0, wood = 0.6, metal = 1 } = {},
) => {
  const up = 2 ** (by / 12);
  return t
    .strike(tongue, {
      at,
      force: force * 0.7 * metal,
      contact: 0.1,
      hz: tongue.hz * up,
      rattle: 0.35,
      pan,
    })
    .strike(plate, {
      at: at + 1.2,
      force: force * 0.8 * metal,
      contact: 0.2,
      hz: plate.hz * up,
      pan,
    })
    .strike(door, {
      at: at + 1.6,
      force: force * wood,
      contact: 1.4,
      hz: door.hz * up ** 0.5,
      pan: pan * 0.4,
    });
};
/** Only the catch: small, near, dry. */
const tick = (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(tongue, {
      at,
      force: force * 0.8,
      contact: 0.08,
      hz: tongue.hz * 2 ** ((by + 3) / 12),
      damp: 1.6,
      pan,
    })
    .strike(plate, {
      at: at + 0.6,
      force: force * 0.35,
      contact: 0.16,
      hz: plate.hz * 2 ** ((by + 5) / 12),
      damp: 1.6,
      pan,
    });
/** A bolt drawn through its guides. */
const draw = (
  t,
  at,
  len,
  speed,
  { level = 0.4, pan = 0, to = pan, by = 0 } = {},
) =>
  t.scrape({
    at,
    len,
    speed,
    grain: 0.7,
    edge: 0.15,
    level,
    body: plate,
    hz: plate.hz * 2 ** (by / 12),
    sings: 0.9,
    air: 0.35,
    pan,
    to,
  });
const twang = (t, at, { force = 0.4, by = 0, pan = 0 } = {}) =>
  t.strike(spring, {
    at,
    force,
    contact: 0.2,
    hz: spring.hz * 2 ** (by / 12),
    bend: 1.4,
    bendFor: 26,
    pan,
  });
/** Dry hinges stick and slip. */
const creak = (t, at, len, count, speed, { force = 0.3, by = 0 } = {}) =>
  teeth(count, len, speed).forEach(({ at: later, fast }) =>
    t.strike(door, {
      at: at + later + 1.5 * t.either(),
      force: force * (0.6 + 0.4 * t.random()),
      contact: 0.24,
      hz: door.hz * 4.4 * (0.85 + 0.3 * fast) * 2 ** (by / 12),
      damp: 2.6,
    }),
  );
const jingle = (t, at, len, count, { force = 0.4, pan = 0, to = pan } = {}) => {
  for (let i = 0; i < count; i++) {
    const share = (i + 0.7 * t.random()) / count;
    t.strike(key, {
      at: at + len * share,
      force: force * (0.35 + 0.65 * t.random()),
      contact: 0.07,
      hz: key.hz * [1, 1.13, 0.84][i % 3],
      pan: pan + (to - pan) * share + 0.2 * t.either(),
    });
  }
  return t;
};
const ding = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t.strike(bell, {
    at,
    force,
    contact: 0.18,
    hz: note(name),
    damp,
    pan,
    send: 0.45,
  });

export const latch = {
  id: "latch",
  name: "Latch",
  about: "Catches, bolts and keys, and the bell over a shop door. Solid.",
  suits: "security, banking, smart homes and admin tools",
  kind: "things",
  room: {
    near: [[0.7, 0.26, 0.2]],
    walls: walls({
      size: [1.9, 5, 2.6],
      from: [0.4, 1.4, 1.05],
      ears: [0.9, 2, 1.6],
      soft: 0.3,
    }),
    distance: 2.4,
    tail: 0.5,
    bright: 4800,
    level: 0.14,
  },
  sounds: {
    hover: (t) => tick(t, 0, { force: 0.5, by: 5 }),
    click: (t) => {
      tick(t, 0, { force: 0.45, by: 2 });
      clack(t, 15, { force: 0.9, wood: 0.35, by: 2 });
    },
    press: (t) => {
      tick(t, 0, { force: 0.5, by: -5 });
      t.strike(door, { at: 2, force: 0.8, contact: 0.9, hz: 185, damp: 1.6 });
    },
    release: (t) => {
      tick(t, 0, { by: 4 });
      twang(t, 1, { force: 0.3, by: 7 });
    },
    "double-click": (t) => {
      clack(t, 0, { force: 0.8, wood: 0.3, by: 1 });
      clack(t, 98, { wood: 0.35, by: 3 });
    },
    "long-press": (t) => {
      draw(t, 0, 210, [
        [0, 0.05],
        [0.8, 0.3],
        [1, 0.12],
      ]);
      twang(t, 212, { force: 0.3 });
      clack(t, 236, { force: 1, by: 2 });
    },
    "toggle-on": (t) => {
      tick(t, 0, { force: 0.6, by: 0, pan: -0.15 });
      clack(t, 58, { by: 5, wood: 0.35, pan: 0.15 });
      twang(t, 60, { force: 0.16, by: 12 });
    },
    "toggle-off": (t) => {
      tick(t, 0, { force: 0.6, by: 4, pan: 0.15 });
      clack(t, 60, { by: -5, wood: 0.9, pan: -0.15 });
    },
    check: (t) => {
      tick(t, 0, { force: 0.6, by: 2 });
      tick(t, 52, { by: 9 });
      ding(t, 53, "A6", { force: 0.2, damp: 9 });
    },
    uncheck: (t) => {
      tick(t, 0, { force: 0.6, by: 7 });
      clack(t, 60, { force: 0.8, by: -2, wood: 0.5, metal: 0.7 });
    },
    select: (t) => {
      tick(t, 0, { by: 1 });
      t.strike(plate, { at: 2, force: 0.5, contact: 0.3, damp: 1.4 });
    },
    slide: (t) => tick(t, 0, { by: 8 }),
    "step-up": (t) => {
      tick(t, 0, { force: 0.4, by: 2 });
      tick(t, 26, { by: 10 });
    },
    "step-down": (t) => {
      tick(t, 0, { force: 0.4, by: 5 });
      tick(t, 26, { by: -4 });
    },
    key: (t) => {
      tick(t, 0, { by: -1 + 0.6 * t.either() });
      t.strike(door, { force: 0.3, contact: 0.8, hz: 210, damp: 2 });
    },
    backspace: (t) => {
      tick(t, 0, { force: 0.5, by: -7 });
      t.strike(door, { at: 7, force: 0.7, contact: 1, hz: 150, damp: 2 });
    },
    enter: (t) => {
      tick(t, 0, { force: 0.5 });
      clack(t, 13, { force: 1.1, by: -3, wood: 1.2 });
    },
    tab: (t) => {
      draw(
        t,
        0,
        44,
        [
          [0, 0.2],
          [1, 0.6],
        ],
        { level: 0.3 },
      );
      clack(t, 42, { force: 0.8, by: 0, wood: 0.5 });
    },
    next: (t) => {
      draw(
        t,
        0,
        120,
        [
          [0, 0.15],
          [0.7, 0.8],
          [1, 0.6],
        ],
        { pan: -0.5, to: 0.4, by: 3 },
      );
      clack(t, 120, { by: 3, pan: 0.4, wood: 0.5 });
    },
    back: (t) => {
      draw(
        t,
        0,
        120,
        [
          [0, 0.7],
          [0.3, 0.6],
          [1, 0.15],
        ],
        { pan: 0.5, to: -0.4, by: -2 },
      );
      clack(t, 120, { by: -3, pan: -0.4, wood: 0.7 });
    },
    refresh: (t) => {
      // The key goes once round.
      jingle(t, 0, 90, 4, { force: 0.3 });
      teeth(6, 260, [
        [0, 0.6],
        [0.6, 1],
        [1, 0.7],
      ]).forEach(({ at }, i) =>
        tick(t, 90 + at, {
          force: 0.5 + 0.06 * i,
          by: i,
          pan: -0.4 + 0.16 * i,
        }),
      );
      clack(t, 392, { force: 1, by: 2 });
      ding(t, 396, "D6", { force: 0.25, damp: 4 });
    },
    open: (t) => {
      tick(t, 0, { force: 0.7 });
      creak(t, 24, 90, 9, [
        [0, 0.4],
        [1, 1],
      ]);
      twang(t, 6, { force: 0.24, by: 5 });
    },
    close: (t) => {
      creak(
        t,
        0,
        40,
        4,
        [
          [0, 1],
          [1, 0.6],
        ],
        { force: 0.2 },
      );
      clack(t, 56, { force: 1.1, by: -2, wood: 1.1 });
    },
    expand: (t) => {
      tick(t, 0, { force: 0.5, by: -2, pan: -0.2 });
      tick(t, 40, { force: 0.7, by: 3 });
      clack(t, 80, { force: 0.8, by: 6, wood: 0.25, pan: 0.2 });
    },
    collapse: (t) => {
      tick(t, 0, { force: 0.5, by: 6, pan: 0.2 });
      tick(t, 38, { force: 0.7, by: 1 });
      clack(t, 76, { force: 0.9, by: -4, wood: 0.8, pan: -0.2 });
    },
    dialog: (t) => {
      // Someone's at the door.
      for (const [at, force] of [
        [0, 0.85],
        [128, 1],
      ])
        t.strike(door, { at, force, contact: 0.7, hz: 150 }).strike(door, {
          at,
          force: force * 0.35,
          contact: 0.3,
          hz: 330,
          damp: 1.6,
        });
    },
    lift: (t) => {
      tick(t, 0, { force: 0.6, by: 0 });
      twang(t, 4, { force: 0.5, by: 9 });
    },
    drop: (t) => {
      clack(t, 0, { force: 1.1, by: -4, wood: 1.2 });
      clack(t, 82, { force: 0.34, by: -2, wood: 0.8 });
      tick(t, 124, { force: 0.14 });
    },
    add: (t) => {
      // A coin in the slot.
      t.strike(key, { force: 0.6, contact: 0.07, hz: 2600 });
      draw(
        t,
        24,
        60,
        [
          [0, 0.5],
          [1, 0.3],
        ],
        { level: 0.22 },
      );
      clack(t, 92, { force: 0.7, by: 1, wood: 0.5 });
      ding(t, 96, "F#6", { force: 0.4, damp: 4 });
    },
    delete: (t) => {
      draw(
        t,
        0,
        150,
        [
          [0, 0.6],
          [0.7, 0.5],
          [1, 0.2],
        ],
        { by: -4, level: 0.5, pan: 0.2, to: -0.2 },
      );
      clack(t, 158, { force: 1.2, by: -7, wood: 1.5, pan: -0.15 });
      clack(t, 236, { force: 0.3, by: -5, wood: 0.6, pan: -0.15 });
    },
    copy: (t) => {
      clack(t, 0, { force: 0.85, by: 1, wood: 0.35, pan: -0.45 });
      clack(t, 78, { by: 1, wood: 0.4, pan: 0.45 });
    },
    undo: (t) => {
      draw(
        t,
        0,
        84,
        [
          [0, 0.7],
          [1, 0.12],
        ],
        { pan: 0.4, to: -0.3, by: -1 },
      );
      tick(t, 86, { by: -3, pan: -0.3 });
      twang(t, 88, { force: 0.25, by: -5, pan: -0.3 });
    },
    like: (t) => {
      tick(t, 0, { force: 0.5 });
      ding(t, 36, "D7", { force: 0.9, damp: 5 });
    },
    success: (t) => {
      clack(t, 0, { force: 0.8, by: 0, wood: 0.6 });
      ding(t, 70, "D6", { force: 0.7, damp: 3, pan: -0.15 });
      ding(t, 160, "A6", { force: 0.9, damp: 2, pan: 0.15 });
    },
    error: (t) => {
      // The handle goes down, and nothing gives.
      for (const [at, by] of [
        [0, -5],
        [118, -8],
      ]) {
        clack(t, at, { force: 1, by, wood: 1.4 });
        t.strike(plate, {
          at: at + 9,
          force: 0.6,
          contact: 0.2,
          hz: 420,
          rattle: 0.8,
        });
      }
    },
    warning: (t) => {
      for (const at of [0, 172]) {
        ding(t, at, "B5", { force: 0.7, damp: 4 });
        ding(t, at + 5, "E6", { force: 0.55, damp: 4 });
        tick(t, at, { force: 0.5 });
      }
    },
    info: (t) => ding(t, 0, "F#6", { damp: 2.6 }),
    progress: (t) => tick(t, 0, { force: 0.8, by: -9 }),
    complete: (t) => {
      clack(t, 0, { force: 0.9, by: -2, wood: 1 });
      ding(t, 126, "A5", { force: 0.7, damp: 1.7, pan: -0.15 });
      ding(t, 134, "D6", { force: 0.85, damp: 1.7, pan: 0.15 });
    },
    notify: (t) => {
      // The door meets the bell, twice.
      ding(t, 0, "D6", { force: 0.85, damp: 2.4, pan: -0.15 });
      ding(t, 112, "D6", { force: 0.5, damp: 3 });
      ding(t, 190, "A6", { force: 0.7, damp: 2, pan: 0.15 });
      tick(t, 0, { force: 0.3 });
    },
    send: (t) => {
      // Through the letterbox.
      twang(t, 0, { force: 0.35, by: 4, pan: -0.2 });
      draw(
        t,
        4,
        96,
        [
          [0, 0.3],
          [1, 1.2],
        ],
        { pan: -0.3, to: 0.6, by: 5, level: 0.35 },
      );
      clack(t, 104, { force: 0.7, by: 6, wood: 0.3, pan: 0.55 });
    },
    receive: (t) => {
      clack(t, 0, { force: 0.7, by: 4, wood: 0.4, pan: -0.45 });
      t.strike(door, { at: 92, force: 0.8, contact: 1.8, hz: 170, damp: 1.8 });
      ding(t, 94, "A5", { force: 0.25, damp: 5 });
    },
    lock: (t) => {
      jingle(t, 0, 60, 3, { force: 0.25 });
      tick(t, 74, { force: 0.6, by: 2 });
      draw(
        t,
        80,
        74,
        [
          [0, 0.3],
          [1, 0.6],
        ],
        { level: 0.4, by: -2 },
      );
      clack(t, 158, { force: 1.3, by: -5, wood: 1.4 });
    },
    unlock: (t) => {
      tick(t, 0, { force: 0.6, by: -2 });
      draw(
        t,
        8,
        76,
        [
          [0, 0.6],
          [1, 0.3],
        ],
        { level: 0.4, by: 2 },
      );
      clack(t, 90, { force: 1, by: 3, wood: 0.8 });
      twang(t, 92, { force: 0.22, by: 9 });
      ding(t, 186, "A6", { force: 0.55, damp: 2.6 });
    },
    celebrate: (t) => {
      clack(t, 0, { force: 0.8, by: 2, wood: 0.7 });
      ["D6", "F#6", "A6", "D6", "A6", "D7"].forEach((name, i) =>
        ding(t, 60 + i * 78, name, {
          force: 0.6 + 0.05 * i,
          damp: 2.4 - 0.22 * i,
          pan: i % 2 ? 0.3 : -0.3,
        }),
      );
      jingle(t, 80, 420, 14, { force: 0.22, pan: -0.5, to: 0.5 });
    },
  },
  hands: {
    notes: "D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 E7",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      ding(t, at, name, { force: 0.8 * force, damp: 2.2 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      tick(t, at, { force: 0.9 * force, by, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      clack(t, at, { force, by: by - 2, pan, wood: 1.1 }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      draw(t, at, len, pace(up), {
        level: 0.42 * level,
        by: 2 + 4 * up,
        pan,
        to,
      }),
  },
  own: {
    // The right key, and the shop's bell.
    verified: (t) => {
      jingle(t, 0, 130, 5, { force: 0.4, pan: -0.3, to: 0.1 });
      clack(t, 170, { force: 0.9, by: 3, wood: 0.5 });
      ding(t, 214, "D6", { force: 0.7, damp: 3, pan: -0.1 });
      ding(t, 296, "A6", { force: 0.85, damp: 2, pan: 0.15 });
    },
  },
};
