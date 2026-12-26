import { way } from "../gestures.mjs";
import { bounces, note, rubbed, teeth, walls } from "../studio.mjs";

// A tape deck from about 1983. Its keys are long levers: plastic, then steel,
// then the whole case. The tape itself wavers, stops slowly, and chatters when
// it's wound past the head.
const cap = {
  name: "cap",
  hz: 960,
  modes: [
    [1, 0.8],
    [1.54, 0.6],
    [2.5, 0.4],
    [3.9, 0.2],
  ],
  loss: 0.036,
  held: 150,
  size: 2,
  click: 0.35,
};
const lever = {
  name: "lever",
  hz: 1380,
  modes: [
    [1, 0.7],
    [1.83, 0.5],
    [2.9, 0.36],
    [4.6, 0.16],
  ],
  loss: 0.007,
  held: 150,
};
const housing = {
  name: "housing",
  hz: 240,
  modes: [
    [1, 0.8],
    [1.57, 0.8],
    [2.3, 0.7],
    [3.6, 0.45],
    [5.5, 0.22],
  ],
  loss: 0.034,
  held: 62,
};
const spring = {
  name: "spring",
  hz: 520,
  modes: [
    [1, 0.4],
    [2.2, 0.5],
    [3.4, 0.5],
    [4.7, 0.36],
    [6.2, 0.2],
  ],
  loss: 0.003,
  held: 38,
};
/** The cassette: two thin halves, five screws, and reels loose inside. */
const shell = {
  name: "shell",
  hz: 1240,
  modes: [
    [1, 0.7],
    [1.36, 0.6],
    [2.1, 0.5],
    [3.2, 0.3],
    [4.7, 0.16],
  ],
  loss: 0.026,
  held: 120,
  size: 3,
  click: 0.3,
};

const semis = (by) => 2 ** (by / 12);
const tap = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, body = cap, damp = 1 } = options;
  return t.strike(body, {
    at,
    force,
    contact: options.contact ?? 0.2,
    hz: body.hz * semis(by),
    rattle: options.rattle ?? 0,
    damp,
    pan,
  });
};
/** A key of the deck goes down and catches. */
const clunk = (t, at, options = {}) => {
  const { force = 1, by = 0, pan = 0, deep = 1, steel = 1 } = options;
  tap(t, at, { force: force * 0.6, by, pan });
  tap(t, at + 7, {
    body: lever,
    force: force * 0.55 * steel,
    by,
    pan,
    contact: 0.12,
    rattle: 0.4,
  });
  return tap(t, at + 8, {
    body: housing,
    force: force * deep,
    by: by / 2,
    pan: pan * 0.4,
    contact: 0.7,
  });
};
const boing = (t, at, { force = 0.4, by = 0, pan = 0, damp = 1 } = {}) =>
  t.strike(spring, {
    at,
    force,
    contact: 0.18,
    hz: spring.hz * semis(by),
    bend: 1.6,
    bendFor: 24,
    damp,
    pan,
  });
const rattle = (t, at, len, count, { force = 0.3, by = 0, pan = 0 } = {}) => {
  for (let i = 0; i < count; i++)
    tap(t, at + (len * (i + 0.7 * t.random())) / count, {
      body: shell,
      force: force * (0.4 + 0.6 * t.random()) * (1 - (0.6 * i) / count),
      by: by + 4 * t.either(),
      pan: pan + 0.2 * t.either(),
      contact: 0.1,
      damp: 1.4,
    });
  return t;
};
/** The motor and its belt, up to speed and down again. */
const motor = (t, at, len, hz, options = {}) => {
  const { level = 0.3, pan = 0, to = pan, peak = 0.5 } = options;
  return t.scrape({
    at,
    len,
    speed: rubbed(hz, 0.35, peak),
    grain: 0.35,
    level,
    body: housing,
    sings: 0.9,
    air: 0.3,
    pan,
    to,
    send: 0.25,
  });
};
/** Music wound past the head: voices, far too fast. */
const chatter = (t, at, len, hz, options = {}) => {
  const { level = 0.3, pan = 0, to = pan, every = 17 } = options;
  const [from, end] = hz;
  for (let time = 0; time < len; time += every * (0.7 + 0.6 * t.random())) {
    const share = time / len;
    const aim = from * (end / from) ** share * 2 ** (0.45 * t.either());
    t.sing({
      at: at + time,
      len: every * (1.1 + 0.9 * t.random()),
      low: aim * 0.82,
      high: aim * 1.2,
      turn: t.random() < 0.5 ? [0.5, 1] : [0, 0.5],
      level: level * (0.45 + 0.55 * t.random()),
      rich: 0.35,
      breath: 0.3,
      pan: pan + (to - pan) * share,
      send: 0.2,
    });
  }
  return t;
};
/** An electric piano that was on the tape. */
const played = (t, at, name, options = {}) => {
  const { level = 0.5, fade = 170, pan = 0, wow = 0.005 } = options;
  t.tone({
    at,
    hz: note(name),
    level: level * 0.8,
    attack: 4,
    fade,
    partials: [1, 0.34, 0.14, 0.06],
    bell: { times: 7, amount: 0.35, fade: fade * 0.16 },
    wow,
    wowHz: 6.3,
    bend: options.bend ?? 0,
    bendFor: options.bendFor ?? 40,
    wide: 7,
    pan,
    send: 0.35,
  });
  // The hiss comes and goes with it.
  return t.noise({
    at,
    len: fade * 2.2,
    hz: 5200,
    q: 0.5,
    level: level * 0.022,
    peak: 0.05,
    pan,
    send: 0.1,
  });
};
/** Someone presses Stop, and the reel takes a moment to hear it. */
const slowing = (t, at, len, name, { level = 0.4, pan = 0, down = 0.3 } = {}) =>
  t.sing({
    at,
    len,
    low: note(name) * down,
    high: note(name),
    turn: [0.04, 0.5],
    level,
    rich: 0.3,
    breath: 0.12,
    soft: 0.42,
    pan,
    send: 0.35,
  });

export const cassette = {
  id: "cassette",
  name: "Cassette",
  about: "Keys that clunk, reels that wind, and music on tape. Warm and worn.",
  suits: "music, podcasts, voice notes and anything nostalgic",
  kind: "things",
  room: {
    near: [
      [0.5, 0.24, -0.2],
      [1.3, 0.16, 0.3],
    ],
    walls: walls({
      size: [3.6, 4.4, 2.5],
      from: [1.4, 0.6, 0.9],
      ears: [1.7, 1.5, 1.2],
      soft: 0.5,
    }),
    distance: 1.4,
    tail: 0.34,
    bright: 4200,
    level: 0.12,
  },
  sounds: {
    hover: (t) => tap(t, 0, { force: 0.5, by: 6, damp: 1.4 }),
    click: (t) => clunk(t, 0, { force: 0.8, by: 4, deep: 0.7 }),
    press: (t) => {
      tap(t, 0, { force: 0.5, by: -4 });
      tap(t, 9, { body: housing, force: 0.9, by: 3, contact: 0.8 });
    },
    release: (t) => {
      boing(t, 0, { force: 0.5, by: 5, damp: 1.6 });
      tap(t, 14, { force: 0.8, by: 5 });
    },
    "double-click": (t) => {
      clunk(t, 0, { force: 0.7, by: 2, deep: 0.6 });
      clunk(t, 112, { force: 0.85, by: 6, deep: 0.6 });
    },
    "long-press": (t) => {
      // Play and Record, held down together.
      tap(t, 0, { force: 0.5, by: -2, pan: -0.15 });
      motor(
        t,
        10,
        260,
        [
          [0, 500],
          [1, 2100],
        ],
        { level: 0.42, peak: 0.9 },
      );
      clunk(t, 270, { force: 1, by: 0, pan: -0.1 });
      clunk(t, 283, { force: 0.8, by: 3, pan: 0.15 });
    },
    "toggle-on": (t) => {
      t.scrape({
        len: 34,
        speed: rubbed(2300, 0.4),
        grain: 0.4,
        level: 0.4,
        body: cap,
        pan: -0.2,
        to: 0.2,
      });
      tap(t, 36, { body: lever, force: 0.8, by: 3, rattle: 0.3, pan: 0.2 });
      tap(t, 37, { force: 0.7, by: 7, pan: 0.2 });
    },
    "toggle-off": (t) => {
      t.scrape({
        len: 38,
        speed: rubbed(1400, 0.4),
        grain: 0.4,
        level: 0.4,
        body: cap,
        pan: 0.2,
        to: -0.2,
      });
      tap(t, 40, { force: 0.7, by: -3, pan: -0.2 });
      tap(t, 42, { body: housing, force: 0.9, by: 0, pan: -0.1 });
    },
    check: (t) => {
      tap(t, 0, { body: lever, force: 0.6, by: 0, contact: 0.12 });
      played(t, 44, "E6", { level: 0.45, fade: 60 });
    },
    uncheck: (t) => {
      played(t, 0, "A5", { level: 0.4, fade: 34, bend: 3, bendFor: 30 });
      tap(t, 58, { force: 0.8, by: -2 });
    },
    select: (t) => {
      // The knob clicks round to Metal.
      tap(t, 0, { body: lever, force: 0.5, by: -5, contact: 0.2 });
      tap(t, 2, { body: housing, force: 0.7, by: 9, contact: 0.4 });
    },
    slide: (t) => tap(t, 0, { body: lever, by: 5, contact: 0.1, damp: 1.6 }),
    "step-up": (t) => {
      tap(t, 0, { force: 0.5, by: 2, damp: 1.6 });
      tap(t, 34, { body: lever, force: 0.8, by: 9, damp: 1.6 });
    },
    "step-down": (t) => {
      tap(t, 0, { body: lever, force: 0.5, by: 4, damp: 1.6 });
      tap(t, 34, { force: 0.9, by: -3, damp: 1.2 });
    },
    key: (t) => {
      tap(t, 0, { by: 1 + 0.7 * t.either(), contact: 0.24 });
      tap(t, 3, { body: housing, force: 0.4, by: 8, contact: 0.5 });
    },
    backspace: (t) => {
      tap(t, 0, { force: 0.6, by: -8, contact: 0.36 });
      boing(t, 6, { force: 0.24, by: -2, damp: 2.6 });
    },
    enter: (t) => {
      clunk(t, 0, { force: 1, by: -2, deep: 1.2 });
      boing(t, 16, { force: 0.2, by: 0, damp: 2 });
    },
    tab: (t) => {
      // One key goes in, and the one that was in comes out.
      tap(t, 0, { force: 0.6, by: 3, pan: 0.3 });
      boing(t, 26, { force: 0.3, by: 7, pan: -0.3, damp: 2 });
      clunk(t, 34, { force: 0.8, by: 1, deep: 0.8, pan: -0.2 });
    },
    next: (t) => {
      tap(t, 0, { force: 0.6, by: 2, pan: -0.4 });
      chatter(t, 16, 150, [1100, 3000], { level: 0.42, pan: -0.4, to: 0.5 });
      clunk(t, 176, { force: 0.8, by: 4, deep: 0.6, pan: 0.4 });
    },
    back: (t) => {
      tap(t, 0, { force: 0.6, by: -2, pan: 0.4 });
      chatter(t, 16, 150, [2600, 900], { level: 0.42, pan: 0.4, to: -0.5 });
      clunk(t, 176, { force: 0.9, by: -3, pan: -0.4 });
    },
    refresh: (t) => {
      // Back to the start of the side.
      clunk(t, 0, { force: 0.6, by: 2, deep: 0.6 });
      chatter(t, 40, 470, [1300, 3600], { level: 0.36, pan: 0.4, to: -0.4 });
      motor(
        t,
        40,
        480,
        [
          [0, 700],
          [1, 2300],
        ],
        { level: 0.2, peak: 0.85 },
      );
      clunk(t, 530, { force: 1.1, by: -1 });
      played(t, 640, "G5", { level: 0.4, fade: 110 });
    },
    open: (t) => {
      // The door sinks open on its damper.
      tap(t, 0, { body: lever, force: 0.7, by: 2, contact: 0.12 });
      boing(t, 4, { force: 0.45, by: 0 });
      motor(
        t,
        20,
        190,
        [
          [0, 1700],
          [1, 900],
        ],
        { level: 0.34, peak: 0.2 },
      );
      tap(t, 206, { force: 0.4, by: 0 });
    },
    close: (t) => {
      motor(
        t,
        0,
        60,
        [
          [0, 800],
          [1, 1500],
        ],
        { level: 0.26, peak: 0.8 },
      );
      tap(t, 62, { force: 1, by: -4 });
      tap(t, 64, { body: housing, force: 1.2, by: 2 });
      tap(t, 71, { body: lever, force: 0.4, by: -3 });
    },
    expand: (t) => {
      // Tape, pulled out of the shell.
      t.crackle({
        len: 190,
        rate: 260,
        hz: [
          [0, 1500],
          [1, 3400],
        ],
        level: 0.6,
        ring: 1.2,
        swell: 0.5,
        pan: -0.2,
        to: 0.4,
      });
      rattle(t, 0, 180, 6, { force: 0.4, by: 2 });
      tap(t, 192, { body: shell, force: 0.7, by: 5, pan: 0.3 });
    },
    collapse: (t) => {
      // And wound back in, with a pencil.
      teeth(8, 170, [
        [0, 0.7],
        [0.5, 1],
        [1, 0.6],
      ]).forEach(({ at }, i) =>
        tap(t, at, {
          body: shell,
          force: 0.42 + 0.04 * i,
          by: 4 - i * 1.1,
          contact: 0.14,
          pan: 0.4 - 0.08 * i,
        }),
      );
      tap(t, 196, { body: housing, force: 0.7, by: 6 });
    },
    dialog: (t) => {
      clunk(t, 0, { force: 0.5, by: 0, deep: 0.8 });
      played(t, 24, "C5", { level: 0.6, fade: 260, wow: 0.007, pan: -0.1 });
      played(t, 24, "G5", { level: 0.4, fade: 230, wow: 0.007, pan: 0.15 });
    },
    lift: (t) => {
      // Out of its case.
      tap(t, 0, { body: shell, force: 0.9, by: 3, contact: 0.12 });
      rattle(t, 22, 80, 4, { force: 0.45, by: 6 });
    },
    drop: (t) => {
      for (const { at, force } of bounces({ gap: 74, keep: 0.5, count: 3 })) {
        tap(t, at, { body: shell, force: force * 1.1, by: -4, rattle: 0.5 });
        tap(t, at + 1, { body: housing, force: force * 0.6, by: 1 });
      }
      rattle(t, 10, 120, 5, { force: 0.24, by: 2 });
    },
    add: (t) => {
      // In it goes, and the door behind it.
      t.scrape({
        len: 90,
        speed: rubbed(1500, 0.5, 0.6),
        grain: 0.5,
        level: 0.4,
        body: shell,
      });
      tap(t, 92, { body: shell, force: 0.9, by: -1, rattle: 0.4 });
      clunk(t, 196, { force: 0.9, by: 3 });
      played(t, 220, "E6", { level: 0.4, fade: 120 });
    },
    delete: (t) => {
      // The tape is eaten.
      slowing(t, 0, 330, "A5", { level: 0.5, down: 0.22 });
      t.crackle({
        at: 60,
        len: 270,
        rate: 180,
        hz: 2100,
        level: 0.6,
        ring: 1,
        swell: 0.6,
      });
      clunk(t, 338, { force: 1.2, by: -6, deep: 1.1 });
    },
    copy: (t) => {
      // High-speed dubbing, from A to B.
      chatter(t, 0, 66, [1900, 2300], { level: 0.45, pan: -0.6 });
      chatter(t, 88, 66, [1900, 2300], { level: 0.45, pan: 0.6 });
      tap(t, 0, { force: 0.5, by: 5, pan: -0.5 });
      tap(t, 88, { force: 0.5, by: 5, pan: 0.5 });
    },
    undo: (t) => {
      chatter(t, 0, 92, [2900, 1300], { level: 0.4, pan: 0.4, to: -0.3 });
      tap(t, 104, { body: lever, force: 0.8, by: -4, pan: -0.3 });
      tap(t, 106, { force: 0.8, by: -4, pan: -0.3 });
    },
    like: (t) => {
      played(t, 0, "B5", { level: 0.4, fade: 50 });
      played(t, 74, "F#6", { level: 0.5, fade: 110, wow: 0.012 });
    },
    success: (t) => {
      clunk(t, 0, { force: 0.6, by: 4, deep: 0.6 });
      played(t, 40, "G5", { level: 0.5, fade: 130, pan: -0.2 });
      played(t, 136, "B5", { level: 0.5, fade: 150 });
      played(t, 232, "D6", { level: 0.6, fade: 230, pan: 0.2 });
    },
    error: (t) => {
      // It plays, and drags.
      slowing(t, 0, 130, "E5", { level: 0.5, down: 0.7 });
      slowing(t, 150, 210, "D#5", { level: 0.55, down: 0.5 });
      clunk(t, 0, { force: 0.6, by: -5 });
      clunk(t, 150, { force: 0.8, by: -8 });
    },
    warning: (t) => {
      for (const at of [0, 190]) {
        played(t, at, "A5", { level: 0.5, fade: 60, wow: 0.016 });
        played(t, at + 3, "D#6", { level: 0.28, fade: 50, wow: 0.016 });
        tap(t, at, { force: 0.5, by: 0 });
      }
    },
    info: (t) => played(t, 0, "D6", { level: 0.6, fade: 170, wow: 0.007 }),
    progress: (t) => {
      // The counter turns over.
      tap(t, 0, { body: housing, force: 0.7, by: 14, contact: 0.3, damp: 1.6 });
      tap(t, 16, { body: housing, force: 1, by: 9, contact: 0.4, damp: 1.6 });
    },
    complete: (t) => {
      // The end of the side: it stops by itself.
      clunk(t, 0, { force: 1.1, by: -1 });
      boing(t, 10, { force: 0.2, by: 3 });
      ["C5", "G5", "E6"].forEach((name, i) =>
        played(t, 110 + i * 14, name, {
          level: 0.42 + 0.06 * i,
          fade: 330,
          pan: -0.3 + 0.3 * i,
        }),
      );
    },
    notify: (t) => {
      played(t, 0, "E6", { level: 0.5, fade: 90, pan: -0.2 });
      played(t, 120, "B5", { level: 0.35, fade: 70 });
      played(t, 240, "E6", { level: 0.55, fade: 190, pan: 0.2 });
    },
    send: (t) => {
      clunk(t, 0, { force: 0.6, by: 5, deep: 0.5, pan: -0.3 });
      motor(
        t,
        14,
        210,
        [
          [0, 900],
          [1, 3800],
        ],
        { level: 0.5, pan: -0.4, to: 0.7, peak: 0.7 },
      );
    },
    receive: (t) => {
      motor(
        t,
        0,
        100,
        [
          [0, 2800],
          [1, 1200],
        ],
        { level: 0.4, pan: -0.7, to: 0, peak: 0.3 },
      );
      tap(t, 100, { body: shell, force: 0.7, by: -2 });
      played(t, 104, "G5", { level: 0.5, fade: 90 });
    },
    lock: (t) => {
      // The two tabs are broken off, so nothing records over it.
      for (const [at, by, pan] of [
        [0, 3, -0.25],
        [150, 0, 0.25],
      ]) {
        t.crackle({ at, len: 22, rate: 500, hz: 2600, level: 0.7, ring: 0.8 });
        tap(t, at + 16, { body: shell, force: 1, by, pan, contact: 0.08 });
      }
      clunk(t, 330, { force: 1.2, by: -4, deep: 1.2 });
    },
    unlock: (t) => {
      // The motor comes up to speed, and the music with it.
      clunk(t, 0, { force: 0.9, by: 2 });
      motor(
        t,
        16,
        330,
        [
          [0, 400],
          [1, 1900],
        ],
        { level: 0.26, peak: 0.6 },
      );
      played(t, 60, "D5", { level: 0.45, fade: 200, bend: -9, bendFor: 60 });
      played(t, 190, "A5", { level: 0.5, fade: 240, bend: -4, bendFor: 40 });
      played(t, 300, "F#6", { level: 0.45, fade: 260, pan: 0.2 });
    },
    celebrate: (t) => {
      // The best eight notes of the mixtape.
      clunk(t, 0, { force: 0.8, by: 3 });
      ["G5", "B5", "D6", "B5", "E6", "D6", "G6"].forEach((name, i) =>
        played(t, 90 + i * 96, name, {
          level: 0.42 + 0.03 * i,
          fade: i === 6 ? 330 : 90,
          pan: i % 2 ? 0.3 : -0.3,
        }),
      );
      ["G4", "D5"].forEach((name) =>
        played(t, 90 + 6 * 96, name, { level: 0.3, fade: 340 }),
      );
      for (const i of [0, 2, 4, 6])
        tap(t, 90 + i * 96, { body: housing, force: 0.5, by: 0 });
      chatter(t, 1040, 180, [1500, 3200], { level: 0.12, pan: 0.2, to: 0.6 });
    },
  },
  hands: {
    notes: "G4 A4 B4 D5 E5 G5 A5 B5 D6 E6 G6 A6",
    note: (t, at, name, { force = 1, damp = 1, pan = 0 } = {}) =>
      played(t, at, name, {
        level: 0.55 * force,
        fade: 190 / damp ** 0.85,
        pan,
      }),
    tap: (t, at, { force = 1, by = 0, pan = 0 } = {}) => {
      tap(t, at, { force: 0.8 * force, by: by + 1, pan, contact: 0.22 });
      return tap(t, at + 2, {
        body: housing,
        force: 0.35 * force,
        by: by + 8,
        pan,
        contact: 0.5,
      });
    },
    land: (t, at, { force = 1, by = 0, pan = 0 } = {}) =>
      clunk(t, at, { force: 0.9 * force, by, pan, deep: 1.1 }),
    move: (t, at, len, { level = 1, up = 0, pan = 0, to = pan } = {}) =>
      t.scrape({
        at,
        len,
        speed: rubbed(way(up, 0.9), 0.4),
        grain: 0.4,
        level: 0.6 * level,
        body: cap,
        air: 0.5,
        pan,
        to,
      }),
  },
  own: {
    // The deck really does it: the key catches, and the reels get going.
    play: (t) => {
      clunk(t, 0, { force: 1, by: 1 });
      motor(t, 20, 280, 260, { level: 0.2, peak: 0.35 });
      played(t, 74, "B5", { level: 0.42, fade: 80, bend: -4, bendFor: 60 });
    },
    pause: (t) => {
      clunk(t, 0, { force: 0.7, by: 6, deep: 0.6 });
      slowing(t, 6, 130, "B5", { level: 0.4, down: 0.45 });
      tap(t, 132, { force: 0.3, by: 4 });
    },
    // Two keys at once, or it only plays.
    record: (t) => {
      clunk(t, 0, { force: 0.8, by: 3, pan: -0.25 });
      clunk(t, 17, { force: 1, by: -1, pan: 0.25 });
      motor(t, 40, 240, 240, { level: 0.2, peak: 0.3 });
      played(t, 96, "A5", { level: 0.42, fade: 110 });
    },
    "record-stop": (t) => {
      played(t, 0, "A5", { level: 0.36, fade: 34 });
      clunk(t, 70, { force: 1, by: 3 });
      boing(t, 82, { force: 0.45, by: 3 });
      rattle(t, 100, 110, 4, { force: 0.2, by: 2 });
    },
  },
};
