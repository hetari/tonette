import { way } from "../gestures.mjs";
import { DESK, note, rubbed, teeth } from "../studio.mjs";

// A good camera: a steel shutter, dials that click into place, a button with a
// half press, and a small metal case around it all.
const leaf = {
  name: "leaf",
  hz: 2350,
  modes: [
    [1, 0.5],
    [1.52, 0.6],
    [2.26, 0.5],
    [3.1, 0.35],
  ],
  crowd: { from: 3200, to: 11000, count: 14, level: 0.22 },
  loss: 0.002,
  held: 420,
  size: 1.8,
  click: 0.6,
};
const dial = {
  name: "dial",
  hz: 3500,
  modes: [
    [1, 0.8],
    [1.58, 0.5],
    [2.41, 0.4],
    [3.3, 0.2],
  ],
  loss: 0.003,
  held: 720,
  size: 1.1,
  click: 0.6,
};
const button = {
  name: "button",
  hz: 1180,
  modes: [
    [1, 0.9],
    [1.9, 0.6],
    [3.05, 0.45],
    [4.4, 0.25],
  ],
  crowd: { from: 2500, to: 7500, count: 8, level: 0.12 },
  loss: 0.03,
  held: 360,
  size: 1.5,
  click: 0.5,
};
const body = {
  name: "body",
  hz: 285,
  modes: [
    [1, 1],
    [1.72, 0.55],
    [2.6, 0.35],
    [3.9, 0.2],
  ],
  loss: 0.035,
  held: 80,
};
/** A tuned steel spring, for the few that need a note. */
const tine = {
  name: "tine",
  hz: 1046.5,
  modes: [
    [1, 1, 1.0017],
    [2.76, 0.2],
    [5.4, 0.09],
  ],
  loss: 0.0011,
  held: 13,
};

const up = (hz, semitones) => hz * 2 ** (semitones / 12);

/** A ball falls into the next groove. */
const click = (t, at, { force = 1, by = 0, pan = 0, deep = 0.3 } = {}) =>
  t
    .strike(dial, {
      at,
      force,
      contact: 0.12,
      hz: up(dial.hz, by),
      rattle: 0.3,
      pan,
    })
    .strike(body, {
      at: at + 0.4,
      force: force * deep,
      contact: 0.9,
      hz: up(body.hz, by * 0.6),
      pan,
    });
/** The button lands. */
const land = (t, at, { force = 1, by = 0, pan = 0, deep = 0.7 } = {}) =>
  t
    .strike(button, {
      at,
      force,
      contact: 0.2,
      hz: up(button.hz, by),
      rattle: 0.35,
      pan,
    })
    .strike(body, {
      at: at + 0.3,
      force: force * deep,
      contact: 1.1,
      hz: up(body.hz, by),
      pan,
    });
/** The blades meet. */
const snap = (t, at, { force = 1, by = 0, pan = 0, deep = 0.5 } = {}) =>
  t
    .strike(leaf, {
      at,
      force,
      contact: 0.09,
      hz: up(leaf.hz, by),
      rattle: 0.6,
      pan,
    })
    .strike(body, {
      at: at + 0.2,
      force: force * deep,
      contact: 0.7,
      hz: up(body.hz, by * 0.5),
      pan,
    });
/** Something thin slides between two others, and the case rings with it. */
const run = (
  t,
  at,
  len,
  hz,
  { level = 0.12, peak = 0.5, pan = 0, to = pan } = {},
) =>
  t
    .scrape({
      at,
      len,
      speed: rubbed(hz, 0.14, peak),
      grain: 0.14,
      edge: 0.1,
      level: level * 0.75,
      body: button,
      sings: 0.9,
      air: 0.55,
      pan,
      to,
    })
    .noise({
      at,
      len,
      hz,
      q: 1.3,
      level: level * 0.3,
      peak,
      grit: 0.8,
      pan,
      to,
      curve: 1.4,
    });
const chime = (t, at, name, { force = 0.5, damp = 1, pan = 0 } = {}) =>
  t
    .strike(tine, {
      at,
      force,
      contact: 0.35,
      hz: note(name),
      damp,
      pan,
      send: 0.6,
    })
    .strike(dial, { at, force: force * 0.35, contact: 0.12, pan });

export const camera = {
  id: "camera",
  name: "Camera",
  about: "Steel, dials and a shutter. Exact and quick.",
  suits: "tools, dashboards, editors and anything precise",
  kind: "things",
  room: {
    near: [
      [0.45, 0.4, -0.3],
      [1.1, 0.26, 0.4],
    ],
    walls: DESK,
    distance: 2.4,
    tail: 0.22,
    bright: 7000,
    level: 0.16,
  },
  sounds: {
    hover: (t) => t.strike(dial, { force: 0.5, contact: 0.2, hz: 4300 }),
    click: (t) => {
      land(t, 0, { force: 0.45, by: 3, deep: 0.3 });
      snap(t, 16, { force: 0.9 });
    },
    press: (t) => land(t, 0, { force: 1, by: -2, deep: 0.9 }),
    release: (t) => {
      land(t, 0, { force: 0.5, by: 5, deep: 0.35 });
      click(t, 5, { force: 0.4, by: 2 });
    },
    "double-click": (t) => {
      snap(t, 0, { force: 0.85 });
      snap(t, 92, { force: 1, by: 2 });
    },
    "long-press": (t) => {
      land(t, 0, { force: 0.45, by: 2, deep: 0.3 });
      run(
        t,
        20,
        210,
        [
          [0, 1500],
          [1, 3600],
        ],
        { level: 0.09, peak: 0.85 },
      );
      snap(t, 232, { force: 1, by: -3, deep: 0.8 });
    },
    "toggle-on": (t) => {
      click(t, 0, { force: 0.5, by: -2 });
      run(
        t,
        3,
        34,
        [
          [0, 2200],
          [1, 4200],
        ],
        { level: 0.1, pan: -0.2, to: 0.2 },
      );
      land(t, 38, { force: 1, by: 4, pan: 0.12 });
    },
    "toggle-off": (t) => {
      click(t, 0, { force: 0.5, by: 1 });
      run(
        t,
        3,
        34,
        [
          [0, 4000],
          [1, 2000],
        ],
        { level: 0.1, pan: 0.2, to: -0.2 },
      );
      land(t, 38, { force: 1, by: -3, pan: -0.12 });
    },
    check: (t) => {
      click(t, 0, { force: 0.6, by: -3 });
      snap(t, 58, { force: 0.9, by: 4, deep: 0.35 });
    },
    uncheck: (t) => {
      snap(t, 0, { force: 0.55, by: 1, deep: 0.3 });
      click(t, 54, { force: 0.6, by: -5 });
    },
    select: (t) => click(t, 0, { force: 1, deep: 0.55 }),
    slide: (t) => click(t, 0, { force: 1, by: 2, deep: 0.12 }),
    "step-up": (t) => {
      click(t, 0, { force: 0.5, by: 1, deep: 0.15 });
      click(t, 24, { force: 1, by: 4, deep: 0.25 });
    },
    "step-down": (t) => {
      click(t, 0, { force: 0.5, by: 0, deep: 0.15 });
      click(t, 24, { force: 1, by: -4, deep: 0.4 });
    },
    key: (t) => {
      t.strike(button, { force: 0.25, contact: 0.18, hz: 1500 });
      land(t, 6, { force: 1, by: 1, deep: 0.45 });
    },
    backspace: (t) => {
      t.strike(button, { force: 0.25, contact: 0.18, hz: 1250 });
      land(t, 6, { force: 1, by: -4, deep: 0.7 });
    },
    enter: (t) => {
      land(t, 0, { force: 0.9, by: -5, deep: 1.1 });
      click(t, 9, { force: 0.45, by: -2 });
      land(t, 88, { force: 0.3, by: 3, deep: 0.2 });
    },
    tab: (t) => {
      run(
        t,
        0,
        42,
        [
          [0, 2600],
          [1, 3800],
        ],
        { level: 0.08, peak: 0.7 },
      );
      click(t, 36, { force: 1, by: -1, deep: 0.5 });
    },
    next: (t) => {
      run(
        t,
        0,
        105,
        [
          [0, 1700],
          [0.6, 4200],
          [1, 3000],
        ],
        { level: 0.2, peak: 0.55, pan: -0.6, to: 0.6 },
      );
      click(t, 96, { force: 0.9, by: 2, pan: 0.35 });
    },
    back: (t) => {
      run(
        t,
        0,
        105,
        [
          [0, 3400],
          [0.4, 3800],
          [1, 1500],
        ],
        { level: 0.2, peak: 0.45, pan: 0.6, to: -0.6 },
      );
      click(t, 96, { force: 0.9, by: -3, pan: -0.35 });
    },
    refresh: (t) => {
      // The film is wound on: teeth going by, faster and then slower.
      teeth(15, 330, [
        [0, 0.25],
        [0.6, 1],
        [1, 0.45],
      ]).forEach(({ at, fast }, i) =>
        click(t, at, {
          force: 0.2 + 0.45 * fast,
          by: -4 + 0.5 * i + t.either(),
          deep: 0.2,
          pan: 0.4 * Math.sin((2 * Math.PI * i) / 14),
        }),
      );
      run(
        t,
        0,
        340,
        [
          [0, 1100],
          [0.6, 2600],
          [1, 1800],
        ],
        { level: 0.11 },
      );
      snap(t, 372, { force: 0.95, by: 1 });
    },
    open: (t) => {
      click(t, 0, { force: 0.65, by: -3 });
      run(
        t,
        6,
        82,
        [
          [0, 1500],
          [1, 5200],
        ],
        { level: 0.17, peak: 0.6 },
      );
      snap(t, 84, { force: 0.5, by: 5, deep: 0.2 });
    },
    close: (t) => {
      run(
        t,
        0,
        66,
        [
          [0, 4800],
          [1, 1400],
        ],
        { level: 0.16, peak: 0.35 },
      );
      land(t, 62, { force: 0.95, by: -4, deep: 1 });
    },
    expand: (t) => {
      [0, 26, 48, 66].forEach((at, i) =>
        click(t, at, { force: 0.45 + 0.15 * i, by: -4 + 3 * i, deep: 0.2 }),
      );
    },
    collapse: (t) => {
      [0, 20, 42, 68].forEach((at, i) =>
        click(t, at, {
          force: 0.5 + 0.15 * i,
          by: 4 - 3 * i,
          deep: 0.2 + 0.12 * i,
        }),
      );
    },
    dialog: (t) => {
      land(t, 0, { force: 0.9, by: -7, deep: 1.5 });
      run(
        t,
        14,
        130,
        [
          [0, 900],
          [1, 2600],
        ],
        { level: 0.12, peak: 0.6 },
      );
      chime(t, 128, "G5", { force: 0.3, damp: 1.8 });
      snap(t, 128, { force: 0.4, deep: 0.3 });
    },
    lift: (t) => {
      click(t, 0, { force: 0.7, by: 0, deep: 0.2 });
      run(
        t,
        4,
        62,
        [
          [0, 2400],
          [1, 6200],
        ],
        { level: 0.11, peak: 0.3 },
      );
      click(t, 30, { force: 0.35, by: 5, deep: 0.08 });
    },
    drop: (t) => {
      land(t, 0, { force: 1.1, by: -6, deep: 1.4 });
      land(t, 58, { force: 0.28, by: -3, deep: 0.5 });
      click(t, 92, { force: 0.14, by: -1 });
    },
    add: (t) => {
      run(
        t,
        0,
        90,
        [
          [0, 1600],
          [1, 3600],
        ],
        { level: 0.12, peak: 0.8 },
      );
      land(t, 88, { force: 1, by: -1, deep: 1 });
      snap(t, 134, { force: 0.75, by: 4 });
    },
    delete: (t) => {
      snap(t, 0, { force: 0.6, by: -2 });
      run(
        t,
        20,
        190,
        [
          [0, 3800],
          [1, 600],
        ],
        { level: 0.2, peak: 0.2 },
      );
      land(t, 186, { force: 1, by: -9, deep: 1.8 });
      land(t, 246, { force: 0.25, by: -7, deep: 0.8 });
    },
    copy: (t) => {
      snap(t, 0, { force: 0.8, by: 0, pan: -0.25 });
      snap(t, 74, { force: 0.8, by: 3, pan: 0.25 });
    },
    undo: (t) => {
      [0, 34, 74].forEach((at, i) =>
        click(t, at, {
          force: 0.55 + 0.1 * i,
          by: 3 - 3 * i,
          pan: 0.3 - 0.3 * i,
        }),
      );
    },
    like: (t) => {
      land(t, 0, { force: 0.6, by: 2, deep: 0.5 });
      chime(t, 42, "E6", { force: 0.45, damp: 3 });
      snap(t, 42, { force: 0.45, by: 5, deep: 0.1 });
    },
    success: (t) => {
      snap(t, 0, { force: 0.6 });
      chime(t, 0, "C6", { force: 0.42, damp: 1.5, pan: -0.15 });
      chime(t, 96, "E6", { force: 0.42, damp: 1.4 });
      chime(t, 192, "G6", { force: 0.5, damp: 0.9, pan: 0.15 });
    },
    error: (t) => {
      // The blades catch, twice, and nothing gets through.
      for (const at of [0, 118]) {
        land(t, at, { force: 1, by: -8, deep: 1.3 });
        run(
          t,
          at + 2,
          74,
          [
            [0, 700],
            [1, 420],
          ],
          { level: 0.5, peak: 0.05 },
        );
      }
    },
    warning: (t) => {
      for (const at of [0, 164]) {
        chime(t, at, "A5", { force: 0.5, damp: 2.6 });
        snap(t, at, { force: 0.65, by: -1 });
      }
    },
    info: (t) => {
      click(t, 0, { force: 0.6 });
      chime(t, 0, "G5", { force: 0.5, damp: 1.1 });
    },
    progress: (t) => {
      click(t, 0, { force: 0.6, by: -2, deep: 0.2 });
      chime(t, 0, "G5", { force: 0.45, damp: 6 });
    },
    complete: (t) => {
      run(
        t,
        0,
        80,
        [
          [0, 1500],
          [1, 4200],
        ],
        { level: 0.12, peak: 0.8 },
      );
      snap(t, 80, { force: 0.9 });
      chime(t, 80, "G5", { force: 0.4, damp: 1.4, pan: -0.1 });
      chime(t, 216, "C6", { force: 0.55, damp: 0.8, pan: 0.1 });
    },
    notify: (t) => {
      chime(t, 0, "E6", { force: 0.45, damp: 1.2, pan: -0.15 });
      chime(t, 130, "A6", { force: 0.45, damp: 0.9, pan: 0.15 });
    },
    send: (t) => {
      snap(t, 0, { force: 0.7, by: -1 });
      run(
        t,
        8,
        170,
        [
          [0, 1500],
          [0.7, 6500],
          [1, 7500],
        ],
        { level: 0.24, peak: 0.4, pan: -0.1, to: 0.6 },
      );
    },
    receive: (t) => {
      run(
        t,
        0,
        92,
        [
          [0, 6000],
          [1, 2000],
        ],
        { level: 0.14, peak: 0.75, pan: -0.6, to: 0 },
      );
      land(t, 90, { force: 0.8, by: 0 });
      chime(t, 92, "G5", { force: 0.28, damp: 3 });
    },
    lock: (t) => {
      click(t, 0, { force: 0.7, by: 1 });
      run(
        t,
        10,
        70,
        [
          [0, 2600],
          [1, 1200],
        ],
        { level: 0.16 },
      );
      land(t, 84, { force: 1.2, by: -7, deep: 1.7 });
      snap(t, 90, { force: 0.5, by: -4 });
    },
    unlock: (t) => {
      click(t, 0, { force: 0.6, by: -3 });
      click(t, 52, { force: 0.7, by: 0 });
      land(t, 112, { force: 1, by: 2, deep: 1.1 });
      chime(t, 118, "C6", { force: 0.4, damp: 1.6 });
    },
    celebrate: (t) => {
      ["C6", "E6", "G6", "C7"].forEach((name, i) =>
        chime(t, i * 78, name, {
          force: 0.45,
          damp: 1.1 - 0.12 * i,
          pan: -0.4 + 0.27 * i,
        }),
      );
      [0, 78, 156, 234, 300, 352, 396].forEach((at, i) =>
        snap(t, at, {
          force: 0.5 - 0.05 * i,
          by: i,
          pan: i % 2 ? 0.5 : -0.5,
          deep: 0.2,
        }),
      );
    },
  },
  hands: {
    notes: "C5 D5 E5 G5 A5 C6 D6 E6 G6 A6 C7 D7",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      chime(t, at, name, { force: 0.5 * force, damp: 1.4 * damp, pan }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      click(t, at, { force: 0.9 * force, by, pan, deep: 0.3 }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      land(t, at, { force, by: by - 3, pan, deep: 1.1 }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      run(t, at, len, way(up, 1.3), { level: 0.26 * level, pan, to }),
  },
  own: {
    // The mirror goes up, the blades open, and it all comes back.
    shutter: (t) => {
      land(t, 0, { force: 0.5, by: 2, deep: 0.6 });
      snap(t, 14, { force: 1 });
      run(t, 18, 44, way(0, 1.2), { level: 0.14, pan: -0.25, to: 0.25 });
      snap(t, 66, { force: 0.85, by: -3 });
      land(t, 78, { force: 0.7, by: -2, deep: 1 });
      click(t, 112, { force: 0.2, by: 3 });
    },
  },
};
