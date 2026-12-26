// What Baroque is made of: a writing room in an old house. A harpsichord, a
// quill, small brass clasps and locks, velvet and coins.
// See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, notes, strikes } = pieceList();
export { pieces };

const zithers = "Chordophones/Zithers";
const close = "C2 D2 E2 G#2 C3 E3 G#3 C4 E4".split(" ");
const high = "F#4 G#4 A#4 C5 D5 F#5 G#5".split(" ");
// Both of their makers count octaves from one lower.
notes(
  "quill",
  "vcsl",
  {
    ...Object.fromEntries(
      close.map((tone) => [
        tone,
        `${zithers}/Harpsichord, French/Sustains/Harpsi2_Normal_${tone}_rr1_Main`,
      ]),
    ),
    ...Object.fromEntries(
      high.map((tone) => [
        tone,
        `${zithers}/Harpsichord, Flemish/Sustains/High/HarpsiRH_High_Far_${tone}_rr1`,
      ]),
    ),
  },
  { at: [0, 2.4], octave: 1, fade: [1, 700], mellow: 3 },
);

// Little boxes and their clasps.
add(
  "clasp",
  "foley:05831",
  [
    [0.33, 0.6],
    [0.9, 1.2],
    [1.88, 2.18],
  ],
  { mellow: 5, fade: [1, 90] },
);
add(
  "clasp",
  "foley:02531",
  [
    [0.02, 0.4],
    [1.78, 2.15],
    [3.95, 4.35],
  ],
  { mellow: 5, fade: [1, 90] },
);
add(
  "clasp",
  "foley:02821",
  [
    [0.01, 0.4],
    [1.45, 1.85],
    [2.91, 3.3],
  ],
  { mellow: 5, fade: [1, 90] },
);
// A lock that's as old as the door, and its key.
add(
  "lock",
  "foley:00827",
  [
    [0.03, 0.9],
    [1.28, 1.9],
    [2.63, 3.4],
    [4.06, 4.75],
  ],
  { mellow: 4 },
);
add(
  "turn",
  "foley:03194",
  [
    [0.74, 1.5],
    [3.47, 4],
  ],
  { mellow: 4 },
);
add("velvet", "foley:00337", [[0, 1]], { ...flows, low: 120 });
add("velvet", "foley:00795", [[0, 1]], { ...flows, low: 120 });
add("velvet", "foley:01821", [[0, 1]], { ...flows, low: 120 });
add("velvet", "foley:00088", [[0, 1]], { ...flows, low: 120 });
add("silk", "foley:00354", [[0, 0.8]], { ...flows, low: 150 });
add("silk", "foley:00576", [[0, 0.8]], { ...flows, low: 150 });
// Ink on heavy paper.
add(
  "write",
  "foley:00039",
  [
    [0.07, 0.6],
    [1.53, 2.1],
    [3.02, 3.6],
  ],
  { ...flows, low: 200 },
);
add(
  "write",
  "fsd:257518",
  [
    [0.08, 0.5],
    [0.58, 0.86],
  ],
  { ...flows, low: 200 },
);
strikes("dot", "fsd:392153", [3.522, 0.396, 0.78], 0.09, { mellow: 6 });
add("sheet", "foley:01122", [[0.78, 1.25]], { ...flows, low: 150 });
add("sheet", "foley:00253", [[0.6, 1.1]], { ...flows, low: 150 });
add("sheet", "foley:00405", [[0.36, 0.8]], { ...flows, low: 150 });
add("coin", "fsd:423335", [[0, 1]], { mellow: 6 });
add("coin", "fsd:423331", [[0, 1]], { mellow: 6 });
add("coin", "fsd:423334", [[0, 1]], { mellow: 6 });
add(
  "coins",
  "foley:03550",
  [
    [1.45, 1.89],
    [3.37, 4.2],
  ],
  { mellow: 4 },
);
// A seal pressed into wax, and wood.
strikes("seal", "fsd:389692", [1.728, 4.764, 5.966, 3.804], 0.14);
strikes("chest", "fsd:117556", [0.52, 2.46], 0.4);
add("door", "fsd:402464", [[6.15, 6.75]]);
strikes("match", "fsd:423809", [0.176], 0.8, { mellow: 6, fade: [1, 400] });
