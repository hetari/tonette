import { way } from "../gestures.mjs";
import { bounces, note, rubbed, teeth, walls } from "../studio.mjs";

// A bank's safe, in a room of concrete. Its weight is in what comes late: the
// dial and the tumblers are small and quick, then steel as thick as an arm
// lands, and the whole door answers under it.
const dial = {
  name: "dial",
  hz: 2350,
  modes: [
    [1, 0.7],
    [1.52, 0.5],
    [2.3, 0.4],
    [3.4, 0.22],
  ],
  loss: 0.008,
  held: 230,
  size: 1.5,
  click: 0.5,
};
/** What the dial sits in: more felt than heard. */
const collar = {
  name: "collar",
  hz: 540,
  modes: [
    [1, 0.8],
    [1.7, 0.6],
    [2.9, 0.4],
    [4.4, 0.2],
  ],
  loss: 0.016,
  held: 120,
};
/** A round bar of steel, free at both ends. */
const bolt = {
  name: "bolt",
  hz: 610,
  modes: [
    [1, 0.8],
    [2.76, 0.7],
    [5.4, 0.4],
    [8.93, 0.16],
  ],
  loss: 0.004,
  held: 44,
};
const slab = {
  name: "slab",
  hz: 92,
  modes: [
    [1, 0.7],
    [1.66, 0.9],
    [2.47, 0.8],
    [3.9, 0.6],
    [5.8, 0.42],
    [8.3, 0.28],
    [12.1, 0.14],
  ],
  loss: 0.009,
  held: 13,
};
/** The wheel that draws the bolts: spokes in a ring, so it hums in pairs. */
const wheel = {
  name: "wheel",
  hz: 392,
  modes: [
    [1, 0.9, 1.006],
    [2.41, 0.5, 2.43],
    [4.2, 0.28],
    [6.3, 0.12],
  ],
  loss: 0.0011,
  held: 6,
};
/** Gold is heavy and gives a little, so a bar of it has a short, round note. */
const gold = {
  name: "gold",
  hz: 880,
  modes: [
    [1, 1],
    [2.76, 0.34],
    [5.4, 0.12],
  ],
  loss: 0.0034,
  held: 7,
};
const coin = {
  name: "coin",
  hz: 3500,
  modes: [
    [1, 0.7, 1.012],
    [1.73, 0.4],
    [2.33, 0.3],
    [3.91, 0.12],
  ],
  loss: 0.0008,
  held: 40,
  size: 1.2,
  click: 0.3,
};

const semis = (by) => 2 ** (by / 12);
/** One number of the dial. */
const notch = (t, at, { force = 1, by = 0, pan = 0, deep = 0.4 } = {}) =>
  t
    .strike(dial, {
      at,
      force: force * 0.8,
      contact: 0.08,
      hz: dial.hz * semis(by),
      pan,
    })
    .strike(collar, {
      at: at + 0.7,
      force: force * deep,
      contact: 0.24,
      hz: collar.hz * semis(by / 2),
      pan,
    });
/** A tumbler drops into its gate, somewhere inside. */
const fall = (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(collar, {
      at,
      force,
      contact: 0.42,
      hz: 780 * semis(by),
      damp: 1.3,
      pan,
      send: 0.3,
    })
    .strike(slab, {
      at: at + 1,
      force: force * 0.4,
      contact: 0.9,
      hz: 210 * semis(by / 2),
      damp: 4,
      pan: pan * 0.4,
    });
/** A bolt runs home, and the door takes it. */
const thunk = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, weight = 1, ring = 1 } = options;
  return t
    .strike(bolt, {
      at,
      force: force * 0.75 * ring,
      contact: 0.16,
      hz: bolt.hz * semis(by),
      rattle: 0.3,
      pan,
      send: 0.35,
    })
    .strike(slab, {
      at: at + 1.4,
      force: force * weight,
      contact: 0.8,
      hz: slab.hz * semis(by / 2),
      damp: 1.5,
      pan: pan * 0.4,
      send: 0.4,
    });
};
/** Steel through its guides. */
const slide = (t, at, len, hz, options = {}) => {
  const { level = 0.4, pan = 0, to = pan, peak = 0.6 } = options;
  return t.scrape({
    at,
    len,
    speed: rubbed(hz, 0.8, peak),
    grain: 0.8,
    edge: 0.12,
    level,
    body: bolt,
    sings: 0.8,
    air: 0.4,
    pan,
    to,
    send: 0.35,
  });
};
const spin = (t, at, len, count, speed, options = {}) => {
  const { force = 0.6, by = 0, climb = 0, pan = 0, to = pan } = options;
  teeth(count, len, speed).forEach(({ at: later, fast }, i) => {
    const share = i / Math.max(count - 1, 1);
    notch(t, at + later, {
      force: force * (0.5 + 0.5 * fast),
      by: by + climb * share + 0.3 * t.either(),
      pan: pan + (to - pan) * share,
      deep: 0.25,
    });
  });
  return t;
};
const hum = (t, at, name, { force = 0.6, damp = 1, pan = 0 } = {}) =>
  t.strike(wheel, {
    at,
    force,
    contact: 0.5,
    hz: note(name),
    damp,
    pan,
    send: 0.5,
  });
const bar = (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
  t
    .strike(gold, {
      at,
      force,
      contact: 0.26,
      hz: note(name),
      damp,
      pan,
      send: 0.45,
    })
    .strike(collar, {
      at,
      force: force * 0.3,
      contact: 0.5,
      hz: 420,
      damp: 1.6,
      pan,
    });
/** The door moves the air of the whole room. */
const sigh = (t, at, len, speed, { level = 0.5, thick = 5 } = {}) =>
  t.whoosh({ at, len, speed, thick, q: 0.9, wake: 0.5, level, send: 0.5 });

export const vault = {
  id: "vault",
  name: "Vault",
  about: "A dial, tumblers and a door as thick as an arm. Heavy and sure.",
  suits: "banking, crypto, passwords and anything of value",
  kind: "things",
  room: {
    near: [[1.1, 0.2, -0.2]],
    walls: walls({
      size: [5.4, 7.5, 3.1],
      from: [2.3, 1.2, 1.3],
      ears: [2.9, 2.6, 1.65],
      soft: 0.14,
    }),
    distance: 1.7,
    tail: 1.25,
    bright: 3900,
    level: 0.2,
  },
  sounds: {
    hover: (t) => notch(t, 0, { force: 0.5, by: 4, deep: 0.1 }),
    click: (t) => {
      notch(t, 0, { force: 0.5, by: 1 });
      fall(t, 12, { force: 0.9, by: 3 });
    },
    press: (t) => {
      fall(t, 0, { force: 1, by: -7 });
      notch(t, 1, { force: 0.3, by: -8 });
    },
    release: (t) => {
      notch(t, 0, { force: 0.8, by: 6 });
      t.strike(bolt, { at: 2, force: 0.3, contact: 0.3, hz: 980, damp: 1.4 });
    },
    "double-click": (t) => {
      notch(t, 0, { force: 0.9, by: 0 });
      fall(t, 104, { force: 1, by: 5 });
      notch(t, 104, { force: 0.5, by: 5 });
    },
    "long-press": (t) => {
      spin(
        t,
        0,
        260,
        8,
        [
          [0, 0.3],
          [0.6, 1],
          [1, 0.5],
        ],
        { force: 0.45, by: -3, climb: 5, pan: -0.3, to: 0.2 },
      );
      thunk(t, 286, { force: 0.9, by: 2, weight: 0.8 });
    },
    "toggle-on": (t) => {
      slide(t, 0, 46, [
        [0, 1500],
        [1, 2600],
      ]);
      thunk(t, 48, { force: 0.9, by: 5, weight: 0.4, pan: 0.15 });
    },
    "toggle-off": (t) => {
      notch(t, 0, { force: 0.5, by: 3, pan: 0.15 });
      thunk(t, 54, { force: 0.9, by: -4, weight: 0.6, ring: 1.3, pan: -0.15 });
    },
    check: (t) => {
      notch(t, 0, { force: 0.6, by: -2 });
      bar(t, 46, "E6", { force: 0.7, damp: 5 });
    },
    uncheck: (t) => {
      bar(t, 0, "B5", { force: 0.45, damp: 7 });
      fall(t, 56, { force: 0.9, by: -3 });
    },
    select: (t) => {
      fall(t, 0, { force: 0.8, by: 6 });
      hum(t, 2, "E5", { force: 0.2, damp: 10 });
    },
    slide: (t) => notch(t, 0, { by: 2, deep: 0.3 }),
    "step-up": (t) => {
      notch(t, 0, { force: 0.5, by: 0 });
      notch(t, 30, { by: 7, deep: 0.2 });
    },
    "step-down": (t) => {
      notch(t, 0, { force: 0.5, by: 3 });
      notch(t, 30, { by: -6, deep: 0.7 });
    },
    key: (t) => {
      const by = 0.7 * t.either();
      notch(t, 0, { force: 0.6, by: -5 + by, deep: 1 });
    },
    backspace: (t) => fall(t, 0, { by: -10 }),
    enter: (t) => {
      notch(t, 0, { force: 0.4, by: -4 });
      thunk(t, 14, { force: 1, by: -1, weight: 1 });
    },
    tab: (t) => {
      spin(t, 0, 52, 3, 1, { force: 0.6, by: 2, climb: 3, pan: -0.2, to: 0.2 });
      fall(t, 74, { force: 0.8, by: 2, pan: 0.2 });
    },
    next: (t) => {
      spin(
        t,
        0,
        150,
        6,
        [
          [0, 0.5],
          [0.5, 1],
          [1, 0.45],
        ],
        { force: 0.6, by: 0, climb: 5, pan: -0.55, to: 0.45 },
      );
      fall(t, 176, { force: 0.9, by: 5, pan: 0.45 });
    },
    back: (t) => {
      spin(
        t,
        0,
        150,
        6,
        [
          [0, 0.5],
          [0.5, 1],
          [1, 0.45],
        ],
        { force: 0.6, by: 4, climb: -9, pan: 0.55, to: -0.45 },
      );
      thunk(t, 178, { force: 0.8, by: -2, weight: 0.5, pan: -0.45 });
    },
    refresh: (t) => {
      // All the way round, and past the number it came from.
      spin(
        t,
        0,
        520,
        19,
        [
          [0, 0.25],
          [0.35, 1],
          [1, 0.22],
        ],
        { force: 0.6, by: -3, climb: 6, pan: -0.5, to: 0.5 },
      );
      hum(t, 40, "A4", { force: 0.16, damp: 2 });
      fall(t, 566, { force: 1.1, by: 3 });
      bar(t, 572, "A5", { force: 0.35, damp: 3 });
    },
    open: (t) => {
      thunk(t, 0, { force: 0.5, by: 4, weight: 0.4 });
      slide(
        t,
        14,
        120,
        [
          [0, 700],
          [1, 1700],
        ],
        { level: 0.5 },
      );
      hum(t, 20, "D5", { force: 0.3, damp: 5 });
    },
    close: (t) => {
      slide(
        t,
        0,
        70,
        [
          [0, 1600],
          [1, 800],
        ],
        { level: 0.35 },
      );
      thunk(t, 76, { force: 1.1, by: -4, weight: 1.3, ring: 0.7 });
    },
    expand: (t) => {
      // Drawers of deposit boxes, one after the other.
      [0, 3, 7].forEach((by, i) =>
        thunk(t, i * 46, {
          force: 0.5 + 0.2 * i,
          by: by + 1,
          weight: 0.3,
          pan: -0.3 + 0.3 * i,
        }),
      );
    },
    collapse: (t) => {
      [6, 1, -5].forEach((by, i) =>
        thunk(t, i * 46, {
          force: 0.5 + 0.2 * i,
          by,
          weight: 0.3 + 0.2 * i,
          ring: 1.2,
          pan: 0.3 - 0.3 * i,
        }),
      );
    },
    dialog: (t) => {
      // A knuckle on ten tons.
      for (const [at, force] of [
        [0, 0.8],
        [150, 1],
      ])
        t.strike(slab, {
          at,
          force,
          contact: 0.42,
          hz: 158,
          damp: 0.8,
          send: 0.6,
        });
      hum(t, 150, "E4", { force: 0.4, damp: 1.4 });
    },
    lift: (t) => {
      bar(t, 0, "A5", { force: 0.6, damp: 3.4 });
      slide(
        t,
        4,
        60,
        [
          [0, 900],
          [1, 2100],
        ],
        { level: 0.3 },
      );
    },
    drop: (t) => {
      bar(t, 0, "D5", { force: 1, damp: 2.6 });
      t.strike(slab, { at: 1, force: 0.9, contact: 0.9, hz: 128, damp: 2 });
      bar(t, 92, "D5", { force: 0.28, damp: 5 });
    },
    add: (t) => {
      // One more on the stack.
      bar(t, 0, "E5", { force: 0.7, damp: 3, pan: -0.15 });
      bar(t, 96, "B5", { force: 1, damp: 1.6, pan: 0.1 });
      t.strike(collar, { at: 98, force: 0.6, contact: 0.6, hz: 360 });
    },
    delete: (t) => {
      slide(
        t,
        0,
        170,
        [
          [0, 2100],
          [1, 600],
        ],
        { level: 0.55, pan: 0.25, to: -0.2 },
      );
      thunk(t, 182, { force: 1.2, by: -9, weight: 1.5, ring: 0.6 });
      sigh(
        t,
        170,
        260,
        [
          [0, 9],
          [1, 1.5],
        ],
        { level: 0.35 },
      );
    },
    copy: (t) => {
      bar(t, 0, "G5", { force: 0.8, damp: 4.5, pan: -0.5 });
      bar(t, 84, "G5", { force: 0.9, damp: 3.4, pan: 0.5 });
    },
    undo: (t) => {
      spin(
        t,
        0,
        110,
        5,
        [
          [0, 1],
          [1, 0.3],
        ],
        { force: 0.7, by: 8, climb: -12, pan: 0.4, to: -0.3 },
      );
      t.strike(bolt, {
        at: 132,
        force: 0.7,
        contact: 0.3,
        hz: 480,
        pan: -0.3,
      });
    },
    like: (t) => {
      // Someone flips a coin.
      t.strike(coin, { force: 1, contact: 0.07, hz: 3100, send: 0.45 });
      for (const { at, force } of bounces({ at: 90, gap: 46, count: 3 }))
        t.strike(coin, {
          at,
          force: force * 0.4,
          contact: 0.07,
          hz: 3700,
          damp: 2,
        });
    },
    success: (t) => {
      fall(t, 0, { force: 0.8, by: 2 });
      thunk(t, 84, { force: 0.8, by: 5, weight: 0.8 });
      hum(t, 88, "D5", { force: 0.55, damp: 0.8, pan: -0.2 });
      bar(t, 190, "A5", { force: 0.9, damp: 0.9, pan: 0.15 });
      bar(t, 192, "D6", { force: 0.6, damp: 1.1, pan: 0.25 });
    },
    error: (t) => {
      // The handle stops against the bolts.
      for (const [at, by, force] of [
        [0, -7, 1],
        [132, -10, 1.15],
      ]) {
        thunk(t, at, { force, by, weight: 1.3, ring: 0.8 });
        t.strike(collar, {
          at: at + 8,
          force: 0.9,
          contact: 0.24,
          hz: 465,
          rattle: 0.9,
        });
      }
    },
    warning: (t) => {
      for (const at of [0, 190]) {
        hum(t, at, "A4", { force: 0.9, damp: 3 });
        hum(t, at + 2, "D#5", { force: 0.6, damp: 3 });
        notch(t, at, { force: 0.6, by: -3 });
      }
    },
    info: (t) => {
      hum(t, 0, "E5", { force: 1, damp: 1.6 });
      notch(t, 0, { force: 0.35, by: 3 });
    },
    progress: (t) => {
      t.strike(bolt, { force: 0.6, contact: 0.22, hz: 700, damp: 2.4 });
    },
    complete: (t) => {
      ["D5", "F#5", "A5"].forEach((name, i) => {
        thunk(t, i * 92, {
          force: 0.55 + 0.12 * i,
          by: 3 + i * 2,
          weight: 0.5 + 0.2 * i,
        });
        bar(t, i * 92 + 3, name, { force: 0.6 + 0.15 * i, damp: 1.4 });
      });
      hum(t, 190, "D5", { force: 0.5, damp: 0.9 });
    },
    notify: (t) => {
      bar(t, 0, "D6", { force: 0.9, damp: 1.3, pan: -0.2 });
      bar(t, 138, "A5", { force: 0.8, damp: 1.1, pan: 0.2 });
      fall(t, 0, { force: 0.3, by: 6 });
    },
    send: (t) => {
      notch(t, 0, { force: 0.6, by: 2, pan: -0.3 });
      slide(
        t,
        4,
        130,
        [
          [0, 900],
          [1, 3000],
        ],
        { level: 0.5, pan: -0.4, to: 0.65, peak: 0.8 },
      );
      t.strike(bolt, { at: 140, force: 0.5, contact: 0.2, hz: 920, pan: 0.6 });
    },
    receive: (t) => {
      slide(
        t,
        0,
        100,
        [
          [0, 2400],
          [1, 900],
        ],
        { level: 0.4, pan: -0.6, to: 0, peak: 0.3 },
      );
      bar(t, 104, "F#5", { force: 0.8, damp: 3 });
      fall(t, 104, { force: 0.6, by: -4 });
    },
    lock: (t) => {
      // The door shuts, four bolts go home, and the dial is spun away.
      sigh(
        t,
        0,
        170,
        [
          [0, 2],
          [1, 12],
        ],
        { level: 0.4 },
      );
      t.strike(slab, { at: 160, force: 0.8, contact: 0.5, hz: 128, send: 0.6 });
      [0, 1, 2, 3].forEach((i) =>
        thunk(t, 300 + i * 74, {
          force: 0.7 + 0.13 * i,
          by: 2 - i * 2,
          weight: 0.45,
          ring: 1.3,
          pan: [-0.35, 0.35, -0.2, 0.2][i],
        }),
      );
      spin(
        t,
        640,
        420,
        12,
        [
          [0, 1],
          [1, 0.12],
        ],
        { force: 0.45, by: 3, climb: -5 },
      );
    },
    unlock: (t) => {
      // The last number, the tumblers line up, and the wheel comes round.
      spin(t, 0, 130, 4, 1, { force: 0.6, by: -2, climb: 3 });
      fall(t, 176, { force: 1.1, by: 4 });
      slide(
        t,
        280,
        190,
        [
          [0, 700],
          [1, 1900],
        ],
        { level: 0.5 },
      );
      thunk(t, 474, { force: 1, by: 4, weight: 1 });
      hum(t, 300, "A4", { force: 0.4, damp: 0.7, pan: -0.2 });
      hum(t, 476, "D5", { force: 0.7, damp: 0.6, pan: 0.2 });
      sigh(
        t,
        500,
        480,
        [
          [0, 7],
          [0.3, 9],
          [1, 2],
        ],
        { level: 0.35 },
      );
    },
    celebrate: (t) => {
      thunk(t, 0, { force: 0.8, by: 5, weight: 0.9 });
      ["D5", "A5", "D6", "F#6"].forEach((name, i) =>
        bar(t, 40 + i * 92, name, {
          force: 0.8 + 0.06 * i,
          damp: 0.9,
          pan: i % 2 ? 0.3 : -0.3,
        }),
      );
      // And all the coins at once.
      for (let i = 0; i < 26; i++) {
        const share = (i + t.random()) / 26;
        t.strike(coin, {
          at: 330 + 780 * share ** 1.35,
          force: (0.45 - 0.33 * share) * (0.4 + 0.6 * t.random()),
          contact: 0.07,
          hz: coin.hz * (0.82 + 0.4 * t.random()),
          damp: 1.2,
          pan: 0.8 * t.either(),
          send: 0.4,
        });
      }
    },
  },
  hands: {
    notes: "D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6 E6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      bar(t, at, name, { force, damp: 1.2 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      notch(t, at, { force: 0.9 * force, by, pan, deep: 0.6 }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      thunk(t, at, { force, by, pan }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      slide(t, at, len, way(up, 0.8), { level: 0.42 * level, pan, to }),
  },
  own: {
    // Coins on the counter, and a bar in return.
    paid: (t) => {
      for (const [at, by, pan] of [
        [0, 0, -0.3],
        [64, 3, 0],
        [112, 1, 0.25],
      ])
        t.strike(coin, {
          at,
          force: 0.8,
          contact: 0.07,
          hz: 3000 * semis(by),
          damp: 1.6,
          pan,
          send: 0.4,
        });
      thunk(t, 206, { force: 0.5, by: 6, weight: 0.6 });
      bar(t, 208, "D5", { force: 0.8, damp: 1, pan: -0.2 });
      bar(t, 214, "A5", { force: 0.8, damp: 1, pan: 0.2 });
      hum(t, 210, "D5", { force: 0.3, damp: 0.9 });
    },
  },
};
