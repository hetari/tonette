import { DESK, walls } from "./studio.mjs";

// The presets of the panel, as sets of files. They're played by the engine
// itself (`play.mjs`), so they're the sounds an app with the package has, and
// then each is put in a room, as every other set is. An app has to do without:
// a room takes longer to work out than a click may wait.

const preset = (name, about, suits, room) => ({
  id: name.toLowerCase(),
  name,
  about,
  suits,
  kind: "panel",
  preset: name,
  room,
});

/** Walls around someone who sits in the middle, by the room's size in metres. */
const room = (long, wide, high, soft) =>
  walls({
    size: [wide, long, high],
    from: [wide * 0.45, long * 0.3, 0.9],
    ears: [wide * 0.5, long * 0.55, 1.4],
    soft,
  });

/** In the panel's order. */
export const presets = [
  preset(
    "Wood",
    "A hard stick on a small block. Dry and plain.",
    "tools, editors and anything that should stay out of the way",
    { walls: DESK, distance: 2.6, tail: 0.24, bright: 3800, level: 0.12 },
  ),
  preset(
    "Glass",
    "A fingernail on a wine glass. High and clear.",
    "finance, health and apps that take care",
    {
      walls: room(4.4, 3.6, 2.6, 0.35),
      distance: 1.3,
      tail: 0.75,
      bright: 7000,
      level: 0.16,
    },
  ),
  preset(
    "Bubble",
    "Small pops that rise as they go. Light and friendly.",
    "chat, social and apps for children",
    {
      walls: room(2.8, 2.2, 2.4, 0.25),
      distance: 1,
      tail: 0.5,
      bright: 6400,
      level: 0.13,
    },
  ),
  preset(
    "Soft",
    "A felt mallet on something low. Round and gentle.",
    "reading, sleep and wellbeing",
    {
      walls: room(4.2, 3.8, 2.5, 0.6),
      distance: 1.6,
      tail: 0.6,
      bright: 2600,
      level: 0.17,
    },
  ),
  preset(
    "Bell",
    "A handbell, held soon after. Bright and clear.",
    "calendars, reminders and timers",
    {
      walls: room(9, 6.5, 4.2, 0.35),
      distance: 1.2,
      tail: 1.2,
      bright: 5200,
      level: 0.16,
    },
  ),
  preset(
    "Arcade",
    "An old console, two notes at a time. Quick and fun.",
    "games, streaks and rewards",
    {
      near: [[0.8, 0.22, 0]],
      walls: room(5, 4, 2.6, 0.5),
      distance: 1,
      tail: 0.35,
      bright: 4200,
      level: 0.1,
    },
  ),
  preset(
    "Switch",
    "A key that lands on a plate. Crisp and exact.",
    "dashboards, controls and professional tools",
    {
      near: [[0.6, 0.24, 0.2]],
      walls: DESK,
      distance: 2.6,
      tail: 0.2,
      bright: 5600,
      level: 0.1,
    },
  ),
  preset(
    "Air",
    "Something passing by. No notes at all.",
    "media, maps and pages that move",
    {
      walls: room(7.4, 6, 3.2, 0.45),
      distance: 1.2,
      tail: 0.85,
      bright: 4600,
      level: 0.18,
    },
  ),
  preset(
    "Keys",
    "A keyboard, one key at a time. Close and real.",
    "writing, code and notes",
    { walls: DESK, distance: 2.8, tail: 0.22, bright: 4400, level: 0.1 },
  ),
];

/**
 * What each moment plays: one of the package's sounds, or a few. `down` is how
 * the package plays off, back and closed, `up` is that many notes higher, and
 * `at` is when, in milliseconds. `gain` is how loud one is beside the others.
 */
export const plays = {
  hover: [{ id: "tick", down: true }],
  click: [{ id: "tap" }],
  press: [{ id: "tap", down: true }],
  release: [{ id: "tap", up: 4 }],
  "double-click": [{ id: "tap" }, { id: "tap", at: 100 }],
  "long-press": [{ id: "select" }, { id: "select", up: 2, at: 230 }],
  "toggle-on": [{ id: "toggle" }],
  "toggle-off": [{ id: "toggle", down: true }],
  check: [{ id: "check" }],
  uncheck: [{ id: "check", down: true }],
  select: [{ id: "select" }],
  slide: [{ id: "tick" }],
  "step-up": [{ id: "step", up: 1 }],
  "step-down": [{ id: "step", down: true }],
  key: [{ id: "type" }],
  backspace: [{ id: "type", down: true }],
  enter: [{ id: "accept" }],
  tab: [{ id: "rate" }],
  next: [{ id: "swipe" }],
  back: [{ id: "swipe", down: true }],
  refresh: [{ id: "refresh" }],
  open: [{ id: "open" }],
  close: [{ id: "open", down: true }],
  expand: [{ id: "expand" }],
  collapse: [{ id: "expand", down: true }],
  dialog: [{ id: "dialog" }],
  lift: [{ id: "lift" }],
  drop: [{ id: "drop" }],
  add: [{ id: "add" }],
  copy: [{ id: "copy" }],
  delete: [{ id: "delete" }],
  undo: [{ id: "undo" }],
  like: [{ id: "like" }],
  success: [{ id: "success" }],
  error: [{ id: "error" }],
  warning: [{ id: "warning" }],
  info: [{ id: "info" }],
  progress: [{ id: "progress" }],
  complete: [{ id: "complete" }],
  notify: [{ id: "notify" }],
  send: [{ id: "send" }],
  receive: [{ id: "receive" }],
  lock: [{ id: "disconnect" }],
  unlock: [{ id: "unlock" }],
  celebrate: [{ id: "achievement" }],
  thinking: [
    { id: "tick", up: 3 },
    { id: "tick", up: 4, at: 96, gain: 0.6 },
  ],
  answer: [
    { id: "expand", gain: 0.6 },
    { id: "select", up: 6, at: 130 },
  ],
  "answer-done": [
    { id: "select", up: 4, gain: 0.7 },
    { id: "select", up: 3, at: 86, gain: 0.7 },
    { id: "select", up: 1, at: 196 },
  ],
  stop: [
    { id: "type", gain: 0.6 },
    { id: "drop", at: 14 },
  ],
  suggestion: [
    { id: "tick", up: 7 },
    { id: "tick", up: 9, at: 46, gain: 0.6 },
  ],
  accept: [
    { id: "type" },
    { id: "step", up: 3, at: 24, gain: 0.7 },
    { id: "step", up: 6, at: 64 },
  ],
  "mic-on": [
    { id: "select", up: 1, gain: 0.7 },
    { id: "select", up: 3, at: 104 },
    { id: "select", up: 5, at: 108, gain: 0.8 },
  ],
  "mic-off": [
    { id: "select", up: 5, gain: 0.7 },
    { id: "select", up: 3, at: 4 },
    { id: "select", down: true, at: 96 },
  ],
  ring: [{ id: "ring" }],
  "call-start": [{ id: "answer" }],
  "call-end": [{ id: "hangup" }],
  join: [{ id: "connect" }],
  leave: [{ id: "connect", down: true }],
  paid: [
    { id: "digit" },
    { id: "check", up: 2, at: 170, gain: 0.8 },
    { id: "check", up: 5, at: 300 },
  ],
  declined: [{ id: "digit" }, { id: "failure", at: 170 }],
  coupon: [
    { id: "tick", up: 1 },
    { id: "tick", up: 3, at: 36 },
    { id: "tick", up: 5, at: 72 },
    { id: "check", up: 6, at: 140 },
  ],
  swap: [
    { id: "tick", up: 3, gain: 0.7 },
    { id: "tick", at: 38 },
  ],
  snap: [
    { id: "lift", gain: 0.35 },
    { id: "tap", up: 2, at: 46 },
    { id: "drop", at: 46, gain: 0.7 },
  ],
  refuse: [
    { id: "tap", down: true },
    { id: "tap", down: true, at: 92, gain: 0.8 },
  ],
  group: [
    { id: "tick" },
    { id: "tick", up: 2, at: 48 },
    { id: "tick", up: 4, at: 90 },
    { id: "accept", at: 124 },
  ],
  ungroup: [
    { id: "accept", down: true, gain: 0.8 },
    { id: "tick", up: 4, at: 80 },
    { id: "tick", up: 2, at: 122 },
    { id: "tick", at: 172 },
  ],
  "zoom-in": [
    { id: "tick" },
    { id: "tick", up: 2, at: 58 },
    { id: "tick", up: 4, at: 102 },
    { id: "tap", up: 5, at: 134 },
  ],
  "zoom-out": [
    { id: "tap", up: 5 },
    { id: "tick", up: 4, at: 32 },
    { id: "tick", up: 2, at: 76 },
    { id: "tick", at: 134 },
  ],
  archive: [
    { id: "swipe", down: true },
    { id: "drop", at: 170, gain: 0.8 },
  ],
  command: [
    { id: "tap", gain: 0.8 },
    { id: "tap", up: 2, at: 15, gain: 0.8 },
    { id: "tap", up: 4, at: 30, gain: 0.8 },
    { id: "tap", up: 7, at: 45 },
  ],
  found: [
    { id: "tap", up: 1, gain: 0.7 },
    { id: "tap", up: 6, at: 64 },
  ],
  "not-found": [
    { id: "select", up: 2 },
    { id: "select", down: true, at: 120 },
  ],
  filter: [
    { id: "tick", up: 7 },
    { id: "tick", up: 5, at: 24, gain: 0.8 },
    { id: "tick", up: 3, at: 55, gain: 0.6 },
    { id: "select", at: 130 },
  ],
  sort: [
    { id: "tick" },
    { id: "tick", up: 1, at: 27 },
    { id: "tick", up: 2, at: 54 },
    { id: "tick", up: 3, at: 81 },
    { id: "tick", up: 4, at: 108 },
    { id: "select", up: 5, at: 150 },
  ],
  upload: [
    { id: "swipe", up: 3, gain: 0.7 },
    { id: "step", up: 4, at: 90, gain: 0.6 },
    { id: "step", up: 7, at: 160, gain: 0.6 },
  ],
  download: [
    { id: "swipe", down: true, gain: 0.7 },
    { id: "drop", at: 186 },
    { id: "tap", down: true, at: 188, gain: 0.6 },
  ],
  share: [
    { id: "tap", gain: 0.8 },
    { id: "step", up: 3, at: 86 },
    { id: "step", up: 5, at: 124 },
  ],
  digit: [{ id: "digit" }],
  verified: [
    { id: "expand", gain: 0.6 },
    { id: "check", up: 3, at: 200, gain: 0.8 },
    { id: "check", up: 7, at: 290 },
  ],
  "not-verified": [
    { id: "step", down: true },
    { id: "step", down: true, at: 78, gain: 0.8 },
    { id: "tap", down: true, at: 156, gain: 0.7 },
  ],
  play: [
    { id: "drop", gain: 0.6 },
    { id: "tap", up: 4, at: 60 },
  ],
  pause: [
    { id: "tap", up: 2 },
    { id: "tap", up: 2, at: 84 },
  ],
  record: [{ id: "record" }],
  "record-stop": [{ id: "stop" }],
  shutter: [{ id: "shutter" }],
  "time-up": [{ id: "alarm" }],
  mention: [
    { id: "select", up: 5, gain: 0.8 },
    { id: "select", up: 3, at: 92, gain: 0.7 },
    { id: "select", up: 7, at: 206 },
  ],
  reaction: [
    { id: "tap", up: 5, gain: 0.8 },
    { id: "tap", up: 8, at: 54 },
    { id: "tick", up: 10, at: 96, gain: 0.7 },
  ],
  goal: [
    { id: "check", gain: 0.7 },
    { id: "check", up: 2, at: 108, gain: 0.75 },
    { id: "check", up: 4, at: 216, gain: 0.8 },
    { id: "complete", up: 5, at: 330 },
  ],
  "level-up": [
    { id: "step", gain: 0.6 },
    { id: "step", up: 1, at: 42, gain: 0.6 },
    { id: "step", up: 2, at: 84, gain: 0.65 },
    { id: "step", up: 3, at: 126, gain: 0.7 },
    { id: "step", up: 4, at: 168, gain: 0.75 },
    { id: "step", up: 5, at: 210, gain: 0.8 },
    { id: "step", up: 6, at: 252, gain: 0.85 },
    { id: "unlock", up: 5, at: 320 },
  ],
};
