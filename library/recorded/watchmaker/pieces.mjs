// What Watchmaker is made of: a bench under a lamp. Watches and clocks that
// tick, wind and strike, the clicks of small steel parts, the steel comb of a
// music box and a few chimes. See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, notes, strikes } = pieceList();
export { pieces };

const steel = { mellow: 7 };
strikes(
  "tick",
  "fsd:256212",
  [13.51, 0.512, 11.51, 14.51, 15.512, 16.512],
  0.09,
  steel,
);
// A clock on the wall: one way, and the other way.
strikes("tock", "fsd:198965", [0.288, 0.952, 3.624, 4.292, 4.956, 5.63], 0.2, {
  mellow: 5,
});
strikes("pocket", "fsd:403001", [0.036, 1.03], 0.12, steel);
// A key that winds a spring, one click of the ratchet at a time.
strikes("notch", "fsd:336606", [0.276, 0.502, 0.746, 1.036, 1.4], 0.1, steel);
strikes("notch", "fsd:336607", [0.328, 0.652, 0.984, 1.432], 0.1, steel);
add(
  "wind",
  "fsd:414260",
  [
    [0.25, 0.9],
    [1.28, 1.8],
    [2.06, 2.8],
  ],
  steel,
);
add("whirr", "fsd:162804", [[0.03, 0.55]], { ...flows, ...steel });
add(
  "spring",
  "fsd:171233",
  [
    [1.71, 2.42],
    [3.08, 3.9],
  ],
  { ...flows, ...steel },
);
// The case of a pocket watch, and small parts laid down.
strikes("snap", "foley:01187", [0.32], 0.2, steel);
strikes("snap", "foley:01738", [0.1], 0.24, steel);
strikes("snap", "foley:01179", [0.124], 0.24, steel);
strikes("snap", "foley:07442", [0.122], 0.2, steel);
strikes("snap", "foley:03133", [0.426], 0.2, steel);
strikes("snap", "foley:02657", [0.204, 3.574], 0.14, steel);
strikes("snap", "foley:04686", [2.484], 0.2, steel);
strikes(
  "part",
  "fsd:392070",
  [1.262, 1.884, 2.808, 3.436, 4.504, 7.988],
  0.22,
  { mellow: 9 },
);
strikes("tray", "foley:05369", [0.12, 0.36], 0.22);
strikes("glass", "fsd:427389", [0.09], 0.5, { mellow: 9, fade: [1, 250] });
// The coiled gong of a clock that's stood on a mantelpiece since before the war.
add(
  "gong",
  "fsd:388309",
  [
    [6.24, 7.78],
    [9.341, 10.88],
    [10.91, 13.3],
  ],
  { octave: 0, tone: "A#5", mellow: 4, fade: [1, 800] },
);
// And the one that wakes you up.
add("alarm", "fsd:139958", [[5.6, 7.4]], { ...flows, mellow: 14 });

const chimes = "F#3 G#3 A#3".split(" ");
notes(
  "chime",
  "vcsl",
  Object.fromEntries(
    chimes.map((tone) => [
      tone,
      `Idiophones/Struck Idiophones/Hand Chimes/sus_${tone}_r01_main`,
    ]),
  ),
  { at: [0, 2.4], octave: 1, fade: [1, 800], mellow: 3 },
);
// So small that its maker's octaves are six too low.
notes(
  "comb",
  "vcsl",
  Object.fromEntries(
    "G0 A0 B0 C1 D1 E1 F#1 G1 A1"
      .split(" ")
      .map((tone) => [
        tone,
        `Idiophones/Struck Idiophones/Tubular Glockenspiel/${tone}_quiet1`,
      ]),
  ),
  { at: [0, 1.6], octave: 6, fade: [1, 600], mellow: 8 },
);
