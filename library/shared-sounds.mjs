import { shifted } from "./gestures.mjs";

// How half of the moments are played: what apps do now that they answer, listen,
// take money and let you move things about. Each is written once, for a pair of
// hands that every set has in its own material (`hands`, at the end of each set):
//
//   note  a pitch, by its place among the set's twelve, from 0 to 11
//   tap   something light touches, `by` that many half steps from its usual
//   land  something with weight arrives
//   move  something goes from one side to the other, and `up` or down
//
// So a set's own way of sounding decides the rest. `damp` is how soon a note is
// stopped: 1 lets it ring, 8 only says its name.

const hold = (t, hands) => {
  const notes = hands.notes.split(" ");
  return {
    either: () => t.either(),
    note: (at, i, { by = 0, ...how } = {}) =>
      hands.note(t, at, shifted(notes[i], by), how),
    tap: (at, how) => hands.tap(t, at, how),
    land: (at, how) => hands.land(t, at, how),
    move: (at, len, how) => hands.move(t, at, len, how),
  };
};

/** @type {Record<string, (h: ReturnType<typeof hold>) => void>} */
const sounds = {
  // Two that lean on each other and go nowhere, so it can be heard again.
  thinking(h) {
    h.note(0, 5, { force: 0.5, damp: 6, pan: -0.2 });
    h.note(96, 6, { force: 0.32, damp: 7, pan: 0.2 });
  },
  // It breathes in, and opens.
  answer(h) {
    h.move(0, 170, { level: 0.5, up: 1, pan: -0.3, to: 0.2 });
    h.note(70, 4, { force: 0.55, damp: 3.5, pan: -0.15 });
    h.note(168, 8, { force: 0.9, damp: 2.2, pan: 0.15 });
  },
  // Down to where it's at rest.
  "answer-done"(h) {
    h.note(0, 7, { force: 0.6, damp: 4, pan: 0.15 });
    h.note(86, 6, { force: 0.6, damp: 4 });
    h.note(196, 5, { force: 0.95, damp: 1.8, pan: -0.1 });
  },
  // It trips, and that's it.
  stop(h) {
    h.note(0, 7, { force: 0.55, damp: 9, pan: 0.15 });
    h.note(44, 5, { force: 0.65, damp: 9 });
    h.land(92, { force: 0.9, by: 1 });
    h.note(92, 3, { force: 0.5, damp: 8, pan: -0.1 });
  },
  suggestion(h) {
    h.note(0, 9, { force: 0.4, damp: 9, pan: 0.15 });
    h.note(46, 11, { force: 0.25, damp: 8, pan: 0.3 });
  },
  // The words fall into the line.
  accept(h) {
    h.tap(0, { force: 0.8 });
    [5, 7, 9].forEach((note, i) =>
      h.note(20 + i * 32, note, {
        force: 0.5 + 0.18 * i,
        damp: 6 - 1.2 * i,
        pan: -0.25 + 0.25 * i,
      }),
    );
  },

  // One voice, and then there's room for two.
  "mic-on"(h) {
    h.tap(0, { force: 0.35, by: 5 });
    h.note(6, 5, { force: 0.6, damp: 5 });
    h.note(104, 7, { force: 0.75, damp: 2.8, pan: -0.2 });
    h.note(108, 9, { force: 0.6, damp: 2.8, pan: 0.2 });
  },
  "mic-off"(h) {
    h.note(0, 9, { force: 0.5, damp: 6, pan: 0.2 });
    h.note(4, 7, { force: 0.65, damp: 6, pan: -0.2 });
    h.note(96, 4, { force: 0.8, damp: 5 });
    h.tap(98, { force: 0.4, by: -5 });
  },
  // Two short bursts and a wait, as phones have rung for a hundred years.
  ring(h) {
    for (const from of [0, 760])
      for (let i = 0; i < 6; i++)
        h.note(from + i * 82, i % 2 ? 9 : 7, {
          force: 0.7 + 0.06 * (i % 3),
          damp: i === 5 ? 2 : 3.4,
          pan: i % 2 ? 0.25 : -0.25,
        });
  },
  "call-start"(h) {
    h.land(0, { force: 0.5, by: 3 });
    h.note(30, 5, { force: 0.65, damp: 3, pan: -0.35 });
    h.note(112, 8, { force: 0.8, damp: 2.4, pan: 0.35 });
    h.note(210, 10, { force: 0.85, damp: 1.4 });
  },
  // The same steps, back down, and the receiver.
  "call-end"(h) {
    h.note(0, 8, { force: 0.75, damp: 4, pan: 0.2 });
    h.note(118, 5, { force: 0.75, damp: 4, pan: -0.2 });
    h.note(236, 3, { force: 0.8, damp: 3 });
    h.land(252, { force: 0.75, by: -2 });
  },
  // Through the door on the left.
  join(h) {
    h.tap(0, { force: 0.5, by: 2, pan: -0.7 });
    h.note(20, 6, { force: 0.55, damp: 4, pan: -0.6 });
    h.note(112, 8, { force: 0.9, damp: 2.4, pan: -0.05 });
  },
  // And out on the right.
  leave(h) {
    h.note(0, 8, { force: 0.75, damp: 4, pan: 0.05 });
    h.note(92, 6, { force: 0.5, damp: 3.4, pan: 0.6 });
    h.tap(150, { force: 0.3, by: -3, pan: 0.75 });
  },

  // The card touches, there's a moment, and nobody has to think about it.
  paid(h) {
    h.land(0, { force: 0.7, by: 4 });
    h.note(170, 4, { force: 0.6, damp: 2.4, pan: -0.25 });
    h.note(175, 7, { force: 0.6, damp: 2.4, pan: 0.2 });
    h.note(300, 6, { force: 0.7, damp: 1.2, pan: -0.3 });
    h.note(305, 9, { force: 0.9, damp: 1, pan: 0.1 });
    h.note(312, 11, { force: 0.4, damp: 1, pan: 0.4 });
  },
  declined(h) {
    h.land(0, { force: 0.7, by: 4 });
    for (const at of [170, 316]) {
      h.note(at, 4, { force: 0.8, damp: 5, pan: -0.15 });
      h.note(at + 3, 4, { by: 1, force: 0.6, damp: 5, pan: 0.15 });
      h.land(at, { force: 0.45, by: -3 });
    }
  },
  // Torn off along the line.
  coupon(h) {
    h.move(0, 130, { level: 0.6, up: 1, pan: -0.4, to: 0.3 });
    for (let i = 0; i < 4; i++)
      h.tap(i * 32, { force: 0.4 + 0.1 * i, by: 2 * i, pan: -0.3 + 0.2 * i });
    h.note(150, 8, { force: 0.8, damp: 2.4, pan: 0 });
    h.note(226, 11, { force: 0.75, damp: 1.6, pan: 0.3 });
  },

  swap(h) {
    h.tap(0, { force: 0.5, by: 3, pan: -0.2 });
    h.tap(38, { force: 0.8, by: -1, pan: 0.2 });
  },
  // Pulled the last few pixels, and then it's home.
  snap(h) {
    h.move(0, 48, { level: 0.35, up: 1, pan: -0.2, to: 0 });
    h.land(46, { force: 1, by: 3 });
    h.tap(47, { force: 0.8, by: 5 });
    h.note(48, 6, { force: 0.4, damp: 9 });
  },
  // It bumps into it, twice.
  refuse(h) {
    h.land(0, { force: 0.9, by: -1, pan: -0.15 });
    h.land(92, { force: 0.75, by: -3, pan: 0.15 });
    h.note(0, 2, { force: 0.4, damp: 9 });
    h.note(92, 2, { by: -1, force: 0.4, damp: 8 });
  },
  // From three sides to one place.
  group(h) {
    h.tap(0, { force: 0.5, by: 0, pan: -0.8 });
    h.tap(48, { force: 0.6, by: 3, pan: 0.8 });
    h.tap(90, { force: 0.7, by: 6, pan: 0 });
    for (const [i, note] of [3, 5, 7].entries())
      h.note(124 + 4 * i, note, { force: 0.6, damp: 3.6, pan: 0 });
  },
  ungroup(h) {
    for (const [i, note] of [7, 5, 3].entries())
      h.note(3 * i, note, { force: 0.55, damp: 7 });
    h.tap(66, { force: 0.7, by: 6, pan: 0 });
    h.tap(108, { force: 0.6, by: 3, pan: -0.8 });
    h.tap(158, { force: 0.5, by: 0, pan: 0.8 });
  },
  // Each step is closer than the last.
  "zoom-in"(h) {
    [0, 58, 102, 134].forEach((at, i) => {
      h.tap(at, { force: 0.4 + 0.16 * i, by: -3 + 3 * i });
      h.note(at, 4 + i, { force: 0.2 + 0.1 * i, damp: 9 - i });
    });
  },
  "zoom-out"(h) {
    [0, 32, 76, 134].forEach((at, i) => {
      h.tap(at, { force: 0.9 - 0.16 * i, by: 6 - 3 * i });
      h.note(at, 7 - i, { force: 0.5 - 0.1 * i, damp: 6 + i });
    });
  },
  // A flick, and it's over there.
  archive(h) {
    h.tap(0, { force: 0.7, by: 2, pan: -0.5 });
    h.move(8, 130, { level: 0.8, up: 0, pan: -0.5, to: 0.85 });
    h.note(124, 5, { force: 0.6, damp: 4.5, pan: 0.6 });
    h.tap(124, { force: 0.45, by: -4, pan: 0.7 });
  },

  // All of it at once, like a hand on the strings.
  command(h) {
    h.tap(0, { force: 0.6, by: 2 });
    [3, 5, 6, 8].forEach((note, i) =>
      h.note(i * 15, note, {
        force: 0.55 + 0.06 * i,
        damp: 5 - 0.6 * i,
        pan: -0.3 + 0.2 * i,
      }),
    );
  },
  // Something out there answers.
  found(h) {
    h.tap(0, { force: 0.5, by: 7, pan: -0.2 });
    h.note(2, 9, { force: 0.95, damp: 2.8, pan: -0.2 });
    h.note(108, 9, { force: 0.45, damp: 3.4, pan: 0.5 });
  },
  // A question that nobody answers.
  "not-found"(h) {
    h.note(0, 6, { force: 0.7, damp: 5, pan: -0.1 });
    h.note(120, 5, { by: -1, force: 0.75, damp: 3.4, pan: 0.1 });
  },
  // It runs through, and what's left stays.
  filter(h) {
    h.move(0, 120, { level: 0.6, up: -1 });
    [0, 24, 55, 92].forEach((at, i) =>
      h.tap(at, {
        force: 0.7 - 0.13 * i,
        by: 8 - 3 * i,
        pan: 0.5 - 0.3 * i,
      }),
    );
    h.note(136, 5, { force: 0.7, damp: 4.5 });
  },
  // Every row finds its place.
  sort(h) {
    for (let i = 0; i < 6; i++)
      h.tap(i * 27, { force: 0.45 + 0.08 * i, by: -4 + 2 * i, pan: 0 });
    h.note(166, 7, { force: 0.65, damp: 5 });
    h.tap(166, { force: 0.8, by: 8 });
  },

  // It leaves, getting smaller.
  upload(h) {
    h.tap(0, { force: 0.6, by: -2 });
    h.move(8, 210, { level: 0.75, up: 1 });
    h.note(40, 4, { force: 0.5, damp: 5 });
    h.note(112, 7, { force: 0.45, damp: 4.5 });
    h.note(184, 10, { force: 0.4, damp: 3.4 });
  },
  // And comes down on the desk.
  download(h) {
    h.move(0, 190, { level: 0.75, up: -1 });
    h.note(20, 8, { force: 0.4, damp: 5 });
    h.note(92, 5, { force: 0.45, damp: 5 });
    h.land(186, { force: 1, by: 0 });
    h.note(188, 3, { force: 0.6, damp: 4 });
  },
  // One, and then on both sides.
  share(h) {
    h.tap(0, { force: 0.6, by: 0 });
    h.note(4, 6, { force: 0.7, damp: 5, pan: 0 });
    h.note(86, 8, { force: 0.65, damp: 3, pan: -0.75 });
    h.note(124, 9, { force: 0.65, damp: 2.6, pan: 0.75 });
  },

  // Two pitches at once, as every phone's keys have.
  digit(h) {
    h.tap(0, { force: 0.35, by: 3 });
    h.note(2, 5, { force: 0.8, damp: 6 });
    h.note(2, 8, { force: 0.65, damp: 6 });
  },
  // It looks you up and down, and smiles.
  verified(h) {
    h.move(0, 240, { level: 0.55, up: 1, pan: -0.5, to: 0.5 });
    h.tap(236, { force: 0.5, by: 5 });
    h.note(240, 7, { force: 0.75, damp: 2, pan: -0.15 });
    h.note(318, 10, { force: 0.95, damp: 1.1, pan: 0.15 });
  },
  // It shakes its head.
  "not-verified"(h) {
    [-0.6, 0.6, -0.4].forEach((pan, i) => {
      h.tap(i * 78, { force: 0.75 - 0.12 * i, by: -4, pan });
      h.note(i * 78, 3, { by: i % 2, force: 0.6 - 0.1 * i, damp: 7, pan });
    });
  },

  // Down it goes, and round.
  play(h) {
    h.land(0, { force: 0.7, by: 5 });
    h.note(26, 5, { force: 0.45, damp: 7 });
    h.note(66, 7, { force: 0.8, damp: 3.6 });
  },
  // Two bars, the same.
  pause(h) {
    h.note(0, 6, { force: 0.75, damp: 8, pan: -0.15 });
    h.note(84, 6, { force: 0.75, damp: 7, pan: 0.15 });
    h.tap(0, { force: 0.5, by: 0, pan: -0.15 });
    h.tap(84, { force: 0.5, by: 0, pan: 0.15 });
  },
  // One tone means it runs, and two that it has stopped.
  record(h) {
    h.tap(0, { force: 0.7, by: 0 });
    h.note(56, 8, { force: 1, damp: 1.6 });
  },
  "record-stop"(h) {
    h.note(0, 8, { force: 0.85, damp: 5 });
    h.note(112, 8, { force: 0.85, damp: 5 });
    h.land(196, { force: 0.6, by: 2 });
  },
  // Open, and shut.
  shutter(h) {
    h.tap(0, { force: 0.9, by: 7, pan: -0.1 });
    h.move(6, 52, { level: 0.5, up: 0, pan: -0.2, to: 0.2 });
    h.tap(58, { force: 1, by: 2, pan: 0.1 });
    h.land(62, { force: 0.5, by: 6 });
  },
  "time-up"(h) {
    for (const from of [0, 620])
      for (let i = 0; i < 4; i++) {
        h.note(from + i * 104, 9, { force: 0.85, damp: i < 3 ? 4 : 2 });
        h.note(from + i * 104, 6, { force: 0.45, damp: i < 3 ? 4 : 2 });
      }
  },

  // Said like a name: three, and the last goes up.
  mention(h) {
    h.note(0, 8, { force: 0.75, damp: 3.6, pan: -0.15 });
    h.note(92, 6, { force: 0.65, damp: 3.6 });
    h.note(206, 10, { force: 0.95, damp: 1.4, pan: 0.15 });
  },
  reaction(h) {
    h.tap(0, { force: 0.6, by: 9, pan: -0.2 });
    h.note(12, 7, { force: 0.6, damp: 7, pan: -0.15 });
    h.note(54, 10, { force: 0.7, damp: 5, pan: 0.2 });
    h.tap(92, { force: 0.35, by: 12, pan: 0.45 });
  },
  // Three steps, and there.
  goal(h) {
    [3, 5, 6].forEach((note, i) =>
      h.note(i * 108, note, {
        force: 0.55 + 0.08 * i,
        damp: 3.6,
        pan: -0.3 + 0.3 * i,
      }),
    );
    h.land(330, { force: 0.45, by: 3 });
    [5, 8, 10].forEach((note, i) =>
      h.note(330 + 5 * i, note, {
        force: 0.8,
        damp: 0.9,
        pan: -0.35 + 0.35 * i,
      }),
    );
  },
  // Up all the stairs at once.
  "level-up"(h) {
    h.move(0, 330, { level: 0.5, up: 1, pan: -0.6, to: 0.6 });
    for (let i = 0; i < 8; i++)
      h.note(i * 42, 2 + i, {
        force: 0.4 + 0.05 * i,
        damp: 5,
        pan: -0.5 + 0.13 * i,
      });
    h.note(360, 9, { force: 0.8, damp: 1, pan: -0.25 });
    h.note(366, 11, { force: 0.85, damp: 0.9, pan: 0.25 });
    h.land(360, { force: 0.5, by: 5 });
  },
};

/** Plays one of them on a set, unless the set has its own way of doing it. */
export const playShared = (set, id, take) =>
  set.own?.[id] ? set.own[id](take) : sounds[id](hold(take, set.hands));
