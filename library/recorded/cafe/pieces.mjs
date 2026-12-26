// What Café is made of: a corner table and the counter behind it. Cups and
// saucers, spoons, glasses, a grinder, steam, and the till.
// See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, strikes } = pieceList();
export { pieces };

const metal = { mellow: 11 };
for (const [id, at] of [
  [406431, 0.04],
  [406437, 0.098],
  [406441, 0.032],
  [406443, 0.054],
  [406445, 0.05],
  [406438, 0.028],
  [406436, 0.032],
  [406432, 0.05],
])
  strikes("spoon", `fsd:${id}`, [at], 0.24, metal);
const china = { mellow: 5 };
for (const [id, at] of [
  [406716, 0.698],
  [406717, 0.43],
  [406718, 1.06],
  [406719, 1.164],
  [406722, 1.21],
])
  strikes("clink", `fsd:${id}`, [at], 0.24, { mellow: 9 });
// A cup that's put down: on wood, and on its saucer.
strikes("cup", "fsd:377500", [0.524], 0.3, china);
strikes("cup", "fsd:365519", [1.526, 1.662], 0.3, china);
strikes("cup", "fsd:418523", [2.182, 2.364], 0.17, china);
strikes("saucer", "fsd:406720", [2.984], 0.44, { mellow: 7 });
strikes("saucer", "fsd:214191", [0.036, 0.488], 0.36, { mellow: 7 });
strikes("saucer", "fsd:365519", [0.4], 0.3, { mellow: 7 });
strikes("lid", "fsd:389685", [0.802, 1.124], 0.3, china);
strikes("tap", "fsd:60467", [0.006], 0.12, china);
strikes("tap", "fsd:60469", [0.018], 0.3, china);
strikes("tap", "fsd:60473", [0.056], 0.4, china);
strikes("jar", "fsd:211393", [0.586, 1.118, 1.648, 0.852, 0.06], 0.1, china);
// A spoon against wine glasses, each with its own pitch.
for (const [tone, id] of Object.entries({
  Eb4: 255619,
  "F#4": 255624,
  G4: 255622,
  Bb4: 255659,
  B4: 255658,
  Eb5: 255662,
  "F#5": 255652,
  "G#5": 255650,
  A5: 255651,
  C6: 255654,
  D6: 255648,
  F6: 255668,
}))
  add("glass", `fsd:${id}`, [[0, 1.8]], {
    mellow: 12,
    octave: 0,
    tone,
    fade: [1, 900],
  });
// Behind the counter.
add("steam", "fsd:398077", [[0.34, 1.6]], { ...flows, mellow: 9 });
add("steam", "fsd:90143", [[0, 1.1]], { ...flows, mellow: 7 });
add(
  "pour",
  "fsd:432775",
  [
    [0.35, 1.9],
    [2.7, 4.6],
  ],
  flows,
);
add(
  "grind",
  "fsd:418790",
  [
    [3.4, 5.4],
    [18, 20],
  ],
  flows,
);
strikes("knock", "fsd:418792", [17.12], 0.32, { low: 70 });
add("stir", "fsd:379137", [[0.12, 0.72]], { mellow: 8 });
strikes("cutlery", "fsd:365491", [0.904, 1.46, 3.94], 0.3, { mellow: 10 });
add(
  "bag",
  "fsd:345035",
  [
    [0.02, 0.7],
    [0.62, 1.4],
  ],
  { ...flows, mellow: 9 },
);
add("fizz", "fsd:405425", [[0, 0.5]], { ...flows, mellow: 9 });
add("bell", "fsd:96521", [[0.1, 2.4]], {
  mellow: 10,
  fade: [1, 900],
  tone: true,
});
add("till", "fsd:209578", [[0.07, 2.2]], { mellow: 7, fade: [1, 600] });
add("door", "fsd:394625", [[0, 2]], { ...flows, mellow: 10, fade: [2, 700] });
