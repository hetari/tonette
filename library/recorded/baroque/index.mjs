// A writing room in an old house. The harpsichord can't play louder or softer,
// so it says things the way its players did: with ornaments. A mordent agrees,
// a trill makes you wait, and a diminished chord means trouble. The touches are
// brass clasps, a quill and velvet.
import { pick } from "../pick.mjs";

const clasp = pick("clasp", 9);
const velvet = pick("velvet", 4);
const silk = pick("silk", 2);
const write = pick("write", 5);
const dot = pick("dot", 3);
const sheet = pick("sheet", 3);
const seal = pick("seal", 4);
const coin = pick("coin", 3);

const rings = (long) => ({ long, end: long * 0.6 });
const pluck = (c, high, at = 0, level = 0, more = {}) =>
  c.note("quill", high, at, level, more);
/** With the lute stop: a strip of felt against the string. */
const lute = (c, high, at = 0, level = 0, more = {}) =>
  pluck(c, high, at, level, { long: 95, end: 80, dark: 4, ...more });
/** Notes in a row: `last` is how long the last one lasts. */
const run = (c, highs, ats, level = 0, last = 500, more = {}) =>
  highs.map((high, k) =>
    pluck(c, high, ats[k], level, {
      ...(k === highs.length - 1
        ? rings(last)
        : { long: (ats[k + 1] - ats[k]) * 1.25, end: 26 }),
      ...more,
    }),
  );
/** Two notes that take turns, faster and faster. */
const trill = (c, [low, high], from, count, step, level = 0) => {
  let at = from;
  return Array.from({ length: count }, (_, k) => {
    const now = at;
    at += step * (1 - 0.32 * (k / count));
    return pluck(c, k % 2 ? low : high, now, level, {
      long: step * 1.2,
      end: 24,
    });
  });
};
/** Rolled from the bottom, as a harpsichord has to. */
const rolled = (c, highs, at = 0, level = 0, more = {}) =>
  c.chord("quill", highs, at, level, {
    roll: 26,
    wide: 0.3,
    ...rings(1500),
    ...more,
  });

export const baroque = {
  id: "baroque",
  name: "Baroque",
  about: "A harpsichord, a quill, brass clasps and velvet. Ornate and quick.",
  suits: "museums, books, wine and luxury",
  kind: "recorded",
  recorded: true,
  edge: -9,
  sounds: {
    hover: (c, i) => [
      lute(c, "G5", 0, 0, { long: [48, 42, 54][i], end: 34, dark: 8 }),
      [silk(i), 0, -8, { long: 50, end: 30 }],
    ],
    click: (_, i) => [
      [clasp(i), 0, 0, { rate: [1.1, 1.06, 1.14][i], long: 120, end: 70 }],
    ],
    press: (_, i) => [
      [seal(i), 0, 0, { rate: [1, 0.95, 1.05][i], long: 110 }],
      [velvet(i), 0, -9, { long: 90, end: 60 }],
    ],
    release: (_, i) => [
      [clasp(i, 3), 0, 0, { rate: [1.36, 1.42, 1.3][i], long: 70, end: 50 }],
    ],
    "double-click": (_, i) => [
      [clasp(i), 0, -1, { rate: 1.1, long: 80, end: 40 }],
      [clasp(i, 1), [98, 92, 105][i], 0, { rate: 1.16, long: 110, end: 60 }],
    ],
    "long-press": (c) => [
      [velvet(1), 0, -3, { long: 330, end: 80 }],
      lute(c, "D4", 330, 0, { long: 230, end: 180 }),
      lute(c, "A4", 334, -2, { long: 230, end: 180 }),
    ],

    "toggle-on": (c, i) => [
      ["turn-2", 0, 0, { rate: [1.2, 1.26, 1.14][i], long: 150, end: 60 }],
      lute(c, "A5", [92, 88, 97][i], -5),
    ],
    "toggle-off": (_, i) => [
      [
        ["lock-2", "lock-3", "lock-2"][i],
        0,
        0,
        { rate: [1.1, 1.05, 1][i], long: 210, end: 110 },
      ],
    ],
    check: (_, i) => [
      [write(i), 0, 0, { rate: [1.25, 1.2, 1.3][i], long: 150, end: 70 }],
      [dot(i), 142, -3],
    ],
    uncheck: (_, i) => [
      [silk(i), 0, 0, { rate: [1.2, 1.12, 1.05][i], long: 190, end: 120 }],
    ],
    select: (c, i) => [
      [dot(i, 1), 0, -5],
      lute(c, "D5", 2, 0, { long: [100, 92, 108][i] }),
    ],
    slide: (_, i) => [
      [
        dot(i),
        0,
        0,
        { rate: [0.86, 0.92, 0.8][i], long: 40, end: 26, dark: 6 },
      ],
    ],
    "step-up": (c, i) => [
      lute(c, "F#5", 0, 0, { long: [70, 64, 76][i], end: 55 }),
    ],
    "step-down": (c, i) => [
      lute(c, "B4", 0, 0, { long: [74, 68, 80][i], end: 58 }),
    ],

    key: (_, i) => [
      [dot(i), 0, 0, { rate: [0.8, 0.86, 0.75][i] }],
      [write(i * 2, 1), 8, -5, { rate: 1.4, long: 50, end: 35 }],
    ],
    backspace: (_, i) => [
      [write(i, 2), 0, 0, { rate: 1.5, long: 48, end: 24 }],
      [write(i, 2), 62, -3, { rate: 1.35, from: 40, long: 60, end: 36 }],
    ],
    enter: (c, i) => [
      [seal(i), 0, -2, { rate: 0.8 }],
      lute(c, "D3", 0, 0, { long: [240, 220, 260][i], end: 170, dark: 2 }),
      lute(c, "D4", 3, -3, { long: 200, end: 140 }),
    ],

    tab: (c, i) =>
      run(
        c,
        ["A4", "B4", "D5"],
        [0, 52, 104].map((at) => at * [1, 0.93, 1.08][i]),
        0,
        170,
        { dark: 3 },
      ),
    next: (_, i) => [
      [
        sheet(i),
        0,
        0,
        { rate: [1.05, 1.1, 0.98][i], long: 360, end: 180, pan: [0.15, -0.1] },
      ],
    ],
    back: (_, i) => [
      [
        sheet(i, 1),
        0,
        0,
        { rate: [0.84, 0.8, 0.88][i], long: 390, end: 220, pan: [-0.1, 0.15] },
      ],
      [velvet(i), 40, -8, { long: 260, end: 180 }],
    ],
    // A turn, as it's written: over the note, on it, under it, on it.
    refresh: (c) =>
      run(
        c,
        ["E5", "D5", "C#5", "D5", "A5", "D5"],
        [0, 80, 160, 240, 420, 600],
        0,
        800,
      ),

    open: (c, i) => [
      [clasp(i, 6), 0, -2, { rate: 0.95, long: 170, end: 80 }],
      ...rolled(
        c,
        [
          ["D4", "F#4", "A4"],
          ["D4", "G4", "B4"],
          ["E4", "A4", "C#5"],
        ][i],
        74,
        -1,
        { ...rings(420), roll: 30 },
      ),
    ],
    close: (c, i) => [
      ...rolled(c, ["A4", "F#4", "D4"], 0, -2, {
        long: 130,
        end: 60,
        roll: 24,
      }),
      ["chest-2", 118, 0, { rate: [1.2, 1.26, 1.14][i], long: 200 }],
    ],
    expand: (c, i) =>
      run(
        c,
        ["D4", "F#4", "A4", "D5", "F#5"],
        [0, 40, 80, 120, 160].map((at) => at * [1, 0.94, 1.07][i]),
        0,
        330,
      ),
    collapse: (c, i) =>
      run(
        c,
        ["F#5", "D5", "A4", "D4"],
        [0, 42, 84, 126].map((at) => at * [1, 0.94, 1.07][i]),
        0,
        200,
        { dark: 3 },
      ),
    dialog: (c) => [
      ["door-1", 0, -7, { rate: 1.1, long: 260, end: 160 }],
      ...rolled(c, ["G3", "D4", "B4", "E5"], 90, 0, { roll: 42 }),
    ],

    lift: (_, i) => [
      [velvet(i), 0, 0, { rate: [1.3, 1.24, 1.36][i], long: 200, end: 120 }],
      [clasp(i, 5), 6, -10, { rate: 1.5, long: 60 }],
    ],
    drop: (_, i) => [
      [
        ["chest-1", "chest-2", "chest-1"][i],
        0,
        0,
        { rate: [1.1, 1.16, 1.02][i], long: 210, end: 140 },
      ],
      [velvet(i, 2), 8, -8, { long: 170, end: 110 }],
    ],
    // An ornament that adds one: the note below, and then the note itself.
    add: (c) => [
      ...run(c, ["D5", "C#5", "D5"], [0, 56, 112], 0, 900),
      ...run(c, ["A5"], [250], -1, 800),
    ],
    // Down the keys, and the paper goes in the fire.
    delete: (c) => [
      ...run(
        c,
        ["A4", "G4", "F4", "E4", "D4", "C#4"],
        [0, 58, 116, 174, 232, 290],
        -1,
        160,
      ),
      ["match-1", 330, -1, { rate: 0.9, long: 560, end: 380 }],
    ],
    copy: (c, i) => [
      lute(c, "A5", 0, 0, { long: [90, 84, 96][i], pan: -0.12, dark: 1 }),
      lute(c, "A5", [112, 105, 119][i], -5, { long: 120, pan: 0.12, dark: 7 }),
    ],
    undo: (c) =>
      run(c, ["B5", "A5", "G5", "F#5", "D5"], [0, 38, 80, 126, 182], 0, 240, {
        dark: 2,
      }),
    like: (c, i) => [
      [coin(i), 0, -7, { rate: 1.2, long: 300, end: 220 }],
      ...rolled(c, ["F#5", "A5", "D6"], 14, 0, {
        ...rings(460),
        roll: [34, 30, 38][i],
      }),
    ],

    // A cadence with the trill it has to have, and a major chord at the end.
    success: (c) => [
      pluck(c, "A3", 0, -2, { long: 330, end: 80 }),
      ...trill(c, ["C#5", "D5"], 0, 5, 66),
      ...rolled(c, ["D3", "A3", "F#4", "D5"], 320, 0, {
        ...rings(1500),
        roll: 16,
      }),
    ],
    error: (c) => [
      ...rolled(c, ["G#3", "D4", "F4", "B4"], 0, 0, {
        long: 180,
        end: 50,
        roll: 5,
      }),
      ...rolled(c, ["C#3", "G3", "Bb3", "E4"], 230, 1, {
        long: 520,
        end: 330,
        roll: 9,
      }),
    ],
    warning: (c) => [
      ...trill(c, ["Bb4", "A4"], 0, 7, 62),
      pluck(c, "D3", 0, -3, rings(600)),
      ...run(c, ["A4"], [384], 0, 480),
    ],
    info: (c) => [
      ...run(c, ["A5", "B5", "A5"], [0, 48, 96], 0, 900),
      pluck(c, "D4", 96, -5, rings(900)),
    ],

    progress: (c) => [lute(c, "A4", 0, 0), lute(c, "E5", 88, -3, { long: 80 })],
    complete: (c) => [
      ...rolled(c, ["G3", "B3", "D4", "G4"], 0, -2, {
        long: 260,
        end: 60,
        roll: 10,
      }),
      ...rolled(c, ["A3", "C#4", "E4", "G4"], 240, -1, {
        long: 380,
        end: 70,
        roll: 10,
      }),
      ...trill(c, ["C#5", "D5"], 330, 5, 56, -2),
      ...rolled(c, ["D3", "A3", "D4", "F#4", "A4", "D5"], 660, 1, {
        ...rings(1450),
        roll: 24,
      }),
    ],

    notify: (c) => [
      ...run(c, ["D5", "A5"], [0, 150], 0, 1150),
      pluck(c, "F#5", 300, -3, rings(950)),
    ],
    send: (_, i) => [
      ["sheet-2", 0, -2, { rate: 1.3, long: 200, end: 80, pan: [-0.05, 0.12] }],
      [seal(i), 232, 0, { rate: 0.86 }],
      [silk(i), 244, -9, { rate: 1.2, long: 200, end: 130 }],
    ],
    receive: (c) => [
      ["coins-1", 0, -6, { rate: 1.1, long: 220, end: 120 }],
      ...run(c, ["B5", "A5"], [70, 150], 0, 430),
    ],

    lock: () => [
      ["turn-1", 0, -1, { rate: 1.05, long: 420, end: 80 }],
      ["lock-1", 400, 0, { rate: 0.94, long: 430, end: 240 }],
    ],
    unlock: (c) => [
      ["turn-1", 0, -1, { rate: 1.16, long: 300, end: 60 }],
      ["lock-2", 270, -1, { rate: 1.12, long: 220, end: 90 }],
      ...rolled(c, ["D4", "A4", "D5"], 420, -1, { ...rings(850), roll: 34 }),
    ],
    // The start of a dance: two short, one long, and everyone's in.
    celebrate: (c) => [
      ...run(
        c,
        ["D5", "E5", "F#5", "G5", "A5"],
        [0, 62, 124, 186, 248],
        -2,
        180,
      ),
      ...rolled(c, ["D3", "D4", "F#4", "A5"], 248, 0, {
        long: 200,
        end: 50,
        roll: 4,
      }),
      ...rolled(c, ["G3", "D4", "B4", "B5"], 480, 0, {
        long: 200,
        end: 50,
        roll: 4,
      }),
      ...rolled(c, ["A3", "E4", "C#5", "A5"], 712, 0, {
        long: 200,
        end: 50,
        roll: 4,
      }),
      ...trill(c, ["C#6", "D6"], 800, 4, 48, -4),
      ...rolled(c, ["D3", "A3", "D4", "F#4", "A4", "D5", "D6"], 980, 1, {
        ...rings(1200),
        roll: 15,
      }),
    ],

    thinking: (_, i) => [
      [
        write(i, [0, 2, 4][i]),
        0,
        0,
        { rate: [1, 0.95, 1.05][i], long: [230, 200, 250][i], end: 100 },
      ],
    ],
    answer: (c) => run(c, ["D5", "E5", "F#5"], [0, 76, 190], 0, 420),
    "answer-done": (c) => [
      ...run(c, ["E5", "D5"], [0, 130], 0, 460),
      pluck(c, "D4", 130, -3, rings(420)),
      [dot(1), 260, -9],
    ],
    stop: (c) => [
      ...rolled(c, ["D3", "A3"], 0, -1, { long: 80, end: 40, roll: 0 }),
      ["door-1", 24, 0, { rate: 1.3, long: 190, end: 120 }],
    ],
    suggestion: (_, i) => [[silk(i), 0, 0, { rate: 1.5, long: 130, end: 90 }]],
    // A mordent: yes.
    accept: (c) => [
      ...run(c, ["A5", "G5", "A5"], [0, 42, 84], 0, 260),
      [seal(0), 84, -8],
    ],

    "mic-on": (c) => [
      [clasp(4), 0, 0, { rate: 0.94, long: 160, end: 80 }],
      lute(c, "E5", 118, -1, { long: 180, end: 130 }),
    ],
    "mic-off": (_, i) => [
      [clasp(i, 7), 0, -1, { rate: 0.86, long: 170, end: 90 }],
      [velvet(3), 90, -4, { long: 200, end: 130 }],
    ],
    ring: (c) => [
      ...run(
        c,
        ["D5", "F#5", "A5", "D6", "A5", "F#5"],
        [0, 95, 190, 285, 380, 475],
        0,
        110,
      ),
      ...run(
        c,
        ["E5", "G5", "B5", "E6", "B5", "G5"],
        [570, 665, 760, 855, 950, 1045],
        0,
        110,
      ),
      ...run(c, ["F#5"], [1140], 0, 900),
      ...[
        ["D3", 0],
        ["C#3", 570],
        ["D3", 1140],
      ].map(([high, at]) => pluck(c, high, at, -2, rings(560))),
      pluck(c, "A5", 1166, 0, rings(900)),
    ],
    "call-start": (c) => [
      ["door-1", 0, -4, { rate: 1.24, long: 180, end: 100 }],
      ...rolled(c, ["D3", "D4", "A4"], 130, 0, { ...rings(1100), roll: 60 }),
      pluck(c, "F#5", 390, 0, rings(850)),
    ],
    "call-end": (c) => [
      ...run(c, ["F#5", "E5", "D5"], [0, 120, 240], -1, 420),
      ["door-1", 420, 0, { rate: 0.95, long: 420, end: 280 }],
    ],
    join: (c) => [
      lute(c, "F#4", 0, 0, { long: 330, end: 240 }),
      [silk(0), 20, -9, { rate: 1.1, long: 190, end: 110 }],
      lute(c, "A4", 104, 0, { long: 330, end: 240 }),
    ],
    leave: (c) => [
      lute(c, "A4", 0, 0, { long: 150, end: 90 }),
      [silk(1), 90, -3, { rate: 0.95, long: 330, end: 230 }],
      lute(c, "D4", 110, -2, { long: 260, end: 200 }),
    ],

    paid: (c) => [
      [coin(0), 0, 0, { long: 620, end: 400 }],
      [coin(1), 128, -1, { long: 620, end: 400 }],
      [coin(2), 226, -1, { rate: 1.1, long: 640, end: 460 }],
      ...rolled(c, ["D4", "A4", "F#5"], 360, -1, { ...rings(1200), roll: 24 }),
    ],
    declined: (c) => [
      [coin(0), 0, -5, { rate: 0.85, long: 170, end: 60 }],
      ...rolled(c, ["G#3", "D4", "B4"], 150, 0, {
        long: 130,
        end: 40,
        roll: 3,
      }),
      ...rolled(c, ["G#3", "D4", "F4"], 310, 0, {
        long: 420,
        end: 260,
        roll: 3,
      }),
    ],
    coupon: (c) => [
      [write(3), 0, -2, { rate: 1.1, long: 190, end: 60 }],
      ...trill(c, ["F#5", "G5"], 180, 5, 58, -1),
      ...run(c, ["A5"], [420], 0, 850),
    ],

    swap: (_, i) => [
      [velvet(i), 0, -1, { rate: 1.5, long: 80, end: 50, pan: -0.15 }],
      [
        velvet(i, 1),
        [64, 58, 70][i],
        0,
        { rate: 1.36, long: 110, end: 70, pan: 0.15 },
      ],
    ],
    snap: (c) => [
      [clasp(8), 0, 0, { rate: 1.24, long: 100, end: 60 }],
      lute(c, "D6", 2, -5, { long: 80 }),
    ],
    refuse: (_, i) => [
      [["lock-3", "lock-4"][i % 2], 0, -1, { rate: 0.94, long: 110, end: 40 }],
      ["lock-4", 108, 0, { rate: 0.86, long: 170, end: 90 }],
    ],
    group: (c) => [
      lute(c, "D5", 0, -3),
      lute(c, "A4", 66, -3),
      lute(c, "F#4", 132, -3),
      ...rolled(c, ["D4", "F#4", "A4", "D5"], 224, 1, {
        ...rings(330),
        roll: 0,
      }),
    ],
    ungroup: () => [
      [clasp(2), 0, 0, { long: 100 }],
      ["coins-2", 70, -1, { rate: 1.1, long: 420, end: 260 }],
    ],
    "zoom-in": (c) => run(c, ["D4", "D5", "D6"], [0, 66, 132], 0, 330),
    "zoom-out": (c) => run(c, ["A5", "A4", "A3"], [0, 66, 132], 0, 330),
    archive: () => [
      ["sheet-3", 0, -4, { rate: 1.05, long: 230, end: 90 }],
      ["chest-1", 236, 0, { rate: 0.92 }],
      ["clasp-6", 390, -6],
    ],

    command: (c) => [
      [clasp(1), 0, -4],
      ...rolled(c, ["D4", "A4", "E5"], 3, 0, { long: 230, end: 150, roll: 6 }),
    ],
    // It leans on the note above, and lets go of it.
    found: (c) => [
      pluck(c, "D4", 0, -4, rings(620)),
      ...run(c, ["G5", "F#5"], [0, 160], 0, 460),
    ],
    "not-found": (c) => [
      pluck(c, "D4", 0, -4, { long: 380, end: 180 }),
      ...run(c, ["G#5", "G5", "F5"], [0, 90, 200], 0, 260, { dark: 2 }),
    ],
    filter: (_, i) => [
      ...[0, 76, 140].map((at, k) => [
        "coin-3",
        at,
        -3 + k,
        { rate: 1.3 + k * 0.12, long: 90, end: 60 },
      ]),
      [silk(i), 0, -4, { rate: 0.95, long: 300, end: 180 }],
    ],
    sort: (c) =>
      ["D5", "E5", "F#5", "G5", "A5"].map((high, k) =>
        lute(c, high, k * 58, -1, {
          long: k === 4 ? 200 : 50,
          end: k === 4 ? 150 : 24,
          dark: 2,
          pan: -0.2 + k * 0.1,
        }),
      ),

    upload: (c) => [
      ["velvet-2", 0, -8, { bend: [0.9, 1.6], long: 330, end: 80 }],
      ...run(
        c,
        ["D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5"],
        [0, 44, 86, 126, 164, 200, 234, 266],
        0,
        380,
      ),
    ],
    download: (c) =>
      run(
        c,
        ["D5", "C#5", "B4", "A4", "G4", "F#4", "E4", "D4"],
        [0, 36, 72, 108, 144, 180, 216, 254],
        0,
        440,
      ),
    share: (c) => [
      lute(c, "D5", 0, 0, { long: 90 }),
      pluck(c, "F#5", 92, 0, { ...rings(330), pan: -0.3 }),
      pluck(c, "A5", 184, 0, { ...rings(360), pan: 0.3 }),
    ],

    digit: (_, i) => [
      [clasp(i, 2), 0, 0, { rate: [0.86, 0.9, 0.82][i], long: 130, end: 70 }],
    ],
    verified: (c) => [
      ["seal-1", 0, 0, { rate: 0.72, long: 170 }],
      ["chest-1", 2, -6, { rate: 1.3, long: 120 }],
      ...run(c, ["D5", "C#5", "D5"], [210, 262, 314], 0, 950),
      ...rolled(c, ["D3", "A3", "F#4"], 314, -2, { ...rings(1100), roll: 10 }),
    ],
    "not-verified": (c) => [
      ["seal-2", 0, -1, { rate: 0.7 }],
      ...rolled(c, ["C#4", "G4", "Bb4"], 170, 0, {
        long: 260,
        end: 160,
        roll: 3,
      }),
    ],

    play: (c) => run(c, ["A4", "D5"], [0, 78], 0, 440, { dark: 1 }),
    pause: (c) => [
      ...rolled(c, ["A4", "D5"], 0, 0, { long: 90, end: 40, roll: 0 }),
      [velvet(0), 60, -4, { rate: 1.1, long: 190, end: 130 }],
    ],
    record: (c) => [
      ["write-1", 0, -1, { long: 210, end: 80 }],
      lute(c, "D4", 196, 0, { long: 200, end: 140 }),
    ],
    "record-stop": () => [
      ["dot-2", 0, -1, { rate: 0.8 }],
      ["sheet-1", 60, -2, { rate: 1.3, long: 210, end: 120 }],
    ],
    shutter: () => [
      ["clasp-1", 0, 0, { rate: 1.3, long: 60, end: 30 }],
      ["clasp-4", 68, -2, { rate: 1.05, long: 120, end: 70 }],
    ],
    "time-up": (c) =>
      [0, 300, 600].flatMap((at, k) =>
        rolled(c, ["D4", "A4", "D5", "A5"], at, 0, {
          ...(k === 2 ? rings(1300) : { long: 270, end: 110 }),
          roll: 13,
        }),
      ),

    mention: (c) => [
      ...run(c, ["A5", "A5", "D6"], [0, 100, 200], 0, 850),
      pluck(c, "F#5", 206, -4, rings(800)),
    ],
    reaction: (c) => run(c, ["D6", "E6", "D6"], [0, 40, 80], 0, 220),
    goal: (c) => [
      ...rolled(c, ["D4", "F#4", "A4"], 0, -1, { long: 150, end: 40, roll: 3 }),
      ...rolled(c, ["D4", "F#4", "A4"], 170, -1, {
        long: 100,
        end: 40,
        roll: 3,
      }),
      ...rolled(c, ["E4", "G4", "C#5"], 280, -1, {
        long: 260,
        end: 60,
        roll: 3,
      }),
      ...rolled(c, ["D3", "A3", "F#4", "A4", "D5", "F#5"], 560, 1, {
        ...rings(1500),
        roll: 22,
      }),
    ],
    // The same phrase, a step higher each time.
    "level-up": (c) => [
      ...run(c, ["D5", "F#5", "A5"], [0, 60, 120], -1, 110),
      ...run(c, ["E5", "G5", "B5"], [220, 280, 340], -1, 110),
      ...run(c, ["F#5", "A5", "D6"], [440, 500, 560], 0, 1100),
      ...[
        ["D3", 0],
        ["C#3", 220],
        ["D3", 440],
      ].map(([high, at], k) =>
        pluck(c, high, at, -2, k === 2 ? rings(1200) : { long: 240, end: 80 }),
      ),
      pluck(c, "A4", 566, -2, rings(1000)),
    ],
  },
};
