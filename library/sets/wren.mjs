import { note } from "../studio.mjs";

// A garden early in the day. A bird's call is two muscles, breath and tension,
// each going round once, so a rise, a fall and a trill are the same movement
// begun at another point. The small one is quick and high, the blackbird
// whistles lower, and the dove is so pure that it has next to no overtones.
const twig = {
  name: "twig",
  hz: 980,
  modes: [
    [1, 0.8],
    [1.7, 0.6],
    [2.9, 0.4],
    [4.6, 0.2],
  ],
  loss: 0.035,
  held: 190,
  size: 1.4,
  click: 0.3,
};

/** The small one: `low` and `high` are the ends of its reach. */
const chirp = (
  t,
  at,
  len,
  low,
  high,
  { turn = [0.5, 1], level = 1, pan = 0, rich = 0.1, send = 0.35 } = {},
) =>
  t.sing({
    at,
    len,
    low,
    high,
    turn,
    level,
    rich,
    breath: 0.07,
    soft: 0.8,
    pan,
    send,
  });
/** The blackbird, on a note, sliding up or down to it. */
const whistle = (
  t,
  at,
  len,
  name,
  { slide = 2, level = 1, pan = 0, flutter = 0 } = {},
) => {
  const hz = note(name);
  const other = hz * 2 ** (-Math.abs(slide) / 12);
  return t.sing({
    at,
    len,
    low: other,
    high: hz,
    // Begins below and arrives, or leaves it falling.
    turn: slide >= 0 ? [0.62, 1.04] : [0.02, 0.4],
    level,
    rich: 0.16,
    breath: 0.06,
    soft: 0.45,
    flutter,
    pan,
    send: 0.45,
  });
};
const coo = (t, at, len, name, { level = 1, pan = 0, slide = 3 } = {}) => {
  const hz = note(name);
  return t.sing({
    at,
    len,
    low: hz * 2 ** (-Math.abs(slide) / 12),
    high: hz,
    turn: slide >= 0 ? [0.55, 1.12] : [0.05, 0.5],
    level,
    rich: 0.03,
    breath: 0.16,
    soft: 0.6,
    pan,
    send: 0.4,
  });
};
/** Wings: one soft puff of air for each beat. */
const wings = (
  t,
  at,
  count,
  { gap = 34, level = 0.5, pan = 0, to = pan, faster = 1 } = {},
) => {
  let when = at;
  for (let i = 0; i < count; i++) {
    const share = i / Math.max(count - 1, 1);
    t.whoosh({
      at: when,
      len: gap * 0.92,
      speed: [
        [0, 1],
        [0.4, 7 + 1.2 * t.either()],
        [1, 1],
      ],
      thick: 2.4,
      q: 0.7,
      wake: 0.6,
      level: level * (0.8 + 0.3 * t.random()),
      pan: pan + (to - pan) * share,
    });
    when += gap * faster ** i;
  }
  return t;
};
const perch = (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
  t
    .strike(twig, {
      at,
      force,
      contact: 0.3,
      hz: twig.hz * 2 ** (by / 12),
      rattle: 0.2,
      pan,
    })
    .crackle({
      at,
      len: 30,
      rate: 260,
      hz: 2600,
      level: force * 0.35,
      ring: 0.5,
      pan,
    });
const trill = (
  t,
  at,
  count,
  gap,
  low,
  high,
  { level = 1, pan = 0, to = pan, rise = 0, len = gap * 0.72 } = {},
) => {
  for (let i = 0; i < count; i++) {
    const share = i / Math.max(count - 1, 1);
    const up = 2 ** ((rise * share) / 12);
    chirp(t, at + i * gap, len, low * up, high * up, {
      turn: [0.5, 1.35],
      level: level * (0.6 + 0.4 * share),
      pan: pan + (to - pan) * share,
    });
  }
  return t;
};

export const wren = {
  id: "wren",
  name: "Wren",
  about: "Short calls from a small bird, a blackbird and a dove. Light, awake.",
  suits: "weather, gardens, mornings and playful apps",
  kind: "outdoors",
  room: {
    // Leaves and walls far off send back a little, late and dull.
    near: [
      [5.2, 0.3, 0.1],
      [23, 0.16, -0.7],
      [37, 0.14, 0.8],
      [58, 0.08, -0.4],
      [81, 0.06, 0.5],
    ],
    tail: 0.55,
    bright: 3400,
    level: 0.09,
  },
  sounds: {
    hover: (t) => wings(t, 0, 1, { gap: 48, level: 1 }),
    click: (t) => chirp(t, 0, 34, 1900, 3300, { turn: [0.45, 1.15] }),
    press: (t) => {
      perch(t, 0, { by: -4 });
      coo(t, 2, 60, "D5", { level: 0.4, slide: -3 });
    },
    release: (t) => {
      perch(t, 0, { force: 0.4, by: 5 });
      chirp(t, 8, 28, 2300, 3700);
    },
    "double-click": (t) => {
      chirp(t, 0, 30, 1900, 3200, { turn: [0.45, 1.15], level: 0.8 });
      chirp(t, 92, 34, 2100, 3500, { turn: [0.45, 1.15] });
    },
    "long-press": (t) => {
      trill(t, 0, 7, 32, 1700, 2500, { rise: 5, level: 0.7 });
      whistle(t, 234, 120, "D7", { slide: 4 });
    },
    "toggle-on": (t) => {
      whistle(t, 0, 50, "A6", { level: 0.7, slide: 1, pan: -0.2 });
      whistle(t, 66, 84, "E7", { slide: 5, pan: 0.2 });
    },
    "toggle-off": (t) => {
      whistle(t, 0, 50, "E7", { level: 0.7, slide: 1, pan: 0.2 });
      whistle(t, 66, 90, "A6", { slide: -5, pan: -0.2 });
    },
    check: (t) => {
      chirp(t, 0, 26, 1900, 2700, { level: 0.6 });
      chirp(t, 56, 48, 2300, 4000, { turn: [0.5, 1.04] });
    },
    uncheck: (t) => {
      chirp(t, 0, 28, 2300, 3200, { level: 0.6, turn: [0.05, 0.45] });
      chirp(t, 60, 52, 1500, 2400, { turn: [0, 0.5] });
    },
    select: (t) => whistle(t, 0, 62, "D7", { slide: 2 }),
    slide: (t) => perch(t, 0, { by: 9 }),
    "step-up": (t) => chirp(t, 0, 40, 1800, 3000),
    "step-down": (t) => chirp(t, 0, 44, 1500, 2700, { turn: [0, 0.5] }),
    key: (t) => perch(t, 0, { by: 2 + 0.7 * t.either() }),
    backspace: (t) => perch(t, 0, { by: -6 }),
    enter: (t) => {
      perch(t, 0, { by: -3 });
      whistle(t, 20, 110, "D6", { slide: -2, level: 0.8 });
    },
    tab: (t) => {
      // A hop.
      wings(t, 0, 1, { gap: 40, level: 0.6 });
      perch(t, 36, { by: 1 });
      chirp(t, 44, 24, 2100, 2800, { level: 0.35 });
    },
    next: (t) => {
      wings(t, 0, 4, { gap: 34, pan: -0.7, to: 0.4, level: 0.9 });
      chirp(t, 116, 48, 2000, 3400, { pan: 0.5 });
    },
    back: (t) => {
      wings(t, 0, 4, { gap: 34, pan: 0.7, to: -0.4, level: 0.9 });
      chirp(t, 116, 54, 1700, 2900, { turn: [0, 0.5], pan: -0.5 });
    },
    refresh: (t) => {
      // Up, once round the tree, and back on the branch.
      wings(t, 0, 11, { gap: 37, pan: -0.8, to: 0.7, level: 0.9 });
      trill(t, 110, 5, 46, 2000, 3000, { rise: 3, pan: -0.3, to: 0.4 });
      perch(t, 424, { by: 0 });
      whistle(t, 450, 170, "D7", { slide: 3 });
    },
    open: (t) => {
      wings(t, 0, 2, { gap: 34, level: 0.8 });
      chirp(t, 40, 70, 1700, 3300, { turn: [0.52, 1.02] });
    },
    close: (t) => {
      chirp(t, 0, 62, 1500, 2900, { turn: [0, 0.48] });
      perch(t, 68, { by: -3 });
    },
    expand: (t) => trill(t, 0, 3, 46, 1700, 2500, { rise: 7, level: 0.9 }),
    collapse: (t) => {
      for (let i = 0; i < 3; i++)
        chirp(t, i * 44, 36, 1900 / 1.16 ** i, 3000 / 1.16 ** i, {
          turn: [0, 0.5],
          level: 0.7 + 0.15 * i,
        });
    },
    dialog: (t) => {
      coo(t, 0, 150, "A5", { slide: 4 });
      coo(t, 176, 330, "D6", { slide: 3, level: 0.95 });
    },
    lift: (t) => {
      perch(t, 0, { force: 0.5, by: 3 });
      wings(t, 10, 3, { gap: 27, level: 0.8, faster: 0.9 });
    },
    drop: (t) => {
      wings(t, 0, 1, { gap: 34, level: 0.7 });
      perch(t, 30, { force: 1.1, by: -5 });
      perch(t, 108, { force: 0.3, by: -2 });
      perch(t, 156, { force: 0.14, by: 0 });
    },
    add: (t) => {
      perch(t, 0, { force: 0.5 });
      whistle(t, 40, 80, "A6", { level: 0.75, slide: 2, pan: -0.15 });
      whistle(t, 134, 130, "D7", { slide: 4, pan: 0.15 });
    },
    delete: (t) => {
      // Startled off.
      perch(t, 0, { force: 0.7, by: -2 });
      chirp(t, 6, 60, 1500, 3000, { turn: [0, 0.5] });
      wings(t, 20, 8, { gap: 38, pan: 0, to: -0.9, level: 1, faster: 0.95 });
    },
    copy: (t) => {
      // One calls, and another answers with the same.
      whistle(t, 0, 62, "B6", { slide: 4, level: 0.9, pan: -0.6 });
      whistle(t, 92, 74, "B6", { slide: 4, pan: 0.6 });
    },
    undo: (t) => {
      whistle(t, 0, 60, "E7", { slide: 1, level: 0.7, pan: 0.35 });
      whistle(t, 64, 130, "B6", { slide: -7, pan: -0.3 });
    },
    like: (t) => {
      chirp(t, 0, 28, 1800, 2500, { level: 0.6 });
      chirp(t, 44, 90, 2200, 3700, { turn: [0.5, 1.5] });
    },
    success: (t) => {
      whistle(t, 0, 84, "D6", { level: 0.8, slide: 2, pan: -0.2 });
      whistle(t, 96, 84, "A6", { level: 0.85, slide: 2 });
      whistle(t, 192, 240, "D7", { slide: 3, pan: 0.2, flutter: 0.012 });
    },
    error: (t) => {
      coo(t, 0, 105, "F5", { slide: -3 });
      coo(t, 0, 105, "F#5", { slide: -3, level: 0.6 });
      coo(t, 128, 190, "C5", { slide: -5 });
      coo(t, 128, 190, "C#5", { slide: -5, level: 0.6 });
    },
    warning: (t) => {
      // The one every bird in a garden knows.
      for (const at of [0, 86, 230, 316])
        chirp(t, at, 40, 1500, 2300, { turn: [0.4, 1.3], rich: 0.4 });
    },
    info: (t) => whistle(t, 0, 200, "A6", { slide: 3 }),
    progress: (t) => coo(t, 0, 48, "A5", { slide: 1 }),
    complete: (t) => {
      trill(t, 0, 4, 40, 1800, 2600, { rise: 4, level: 0.6, pan: -0.2 });
      whistle(t, 178, 330, "D7", { slide: 5, flutter: 0.014, pan: 0.15 });
      whistle(t, 186, 300, "A6", { slide: 2, level: 0.45, pan: -0.25 });
    },
    notify: (t) => {
      whistle(t, 0, 110, "E7", { slide: 2, pan: -0.2, level: 0.9 });
      whistle(t, 134, 230, "B6", { slide: 1, pan: 0.15 });
    },
    send: (t) => {
      chirp(t, 0, 60, 1800, 3600, { pan: -0.2 });
      wings(t, 30, 5, { gap: 33, pan: -0.1, to: 0.9, level: 1, faster: 0.92 });
    },
    receive: (t) => {
      wings(t, 0, 3, { gap: 33, pan: -0.9, to: -0.2, level: 0.8, faster: 1.1 });
      perch(t, 104, { force: 0.7, by: -1, pan: -0.1 });
      chirp(t, 122, 40, 2000, 2900, { level: 0.6, pan: -0.1 });
    },
    lock: (t) => {
      coo(t, 0, 130, "A5", { slide: -2, level: 0.8 });
      perch(t, 142, { force: 1.2, by: -8 });
      coo(t, 146, 210, "D5", { slide: -2 });
    },
    unlock: (t) => {
      perch(t, 0, { force: 0.6 });
      whistle(t, 34, 90, "A5", { slide: 3, level: 0.8 });
      whistle(t, 134, 90, "D6", { slide: 3, level: 0.9 });
      whistle(t, 234, 210, "F#6", { slide: 4 });
    },
    celebrate: (t) => {
      whistle(t, 0, 80, "D6", { slide: 2, level: 0.8, pan: -0.4 });
      whistle(t, 88, 80, "F#6", { slide: 2, level: 0.8, pan: -0.1 });
      whistle(t, 176, 80, "A6", { slide: 2, level: 0.85, pan: 0.2 });
      trill(t, 262, 9, 42, 2100, 3200, { rise: 4, pan: 0.6, to: -0.5 });
      whistle(t, 300, 520, "D7", { slide: 5, flutter: 0.016 });
      chirp(t, 690, 60, 2300, 3800, { level: 0.6, pan: 0.6 });
    },
  },
  hands: {
    notes: "D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 E7",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      whistle(t, at, Math.min(250 / damp ** 0.75, 240), name, {
        level: 0.9 * force,
        slide: 2,
        flutter: damp < 1.5 ? 0.01 : 0,
        pan,
      }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      perch(t, at, { force: 0.9 * force, by: by + 2, pan }),
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      perch(t, at, { force: 1.2 * force, by: by - 5, pan }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      wings(t, at, Math.max(2, Math.round(len / 34)), {
        gap: 34,
        level: 0.85 * level,
        faster: 1 - 0.06 * up,
        pan,
        to,
      }),
  },
  own: {
    ring: (t) => {
      trill(t, 0, 7, 66, 2300, 3500, { level: 0.95, pan: -0.3, to: 0.1 });
      trill(t, 760, 7, 66, 2300, 3500, { level: 0.95, pan: 0.3, to: -0.1 });
    },
    // What else would tell the time?
    "time-up": (t) => {
      for (const at of [0, 640]) {
        whistle(t, at, 130, "B5", { level: 0.9, slide: 1, pan: -0.1 });
        whistle(t, at + 220, 200, "G5", { level: 1, slide: 1, pan: 0.1 });
      }
    },
  },
};
