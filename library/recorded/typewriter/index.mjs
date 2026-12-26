// A writer's desk. What's pressed is a key, what's said is the bell at the end
// of a line, and what goes wrong is two keys that jam. It counts, it never
// sings: what tells two moments apart is their rhythm.
import { pick } from "../pick.mjs";

const key = pick("key", 9);
const light = pick("light", 9);
const hard = pick("hard", 5);
const clack = pick("clack", 4);
const notch = pick("notch", 4);
const staple = pick("staple", 8);
const page = pick("page", 4);
const pencil = pick("pencil", 4);
const tap = pick("tap", 3);

/** Keys in a row, at a typist's uneven pace. */
const typed = (c, ats, level = 0, more = {}) =>
  ats.map((at, k) => [
    key(k * 2 + Math.floor(c.random() * 3)),
    at + (k ? 14 * (c.random() - 0.5) : 0),
    level + 2 * (c.random() - 0.5),
    { pan: 0.16 * (c.random() - 0.5), ...more },
  ]);
/** The roller turned from notch to notch. */
const turned = (ats, level = 0, more = {}) =>
  ats.map((at, k) => [
    notch(k),
    at,
    level,
    { ...more, rate: (more.rate ?? 1) * (more.up ?? 1) ** k },
  ]);

export const typewriter = {
  id: "typewriter",
  name: "Typewriter",
  about: "Keys, a carriage and the bell at the end of a line. Brisk and exact.",
  suits: "writing apps, notes and newsletters",
  kind: "recorded",
  recorded: true,
  edge: -11,
  sounds: {
    hover: (_, i) => [[tap(i), 0]],
    click: (_, i) => [[key(i), 0]],
    press: (_, i) => [
      [
        ["space-1", "space-3", "space-1"][i],
        0,
        0,
        { rate: [1, 1, 0.94][i], long: 150 },
      ],
    ],
    release: (_, i) => [
      [
        ["space-3", "space-1", "space-3"][i],
        0,
        0,
        { rate: [1.26, 1.32, 1.2][i], long: 90 },
      ],
    ],
    "double-click": (_, i) => [
      [key(i, 2), 0, -1],
      [key(i, 5), [96, 104, 90][i], 0],
    ],
    "long-press": () => [
      ["space-1", 0, -4, { long: 120 }],
      ["catch-1", 300, 0],
    ],

    "toggle-on": (_, i) => [
      [
        ["lever-1", "lever-2", "lever-1"][i],
        0,
        0,
        { rate: [1.06, 1.06, 1.12][i], long: 260 },
      ],
    ],
    "toggle-off": (_, i) => [
      ["catch-1", 0, 0, { rate: [0.92, 0.96, 0.88][i], long: 110 }],
      [notch(i), 62, -8, { rate: 0.8 }],
    ],
    check: (_, i) => [
      [["tap-1", "tap-2", "tap-3"][i], 0, -3],
      [pencil(i), 26, 0, { rate: 1.5, long: 170, end: 90 }],
    ],
    uncheck: (_, i) => [
      [
        pencil(i, 1),
        0,
        0,
        {
          from: 60,
          bend: [1.15, 0.82],
          long: [170, 158, 184][i],
          end: 90,
          hit: 0,
        },
      ],
      [notch(i), 0, -5, { rate: 0.8 }],
    ],
    select: (_, i) => [
      [light(i), 0, 0],
      [notch(i), 34, -6, { rate: 1.2 }],
    ],
    slide: (_, i) => [[notch(i), 0, 0]],
    "step-up": (_, i) => [
      [notch(i), 0, 0, { rate: 1.34 }],
      [light(i), 4, -9],
    ],
    "step-down": (_, i) => [
      [notch(i, 1), 0, 0, { rate: [0.68, 0.7, 0.74][i] }],
      [clack(i), 0, -5, { rate: 0.9, long: 60, end: 34 }],
    ],

    key: (_, i) => [[light(i * 2), 0]],
    backspace: (_, i) => [
      [light(i, 6), 0, -3, { rate: 0.86 }],
      [notch(i, 2), 48, 0, { rate: 0.9 }],
    ],
    enter: (_, i) => [
      ["lever-2", 0, -4, { long: 90 }],
      ...turned([74, 118, 160], -5),
      ["home-1", 232 + i * 9, 0, { rate: [1, 0.97, 1.03][i], long: 300 }],
    ],

    tab: (_, i) => [
      ["lever-1", 0, -5, { long: 60 }],
      [
        "carriage-1",
        40,
        -2,
        { from: [40, 160, 90][i], rate: 1.25, long: 150, end: 30 },
      ],
      ["catch-1", 200, 0, { long: 120 }],
    ],
    next: (_, i) => [
      [page(i), 0, 0, { rate: 1.25, long: 330, end: 150, pan: [0.25, -0.2] }],
    ],
    back: (_, i) => [
      [
        page(i, 2),
        0,
        0,
        { rate: 1.08, long: 340, end: 150, pan: [-0.1, 0.08] },
      ],
    ],
    refresh: () => [
      ["roll-1", 0, 0, { from: 120, long: 760, end: 60, pan: [-0.1, 0.1] }],
      ["catch-1", 800, 1],
      ["space-3", 960, -4],
    ],

    open: (_, i) => [
      [page(i), 0, 0, { rate: 1.12, long: 260, end: 120 }],
      [light(i), 176, -5],
    ],
    close: (_, i) => [
      [page(i, 1), 0, -5, { rate: 1.3, long: 150, end: 70 }],
      ["cards-1", 118, 0, { rate: [1, 0.95, 1.05][i], long: 170 }],
    ],
    expand: (_, i) =>
      turned(
        [0, 62, 118, 168].map((at) => at * [1, 0.94, 1.06][i]),
        0,
        { up: 1.09 },
      ),
    collapse: (_, i) =>
      turned(
        [0, 50, 108].map((at) => at * [1, 1.06, 0.94][i]),
        0,
        { rate: 1.16, up: 0.9 },
      ),
    dialog: () => [
      ["space-1", 0, -6],
      ["bell-2", 90, 0, { long: 900, end: 500 }],
    ],

    lift: (_, i) => [[page(i, 3), 0, 0, { rate: 1.42, long: 190, end: 110 }]],
    drop: (_, i) => [
      ["cards-1", 0, 0, { rate: [0.86, 0.9, 0.82][i], long: 190 }],
      ["punch-2", 6, -7],
    ],
    add: () => [
      [staple(1), 0, 0],
      [staple(4), 128, -5, { rate: 0.92 }],
    ],
    delete: () => [
      ["tear-1", 0, 0, { rate: 1.1, long: 420, end: 90 }],
      ["crumple-1", 430, -3, { long: 520, end: 240 }],
    ],
    copy: (_, i) => [
      [key(i, 3), 0, -2],
      [clack(i), 92, -3, { rate: 1.06, pan: 0.2 }],
      [page(i), 110, -11, { rate: 1.5, long: 170, end: 90 }],
    ],
    undo: () => [
      [
        "carriage-1",
        0,
        0,
        { rate: 0.92, long: 380, end: 50, pan: [0.25, -0.25] },
      ],
      ["catch-1", 392, -1],
    ],
    like: (_, i) => [
      [light(i, 4), 0, -6],
      ["bell-3", 62, 0, { rate: [1, 1.06, 0.95][i], long: 420, end: 300 }],
    ],

    success: (c) => [
      ...typed(c, [0, 104], -4),
      ["bell-1", 224, 0, { long: 1050, end: 600 }],
    ],
    error: () => [
      [hard(0), 0, 0],
      [hard(3), 26, 0, { rate: 0.82 }],
      [clack(3), 44, -2, { rate: 0.7 }],
      ["punch-1", 178, 1, { rate: 0.78 }],
    ],
    warning: () => [
      [hard(1), 0, 0],
      ["bell-2", 150, -1, { rate: 0.9, long: 130, end: 40 }],
      ["bell-2", 330, 1, { rate: 0.9, long: 620, end: 400 }],
    ],
    info: () => [
      ["tap-2", 0, -8],
      ["bell-3", 46, 0, { rate: 0.84, long: 900, end: 640 }],
    ],

    progress: (_, i) => [
      [notch(i), 0, 0, { rate: 1.05 }],
      [notch(i, 2), 58, -7, { rate: 1.1 }],
    ],
    complete: () => [
      ["lever-1", 0, -6, { long: 90 }],
      [
        "carriage-1",
        70,
        -2,
        { rate: 1.1, long: 420, end: 30, pan: [0.4, -0.4] },
      ],
      ["home-1", 500, 1],
      ["bell-1", 640, 0, { long: 1150, end: 700 }],
    ],

    notify: () => [["desk-bell-1", 0, 0, { long: 1500, end: 1000 }]],
    send: () => [
      [
        "sheet-1",
        0,
        -2,
        { from: 210, rate: 1.2, long: 300, end: 110, pan: [-0.1, 0.25] },
      ],
      ["space-3", 268, 0, { pan: 0.2 }],
    ],
    receive: () => [
      [
        "roll-1",
        0,
        -1,
        { from: 700, rate: 1.1, long: 230, end: 40, pan: [0.3, 0] },
      ],
      ["catch-1", 236, 0],
      ["bell-3", 262, -8, { rate: 0.94, long: 300, end: 220 }],
    ],

    lock: () => [
      ["lever-2", 0, -2, { rate: 0.9 }],
      ["drawer-1", 210, 1, { rate: 1.1 }],
      ["catch-1", 330, -3, { rate: 0.85 }],
    ],
    unlock: () => [
      ["catch-1", 0, -2, { rate: 1.1 }],
      ["lever-1", 104, 0, { rate: 1.12 }],
      ["bell-3", 250, -4, { rate: 1, long: 620, end: 420 }],
    ],
    celebrate: (c) => [
      ...typed(c, c.faster(0, 560, 8, 0.8), -3),
      ["bell-1", 660, 0, { long: 700, end: 380 }],
      [
        "carriage-1",
        860,
        -7,
        { rate: 1.2, long: 330, end: 30, pan: [0.4, -0.4] },
      ],
      ["home-1", 1210, -1],
      ["bell-1", 1330, 1, { rate: 1.12, long: 860, end: 600 }],
    ],

    thinking: (_, i) => [
      [light(i * 3, 1), 0, 0, { dark: 5 }],
      [light(i * 3, 5), [122, 98, 146][i], -3, { dark: 5 }],
    ],
    answer: (c) => typed(c, [0, 84, 152, 236], -1),
    "answer-done": (c) => [
      ...typed(c, [0], -2),
      ["space-3", 116, 0],
      ["roll-1", 172, -9, { from: 700, rate: 1.2, long: 200, end: 90 }],
    ],
    stop: () => [
      ["space-2", 0, 0, { rate: 0.84, long: 200 }],
      [hard(2), 4, -5, { rate: 0.8 }],
    ],
    suggestion: () => [[notch(3), 0, 0, { rate: 1.2 }]],
    accept: () => [
      ["lever-1", 0, -3, { rate: 1.2, long: 80 }],
      [clack(1), 82, 0],
    ],

    "mic-on": () => [
      ["catch-1", 0, -2, { rate: 1.16 }],
      [clack(0), 88, 0, { rate: 1.2 }],
    ],
    "mic-off": () => [
      [clack(2), 0, 0, { rate: 0.9 }],
      ["catch-1", 92, -2, { rate: 0.8 }],
    ],
    ring: () =>
      [
        0, 58, 116, 174, 232, 290, 348, 820, 878, 936, 994, 1052, 1110, 1168,
      ].map((at, k) => [
        "desk-bell-1",
        at,
        k % 7 ? -2 : 0,
        {
          rate: 0.84,
          dark: 12,
          long: k % 7 === 6 ? 700 : 90,
          end: k % 7 === 6 ? 460 : 40,
        },
      ]),
    "call-start": () => [
      ["lever-1", 0, -2],
      ["bell-1", 170, -1, { rate: 0.94, long: 200, end: 90 }],
      ["bell-1", 330, 0, { rate: 1.12, long: 700, end: 460 }],
    ],
    "call-end": () => [
      ["bell-1", 0, -2, { rate: 0.94, long: 190, end: 70 }],
      ["home-1", 190, 0, { rate: 0.86 }],
      ["catch-1", 352, -4, { rate: 0.8 }],
    ],
    join: () => [
      [page(0), 0, -6, { rate: 1.3, long: 170, end: 80 }],
      [clack(1), 132, -1, { rate: 1.12 }],
      [clack(3), 214, 0, { rate: 1.3 }],
    ],
    leave: () => [
      [clack(3), 0, 0, { rate: 1.1 }],
      [clack(1), 86, -2, { rate: 0.88 }],
      [page(3), 120, -8, { rate: 1.2, long: 240, end: 160 }],
    ],

    paid: () => [
      ["lever-2", 0, -3],
      ["drawer-1", 180, -1, { rate: 1.2 }],
      ["desk-bell-1", 240, 0, { rate: 1.18, long: 1250, end: 800 }],
      ["notch-3", 420, -9],
      ["notch-1", 470, -10],
    ],
    declined: () => [
      ["lever-2", 0, -2, { rate: 0.94 }],
      [hard(3), 210, 0, { rate: 0.8 }],
      ["punch-1", 232, 0, { rate: 0.82 }],
      ["punch-1", 398, 1, { rate: 0.7 }],
    ],
    coupon: () => [
      ["tear-2", 0, -1, { rate: 1.3, long: 330, end: 60 }],
      ["punch-1", 366, 0, { rate: 1.1 }],
      ["bell-3", 392, -5, { rate: 1, long: 700, end: 500 }],
    ],

    swap: (_, i) => [
      [light(i, 2), 0, -1, { rate: 1.16, long: 60, end: 34, pan: -0.08 }],
      [
        light(i, 5),
        [78, 72, 85][i],
        0,
        { rate: 0.9, long: 90, end: 60, pan: 0.08 },
      ],
    ],
    snap: () => [
      ["catch-1", 0, 0, { rate: 1.24, long: 100 }],
      [light(2), 22, -5],
    ],
    refuse: () => [
      [clack(3), 0, 0, { rate: 0.72 }],
      [clack(3), 92, -1, { rate: 0.68 }],
    ],
    group: () => [
      ["cards-1", 0, -3, { rate: 1.1, long: 110 }],
      ["cards-1", 84, -2, { rate: 1.02, long: 110 }],
      [staple(6), 196, 0],
    ],
    ungroup: () => [
      [staple(2), 0, -2, { rate: 1.2, long: 80 }],
      [page(1), 60, 0, { rate: 1.4, long: 150, end: 70, pan: -0.1 }],
      [page(3), 150, -1, { rate: 1.5, long: 180, end: 100, pan: 0.1 }],
    ],
    "zoom-in": () => turned([0, 44, 84, 120, 152], 0, { up: 1.12 }),
    "zoom-out": () => turned([0, 34, 72, 114, 160], 0, { rate: 1.5, up: 0.89 }),
    archive: () => [
      ["sheet-1", 0, -2, { from: 210, rate: 1.05, long: 220, end: 60 }],
      ["drawer-1", 214, 0, { rate: 0.94 }],
    ],

    command: () => [
      ["space-1", 0, 0],
      ["lever-1", 78, -2, { rate: 1.2, long: 200 }],
    ],
    found: () => [
      ["tap-1", 0, -6],
      ["tap-2", 70, -5],
      ["bell-3", 146, 0, { rate: 1.12, long: 460, end: 330 }],
    ],
    "not-found": () => [
      ["tap-1", 0, -2],
      ["tap-2", 92, -2],
      ["punch-1", 208, 0, { rate: 0.94 }],
    ],
    filter: () => [
      ["cards-1", 0, 0, { rate: 1.24, long: 90 }],
      ["cards-1", 64, -2, { rate: 1.36, long: 80 }],
      ["cards-1", 116, -4, { rate: 1.5, long: 80 }],
      ["catch-1", 186, -1],
    ],
    sort: () => [
      ["cards-1", 0, -2, { rate: 1.44, long: 80, pan: -0.09 }],
      ["cards-1", 58, -2, { rate: 1.32, long: 80, pan: -0.04 }],
      ["cards-1", 120, -1, { rate: 1.2, long: 80, pan: 0.04 }],
      ["cards-1", 186, 0, { rate: 1.06, long: 160, pan: 0.09 }],
    ],

    upload: () => [
      [
        "roll-1",
        0,
        0,
        { from: 340, bend: [1, 1.5], long: 400, end: 60, hit: 0 },
      ],
      ["catch-1", 404, -1, { rate: 1.2 }],
    ],
    download: () => [
      ["roll-1", 0, -1, { from: 900, bend: [1.4, 0.95], long: 340, end: 40 }],
      ["home-1", 356, 0, { rate: 0.94, long: 260 }],
    ],
    share: () => [
      [page(2), 0, 0, { rate: 1.3, long: 230, end: 120, pan: [0, -0.4] }],
      [page(0), 90, -1, { rate: 1.45, long: 230, end: 130, pan: [0, 0.4] }],
      ["bell-3", 170, -7, { rate: 1.1, long: 330, end: 240 }],
    ],

    digit: (_, i) => [[clack(i), 0, 0, { long: 110 }]],
    verified: () => [
      ["punch-1", 0, 0, { rate: 0.9 }],
      ["punch-1", 26, -6, { rate: 0.7 }],
      ["bell-1", 236, -1, { rate: 1.12, long: 1000, end: 680 }],
    ],
    "not-verified": () => [
      ["punch-1", 0, -1, { rate: 0.86 }],
      [clack(2), 176, 0, { rate: 0.7 }],
    ],

    play: () => [
      ["lever-1", 0, 0, { rate: 1.16 }],
      ["carriage-1", 140, -9, { rate: 1.2, long: 200, end: 130 }],
    ],
    pause: () => [["home-1", 0, 0, { rate: 1.1, long: 190 }]],
    record: () => [
      ["space-2", 0, -1, { rate: 0.94 }],
      ["catch-1", 124, 0, { rate: 0.92 }],
    ],
    "record-stop": () => [
      ["catch-1", 0, 0, { rate: 1.02 }],
      ["home-1", 88, -1, { rate: 1.18, long: 220 }],
    ],
    shutter: () => [
      ["staple-7", 0, 0, { rate: 1.1 }],
      ["notch-3", 96, -4],
      ["notch-4", 138, -6],
    ],
    "time-up": () => [
      ...[0, 170, 340].map((at) => [
        "desk-bell-1",
        at,
        -1,
        { rate: 0.8, dark: 12, long: 150, end: 60 },
      ]),
      ["desk-bell-1", 700, 0, { rate: 0.8, dark: 12, long: 150, end: 60 }],
      ["desk-bell-1", 870, 0, { rate: 0.8, dark: 12, long: 1100, end: 760 }],
    ],

    mention: () => [
      ["tap-1", 0, -5],
      ["bell-1", 60, -1, { rate: 1.12, long: 230, end: 110 }],
      ["bell-1", 250, 0, { rate: 1.12, long: 760, end: 520 }],
    ],
    reaction: () => [
      [light(5), 0, -3, { rate: 1.2 }],
      ["bell-3", 34, 0, { rate: 1.2, long: 260, end: 190 }],
    ],
    goal: (c) => [
      ...typed(c, [0, 92, 170], -3),
      ["bell-1", 280, -1, { long: 330, end: 140 }],
      ["home-1", 520, -4],
      ["desk-bell-1", 640, 0, { rate: 1.12, long: 1400, end: 900 }],
    ],
    "level-up": () => [
      ...turned([0, 60, 112, 158, 198, 232], -3, { up: 1.08 }),
      ["home-1", 300, -2],
      ["bell-2", 420, -1, { rate: 1, long: 230, end: 110 }],
      ["bell-1", 610, -1, { long: 260, end: 110 }],
      ["bell-3", 800, 0, { long: 850, end: 560 }],
    ],
  },
};
