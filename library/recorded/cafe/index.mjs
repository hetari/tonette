// A corner table, and the counter behind it. Touches are cups, spoons and
// saucers. What's said is said with a spoon on a few glasses, each filled
// differently, and what takes a while is steam, pouring and beans.
import { pick } from "../pick.mjs";

const spoon = pick("spoon", 8);
const clink = pick("clink", 5);
const cup = pick("cup", 5);
const saucer = pick("saucer", 4);
const tap = pick("tap", 3);
const jar = pick("jar", 5);
const cutlery = pick("cutlery", 3);

const rings = (long) => ({ long, end: long * 0.72 });
const glass = (c, high, at = 0, level = 0, more = {}) =>
  c.note("glass", high, at, level, { ...rings(620), ...more });
/** With a finger on the rim. */
const muted = (c, high, at = 0, level = 0, more = {}) =>
  glass(c, high, at, level, { long: 100, end: 80, dark: 5, ...more });
const glasses = (c, highs, step, level = 0, more = {}, from = 0) =>
  highs.map((high, k) =>
    glass(
      c,
      high,
      from + (Array.isArray(step) ? step[k] : k * step),
      level,
      k === highs.length - 1
        ? { ...rings(700), ...more }
        : { ...rings(300), ...more },
    ),
  );

export const cafe = {
  id: "cafe",
  name: "Café",
  about: "Cups, spoons on glasses, steam and a till. Bright and busy.",
  suits: "food, orders, recipes and loyalty cards",
  kind: "recorded",
  recorded: true,
  edge: -11,
  sounds: {
    hover: (_, i) => [
      [spoon(i), 0, 0, { rate: [0.84, 0.9, 0.78][i], long: 60, end: 45 }],
    ],
    click: (_, i) => [
      [tap(i), 0, 0, { rate: [1, 1.06, 1.1][i], long: 110, end: 80 }],
    ],
    press: (_, i) => [
      [cup(i), 0, 0, { rate: [0.9, 0.86, 0.94][i], long: 110, end: 70 }],
    ],
    release: (_, i) => [
      [
        clink(i),
        0,
        0,
        { rate: [0.92, 0.98, 0.86][i], long: 70, end: 50, dark: 14 },
      ],
    ],
    "double-click": (_, i) => [
      [tap(i), 0, -2, { rate: 1.12, long: 70, end: 45 }],
      [clink(i, 1), [98, 92, 105][i], 0, { long: 120, end: 80 }],
    ],
    "long-press": (c) => [
      ["pour-1", 0, -4, { from: 200, long: 340, end: 60, rate: 1.1 }],
      glass(c, "G5", 350, 0, rings(300)),
    ],

    "toggle-on": (c, i) => [
      [tap(i, 1), 0, -5, { long: 60 }],
      glass(c, "C5", [40, 36, 45][i], 0, rings(260)),
    ],
    "toggle-off": (_, i) => [
      [cup(i, 1), 0, 0, { rate: [1, 1.05, 0.96][i], long: 120, end: 70 }],
      [saucer(i), 34, -8, { rate: 0.84, long: 90, end: 60 }],
    ],
    check: (_, i) => [
      [spoon(i, 3), 0, 0, { rate: 0.94, long: 90, end: 60 }],
      [clink(i), [52, 47, 57][i], -2, { rate: 1.12, long: 120, end: 90 }],
    ],
    uncheck: (_, i) => [
      [
        saucer(i, 1),
        0,
        0,
        { rate: [0.82, 0.78, 0.87][i], long: 150, end: 100 },
      ],
    ],
    select: (c, i) => [
      muted(c, "E5", 0, 0, { long: [90, 82, 98][i] }),
      [tap(i), 0, -5, { long: 60 }],
    ],
    slide: (_, i) => [
      [jar(i), 0, 0, { rate: [1.05, 1.1, 1][i], long: 60, end: 35 }],
    ],
    "step-up": (c, i) => [
      muted(c, "G5", 0, 0, { long: [80, 74, 86][i] }),
      [tap(i), 0, -8, { rate: 1.3, long: 40, end: 25 }],
    ],
    "step-down": (c, i) => [
      muted(c, "C5", 0, 0, { long: [90, 82, 98][i] }),
      [tap(i), 0, -8, { rate: 0.9, long: 40, end: 25 }],
    ],

    key: (_, i) => [
      [tap(i * 2), 0, 0, { rate: [1.4, 1.48, 1.32][i], long: 60, end: 40 }],
    ],
    backspace: (_, i) => [
      [jar(i, 3), 0, 0, { rate: [0.8, 0.84, 0.76][i], long: 90, end: 50 }],
    ],
    enter: (_, i) => [
      ["knock-1", 0, 0, { rate: [1.1, 1.16, 1.05][i], long: 200, end: 130 }],
      [saucer(i), 22, -4, { rate: 0.9, long: 120, end: 80 }],
    ],

    tab: (_, i) => [
      [saucer(i), 0, -1, { rate: 1.08, long: 90, end: 50 }],
      [
        cup(i),
        [88, 82, 95][i],
        -1,
        { rate: 1.06, long: 130, end: 80, pan: 0.08 },
      ],
    ],
    next: (_, i) => [
      [
        "stir-1",
        0,
        0,
        {
          rate: [1.1, 1.16, 1.05][i],
          from: [0, 215, 0][i],
          long: 330,
          end: 140,
        },
      ],
    ],
    back: (_, i) => [
      [cutlery(i), 0, -1, { rate: 0.94, long: 170, end: 100 }],
      [spoon(i, 5), [118, 110, 126][i], -2, { rate: 0.8, long: 140, end: 90 }],
    ],
    // Another cup.
    refresh: (c) => [
      ["pour-2", 0, 0, { rate: 1.05, long: 760, end: 160 }],
      ["cup-2", 800, 0],
      glass(c, "G5", 860, -7, rings(500)),
    ],

    open: (_, i) => [
      ["lid-1", 0, 0, { rate: [1.1, 1.16, 1.05][i], long: 160, end: 90 }],
      [
        ["steam-1", "steam-2", "steam-1"][i],
        30,
        -5,
        { rate: 1.1, from: 60, long: 300, end: 230 },
      ],
    ],
    close: (_, i) => [
      ["lid-2", 0, 0, { rate: [0.92, 0.88, 0.96][i], long: 220, end: 140 }],
    ],
    expand: (_, i) => [
      [cup(i), 0, -2, { rate: 1, long: 60, end: 30 }],
      [saucer(i), 76, -1, { rate: 1.06, long: 80, end: 40 }],
      [clink(i), 146, 0, { rate: 1.05, long: 150, end: 110 }],
    ],
    collapse: (_, i) => [
      [clink(i, 2), 0, -1, { rate: 0.95, long: 60, end: 30 }],
      [saucer(i, 2), 68, 0, { rate: 0.92, long: 80, end: 40 }],
      [cup(i, 3), 140, 0, { rate: 0.85, long: 160, end: 100 }],
    ],
    dialog: (c) => [
      ["saucer-2", 0, -4],
      glass(c, "C5", 90, 0, rings(1100)),
      glass(c, "G5", 94, -3, rings(1100)),
    ],

    lift: (_, i) => [
      ["saucer-4", 0, 0, { rate: [1.24, 1.3, 1.18][i], long: 180, end: 130 }],
      ["spoon-6", 4, -7, { rate: 0.9, long: 90, end: 60 }],
    ],
    drop: (_, i) => [
      [cup(i, 1), 0, 0, { rate: [0.84, 0.88, 0.8][i], long: 190, end: 120 }],
      ["knock-1", 0, -7, { long: 150 }],
    ],
    // A sugar in it, and once around.
    add: () => [
      ["jar-2", 0, -4],
      ["tap-3", 90, -1, { rate: 1.2, long: 130, end: 80 }],
      ["stir-1", 170, 0, { from: 215, rate: 1.05, long: 420, end: 200 }],
    ],
    delete: () => [
      ["bag-1", 0, 0, { long: 480, end: 100 }],
      ["knock-1", 490, 0, { rate: 0.8 }],
      ["bag-2", 510, -10, { long: 280, end: 200 }],
    ],
    copy: (_, i) => [
      [clink(i), 0, -1, { rate: 0.9, long: 100, end: 60, dark: 10 }],
      [
        clink(i),
        [106, 99, 113][i],
        -3,
        { rate: 0.98, long: 140, end: 100, dark: 10, pan: 0.05 },
      ],
    ],
    undo: (_, i) => [
      [saucer(i, 2), 0, -3, { rate: 1.1, long: 70, end: 30 }],
      [
        "stir-1",
        40,
        0,
        { back: true, from: 430, rate: 1.1, long: 200, end: 40, hit: 0 },
      ],
      [saucer(i), 244, 0, { rate: 0.9, long: 160, end: 110 }],
    ],
    // Cheers.
    like: (c, i) => [
      [clink(i, 3), 0, -4, { long: 120, end: 90 }],
      glass(c, "E5", 2, 0, rings(480)),
      glass(c, ["G#5", "B5", "G#5"][i], [14, 11, 34][i], -1, rings(460)),
    ],

    success: (c) => [
      ["cup-1", 0, -4],
      ...glasses(c, ["C5", "E5", "G5"], [90, 190, 330], 0, rings(1000)),
      glass(c, "C6", 336, -5, rings(900)),
    ],
    // It slips, and it isn't the saucer that it lands on.
    error: () => [
      ["spoon-5", 0, -2, { rate: 0.7, long: 120, end: 60 }],
      ["saucer-1", 96, 0, { rate: 0.66, long: 260, end: 140 }],
      ["knock-1", 250, 1, { rate: 0.74 }],
      ["cup-4", 252, -3, { rate: 0.7 }],
    ],
    warning: (c) => [
      ...[0, 92, 184, 276].map((at, k) =>
        muted(c, "D#5", at, k % 2 ? -2 : 0, { long: 100 }),
      ),
      ["steam-2", 0, -9, { long: 260, end: 100 }],
      glass(c, "D#5", 460, 0, rings(500)),
      glass(c, "A5", 464, -3, rings(500)),
    ],
    info: (c) => [
      glass(c, "E5", 0, 0, rings(950)),
      ["tap-2", 0, -6, { long: 80 }],
    ],

    progress: () => [
      ["jar-1", 0, 0],
      ["jar-4", 98, -3, { rate: 1.04 }],
    ],
    // Up at the counter: it's ready.
    complete: () => [
      ["steam-1", 0, -3, { from: 80, long: 330, end: 130 }],
      ["cup-2", 380, -2],
      ["bell-1", 560, 0, { long: 1500, end: 1000 }],
    ],

    notify: () => [
      ["bell-1", 0, -1, { long: 260, end: 100 }],
      ["bell-1", 190, 0, { long: 1300, end: 900 }],
    ],
    send: () => [
      ["cup-3", 0, -3, { rate: 1.1, long: 90 }],
      [
        "steam-1",
        30,
        0,
        { bend: [0.95, 1.3], long: 330, end: 190, pan: [0, 0.12] },
      ],
    ],
    receive: (c) => [
      ["saucer-3", 0, -2, { rate: 1.04, long: 170, end: 90 }],
      ["cup-1", 78, -1, { long: 150 }],
      glass(c, "C5", 150, -1, rings(420)),
    ],

    lock: () => [
      ["jar-1", 0, -3, { rate: 0.86 }],
      ["jar-3", 110, -2, { rate: 0.82 }],
      ["jar-2", 220, -1, { rate: 0.78 }],
      ["lid-2", 330, 0, { rate: 0.82 }],
    ],
    unlock: (c) => [
      ["jar-3", 0, -2],
      ["fizz-1", 90, -1, { rate: 0.8, long: 330, end: 200 }],
      ...glasses(c, ["G4", "D5"], 90, 0, rings(700), 190),
    ],
    // Everyone at the table.
    celebrate: (c) => [
      ["fizz-1", 0, -4, { rate: 0.75, long: 420, end: 260 }],
      ...[130, 196, 250, 318, 396].map((at, k) => [
        clink(k),
        at,
        -2 + (k % 2),
        { rate: 0.94 + 0.05 * k, pan: [-0.12, 0.1, -0.05, 0.12, 0][k] },
      ]),
      ...glasses(
        c,
        ["C5", "E5", "G5", "C6", "E6"],
        [520, 610, 700, 790, 900],
        0,
        rings(1000),
      ),
      glass(c, "G5", 904, -2, rings(900)),
      glass(c, "C5", 904, -3, rings(900)),
      ...[1010, 1090, 1190].map((at, k) => [
        spoon(k),
        at,
        -9,
        { pan: [-0.12, 0.12, 0][k] },
      ]),
    ],

    thinking: (_, i) => [
      [
        "stir-1",
        0,
        0,
        {
          from: [0, 215, 412][i],
          rate: [0.94, 0.9, 0.97][i],
          long: 210,
          end: 120,
          dark: 4,
        },
      ],
    ],
    answer: (c) => [
      ["tap-1", 0, -4],
      glass(c, "G5", 70, -2, rings(200)),
      glass(c, "E5", 180, 0, rings(440)),
    ],
    "answer-done": (c) => [
      glass(c, "E5", 0, -2, rings(240)),
      glass(c, "C5", 130, 0, rings(500)),
      ["cup-1", 134, -6],
    ],
    stop: () => [
      ["knock-1", 0, 0, { rate: 0.94, long: 170 }],
      ["cutlery-3", 0, -8, { rate: 0.8, long: 100 }],
    ],
    suggestion: (c) => [muted(c, "C6", 0, 0, { long: 110, end: 95 })],
    accept: () => [
      ["cup-5", 0, 0, { rate: 1.05, long: 120 }],
      ["clink-2", 74, -2, { rate: 1.06, long: 140, end: 100 }],
    ],

    "mic-on": (c) => [
      ["fizz-1", 0, -2, { rate: 0.95, long: 140, end: 90 }],
      glass(c, "D5", 70, 0, rings(360)),
    ],
    "mic-off": (c) => [
      muted(c, "D5", 0, -2),
      ["lid-2", 82, 0, { rate: 1.05, long: 170 }],
    ],
    ring: (c) => [
      ...glasses(c, ["E5", "G5", "C6", "G5"], 124, 0, rings(340)),
      ...glasses(c, ["E5", "G5", "D6", "G5"], 124, 0, rings(340), 620),
      ...glasses(c, ["C6"], 0, 0, rings(620), 1240),
      ...[0, 620, 1240].map((at, k) => [
        "cup-1",
        at,
        -4,
        { rate: [1, 0.94, 1][k] },
      ]),
    ],
    "call-start": (c) => [
      ["cup-2", 0, -2],
      ["door-1", 40, -9, { long: 500, end: 380 }],
      ...glasses(c, ["G4", "C5", "G5"], [90, 200, 350], 0, rings(900)),
    ],
    "call-end": (c) => [
      glass(c, "G5", 0, -2, rings(200)),
      glass(c, "C5", 130, -1, rings(300)),
      ["saucer-1", 290, -1, { rate: 0.92 }],
      ["cup-1", 420, 0, { rate: 0.86 }],
    ],
    // The bell over the door.
    join: () => [["door-1", 0, 0, { long: 520, end: 380, dark: 7 }]],
    leave: () => [
      ["cup-4", 0, -1, { long: 120 }],
      ["door-1", 90, -2, { rate: 0.84, long: 420, end: 330 }],
    ],

    paid: () => [["till-1", 0, 0, { long: 1700, end: 700 }]],
    declined: () => [
      ["jar-1", 0, -2, { rate: 0.7 }],
      ["jar-2", 120, -2, { rate: 0.66 }],
      ["knock-1", 260, 0, { rate: 0.8 }],
      ["knock-1", 410, 0, { rate: 0.7 }],
    ],
    coupon: (c) => [
      ["bag-1", 0, -3, { rate: 1.3, long: 220, end: 60 }],
      ["tap-2", 236, -3],
      ...glasses(c, ["G5", "B5", "E6"], 72, 0, rings(700), 250),
    ],

    swap: (_, i) => [
      [saucer(i), 0, -1, { rate: 1.2, long: 70, end: 40, pan: -0.1 }],
      [
        saucer(i, 1),
        [66, 60, 73][i],
        0,
        { rate: 1.05, long: 110, end: 70, pan: 0.1 },
      ],
    ],
    snap: () => [
      ["lid-1", 0, 0, { rate: 1.3, long: 90, end: 50 }],
      ["spoon-2", 2, -6, { long: 80 }],
    ],
    refuse: () => [
      ["knock-1", 0, 0, { rate: 1.05, long: 90, end: 50 }],
      ["knock-1", 104, -1, { rate: 0.98, long: 130, end: 80 }],
    ],
    group: () => [
      ["cup-1", 0, -2, { rate: 1.1, long: 80 }],
      ["cup-3", 78, -2, { rate: 1.02, long: 80 }],
      ["cup-5", 152, -1, { rate: 0.94, long: 90 }],
      ["saucer-1", 236, 0, { long: 240, end: 160 }],
    ],
    ungroup: () => [
      ["saucer-3", 0, -1, { long: 90 }],
      ["cup-2", 96, -1, { pan: -0.12, long: 90 }],
      ["cup-4", 176, -1, { pan: 0.12, long: 90 }],
      ["cup-1", 268, 0, { long: 130 }],
    ],
    "zoom-in": (c) =>
      ["C5", "D5", "E5", "G5", "A5"].map((high, k) =>
        glass(
          c,
          high,
          c.faster(0, 200, 5, 0.8)[k],
          -3 + k * 0.7,
          k === 4 ? rings(260) : { long: 80, end: 50 },
        ),
      ),
    "zoom-out": (c) =>
      ["A5", "G5", "E5", "C5"].map((high, k) =>
        glass(
          c,
          high,
          k * 52,
          -k * 0.5,
          k === 3 ? rings(280) : { long: 80, end: 50 },
        ),
      ),
    archive: () => [
      ["bag-2", 0, -2, { rate: 1.1, long: 260, end: 80 }],
      ["knock-1", 262, 0, { rate: 0.88 }],
    ],

    command: (c) => [
      ["knock-1", 0, -2, { rate: 1.2, long: 110 }],
      muted(c, "C5", 2, 0, { long: 160, end: 120 }),
      muted(c, "G5", 4, -3, { long: 160, end: 120 }),
    ],
    found: (c) => [
      ["cutlery-1", 0, -3, { long: 130, end: 80 }],
      ["cutlery-2", 90, -4, { long: 110, end: 60 }],
      glass(c, "A5", 190, 0, rings(460)),
    ],
    "not-found": () => [
      ["cutlery-1", 0, -2, { rate: 0.94, long: 130 }],
      ["cutlery-3", 120, -2, { rate: 0.88, long: 130 }],
      ["cup-4", 270, 0, { rate: 0.74, long: 160 }],
    ],
    filter: () => [
      ["grind-1", 0, 0, { rate: 1.2, long: 280, end: 80 }],
      ["tap-1", 290, -2],
    ],
    sort: () =>
      ["spoon-3", "spoon-5", "spoon-1", "spoon-6"].map((id, k) => [
        id,
        k * 64,
        k === 3 ? 0 : -2,
        {
          rate: 0.8 * 1.08 ** k,
          long: k === 3 ? 170 : 55,
          end: k === 3 ? 120 : 25,
          pan: -0.12 + k * 0.08,
        },
      ]),

    // A glass that fills up, and one that's poured out.
    upload: () => [
      ["pour-1", 0, 0, { from: 200, bend: [0.8, 1.45], long: 430, end: 60 }],
      ["clink-1", 440, -3, { rate: 1.05 }],
    ],
    download: () => [
      ["pour-2", 0, 0, { from: 200, bend: [1.35, 0.85], long: 380, end: 70 }],
      ["cup-2", 400, 0, { rate: 0.92 }],
    ],
    share: (c) => [
      ["clink-4", 0, -2, { long: 110, end: 80 }],
      glass(c, "D5", 96, 0, { ...rings(360), pan: -0.08 }),
      glass(c, "B5", 150, 0, { ...rings(380), pan: 0.08 }),
    ],

    digit: (_, i) => [
      [tap(i, 1), 0, 0, { rate: [0.82, 0.86, 0.78][i], long: 100, end: 60 }],
    ],
    verified: (c) => [
      ["knock-1", 0, -1, { rate: 1.05 }],
      ["cup-3", 150, -4],
      glass(c, "G5", 240, 0, rings(900)),
      glass(c, "C6", 244, -2, rings(900)),
      glass(c, "E5", 248, -3, rings(900)),
    ],
    "not-verified": (c) => [
      ["knock-1", 0, -1, { rate: 0.9, long: 140 }],
      muted(c, "D#5", 160, 0, { long: 200, end: 150 }),
      muted(c, "D5", 160, -1, { long: 200, end: 150 }),
    ],

    // The machine starts, and stops.
    play: () => [
      ["tap-3", 0, -1, { rate: 1.15, long: 110 }],
      ["grind-2", 70, -7, { rate: 1.05, long: 260, end: 190 }],
    ],
    pause: () => [
      ["cup-4", 0, 0, { rate: 0.96, long: 150 }],
      ["grind-2", 0, -12, { long: 70, end: 60 }],
    ],
    record: (c) => [
      ["jar-5", 0, -1, { rate: 0.9 }],
      glass(c, "A4", 106, 0, rings(330)),
    ],
    "record-stop": (c) => [
      glass(c, "A4", 0, -3, { long: 90, end: 40 }),
      ["saucer-3", 90, 0, { rate: 0.9, long: 180, end: 120 }],
    ],
    shutter: () => [
      ["spoon-7", 0, 0, { rate: 0.96, long: 50, end: 25 }],
      ["lid-1", 58, -1, { rate: 1.24, long: 110, end: 70 }],
    ],
    // A kitchen timer would shout. A bell that's hit three times doesn't.
    "time-up": () =>
      [0, 230, 460].map((at, k) => [
        "bell-1",
        at,
        k === 2 ? 0 : -1,
        { rate: 1.06, long: k === 2 ? 1400 : 230, end: k === 2 ? 950 : 90 },
      ]),

    // Someone taps their glass, and wants to say something.
    mention: (c) => [
      ...[0, 104, 208].map((at, k) =>
        glass(
          c,
          "D6",
          at,
          -2 + k,
          k === 2 ? rings(800) : { long: 100, end: 60 },
        ),
      ),
      ["spoon-4", 0, -8],
      ["spoon-4", 104, -8],
      ["spoon-4", 208, -8],
    ],
    reaction: (c) => [
      ["clink-5", 0, 0, { rate: 1.1, long: 90, end: 60 }],
      glass(c, "E6", 20, -1, rings(230)),
    ],
    goal: (c) => [
      ["pour-1", 0, -5, { from: 200, bend: [0.85, 1.4], long: 420, end: 60 }],
      ...glasses(c, ["C5", "G5"], 120, -1, rings(500), 440),
      ["clink-3", 700, -2],
      glass(c, "C5", 700, -1, rings(1200)),
      glass(c, "E5", 706, -1, rings(1200)),
      glass(c, "C6", 712, 0, rings(1200)),
    ],
    "level-up": (c) => [
      ...glasses(
        c,
        ["C5", "D5", "E5", "F#5", "G#5", "A#5", "C6"],
        [0, 104, 202, 294, 380, 460, 540],
        -1,
        rings(1000),
      ),
      ["bell-1", 560, -5, { rate: 1.1, long: 1200, end: 850 }],
    ],
  },
};
