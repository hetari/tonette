// What Workshop is made of: a carpenter's bench with a vise on it. Hammers and
// planks, ratchets, a saw, a tape measure, a toolbox, and a steel drum that's
// hung up to call everyone for lunch. See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, strikes } = pieceList();
export { pieces };

// A hammer on wood: short and dry.
strikes("thock", "fsd:408763", [5.806, 5.504, 0.772, 1.83, 5.25], 0.16, {
  low: 90,
});
strikes("mallet", "fsd:408762", [1.774, 2.75, 3.52, 4.14, 4.68], 0.34);
// A nail that goes in.
strikes("nail", "fsd:420105", [10.542, 11.92, 24.166, 28.982], 0.3, {
  mellow: 6,
});
strikes("plank", "fsd:386222", [3.006, 8.934, 12.048, 15.002], 0.3, {
  mellow: 4,
});
strikes("click", "fsd:108849", [7.482, 10.886, 12.534, 14.196, 17.584], 0.07, {
  mellow: 7,
});
add("ratchet", "fsd:386205", [[0.07, 0.62]], { mellow: 7 });
add(
  "ratchet",
  "fsd:386202",
  [
    [0, 0.62],
    [2.92, 3.45],
  ],
  { mellow: 7 },
);
strikes("tape", "fsd:345092", [0.486, 1.784, 2.698, 2.862], 0.12, {
  mellow: 6,
});
strikes("tape", "fsd:344596", [2.212], 0.12, { mellow: 6 });
strikes("latch", "fsd:386195", [0.196, 0.34], 0.2, { mellow: 6 });
strikes("latch", "fsd:386196", [0.174], 0.2, { mellow: 6 });
strikes("case", "fsd:386402", [0.168], 0.42, { mellow: 4 });
strikes("case", "fsd:386403", [0.006, 0.606], 0.36, { mellow: 4 });
strikes("chest", "fsd:386404", [0.048], 0.5);
strikes("chest", "fsd:386406", [0.008, 0.254], 0.24);
strikes("steel", "fsd:386213", [0.068], 0.3, { mellow: 6 });
strikes("steel", "fsd:386214", [0.006], 0.3, { mellow: 6 });
strikes("steel", "fsd:386218", [0.006, 0.256], 0.24, { mellow: 6 });
add(
  "saw",
  "fsd:404060",
  [
    [12.75, 12.93],
    [13.09, 13.26],
    [13.43, 13.6],
    [13.77, 13.95],
    [14.11, 14.28],
  ],
  { ...flows, fade: [4, 40] },
);
add(
  "file",
  "fsd:420107",
  [
    [7.77, 7.9],
    [7.92, 8.05],
    [8.08, 8.2],
  ],
  { ...flows, fade: [4, 40], mellow: 5 },
);
add("saw-run", "fsd:404060", [[12.75, 14.3]], flows);

const drums = "Idiophones/Struck Idiophones/Brake Drum/BrakeDrum";
// Hit with something soft. It's an instrument here, so it's tuned by hand.
add("drum", `vcsl:${drums}1_YarnM_v1_rr1_Mid`, [[0, 2.2]], {
  octave: 0,
  tone: "C6",
  fade: [1, 900],
});
add("drum", `vcsl:${drums}2_Susp_v1_rr1_Mid`, [[0, 2.2]], {
  octave: 0,
  tone: "E5",
  fade: [1, 900],
});
const anvil = "Idiophones/Struck Idiophones/Anvil/Anvil_Hit";
add("anvil", `vcsl:${anvil}2_v1_rr1_Mid`, [[0, 1.8]], {
  octave: 0,
  tone: "Eb6",
  mellow: 12,
  fade: [1, 800],
});
add("anvil", `vcsl:${anvil}3_v1_rr1_Mid`, [[0, 1.4]], {
  octave: 0,
  tone: "Eb6",
  mellow: 12,
  fade: [1, 600],
});
