// What Typewriter is made of: one desk, with two typewriters on it, a stapler,
// a punch, a bell, paper and a pencil. See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, strikes } = pieceList();
export { pieces };

// Steel on steel, from as near as they were recorded, is sharper than anyone
// hears their own typewriter.
const steel = { mellow: 7 };
const brass = { mellow: 13, tone: true };

// A portable, one key at a time, up and back.
strikes(
  "key",
  "fsd:360603",
  [13.474, 6.762, 7.774, 14.902, 16.17, 10.19, 9.058, 6.55, 18.188],
  0.18,
  { mellow: 5 },
);
// Its lighter keys, further away from the ribbon.
strikes(
  "light",
  "fsd:320571",
  [1.334, 1.506, 2.71, 2.954, 4.258, 5.894, 12.252, 13.104, 16.078],
  0.1,
  { mellow: 5 },
);
// An older one that's hit hard.
strikes("hard", "fsd:363701", [9.684, 1.098, 0.336, 9.858, 9.97], 0.16, steel);
strikes("clack", "fsd:240839", [6.25, 1.626, 0.776, 13.092], 0.17, {
  mellow: 10,
});
// The space bar, down and up again.
add("space", "fsd:433600", [
  [0.017, 0.24],
  [1.74, 2],
]);
add("space", "fsd:433599", [
  [0.031, 0.26],
  [1.377, 1.64],
]);
// The tabulator's lever: two clicks close together.
add("lever", "fsd:433597", [[0, 0.42]], { mellow: 11 });
add("lever", "fsd:433598", [[0, 0.42]], { mellow: 11 });
// The roller, a notch at a time, and turned all the way.
strikes("notch", "fsd:424902", [1.836, 2.278, 2.514, 2.768], 0.055, {
  mellow: 4,
});
strikes("catch", "fsd:424902", [4.476], 0.16, { mellow: 16 });
add("roll", "fsd:424902", [[0.28, 2.2]], flows);
// The carriage: pushed back, and home against its stop.
add("carriage", "fsd:406238", [[2.16, 2.98]], { ...flows, clean: 8 });
strikes("home", "fsd:345955", [2.388], 0.42);
strikes("home", "fsd:318686", [0.168], 0.5);
// The bell near the end of a line.
add("bell", "fsd:433596", [[0.018, 1.25]], { ...brass, fade: [1, 300] });
add("bell", "fsd:406243", [[0.014, 1.05]], { ...brass, fade: [1, 300] });
add("bell", "fsd:318687", [[0.032, 0.9]], { ...brass, fade: [1, 250] });
add("desk-bell", "fsd:221515", [[0.27, 2.6]], {
  ...brass,
  mellow: 8,
  fade: [1, 700],
});
// Things around it.
strikes("staple", "foley:00614", [0.228, 0.492], 0.24);
strikes("staple", "foley:02705", [0.304, 0.73], 0.24);
strikes("staple", "foley:04674", [0.254, 3.874], 0.17);
strikes("staple", "foley:02128", [3.436, 3.898], 0.22);
strikes("punch", "fsd:431439", [0.266, 0.024], 0.22);
strikes("cards", "fsd:412550", [0.306], 0.3);
// Only the paper, without the table under it.
const paper = { ...flows, low: 150 };
add("page", "foley:01614", [[0.2, 0.75]], paper);
add("page", "foley:01122", [[0.08, 0.62]], paper);
add("page", "foley:00296", [[0.2, 0.85]], paper);
add("page", "foley:01270", [[0.3, 0.95]], paper);
add("sheet", "fsd:211246", [[0.42, 1.5]], flows);
add("crumple", "fsd:334201", [[0.06, 0.6]], flows);
add("crumple", "fsd:211004", [[0.68, 1.55]], flows);
add("tear", "foley:02220", [[0.12, 0.85]], flows);
add("tear", "foley:02500", [[0.02, 0.8]], flows);
add("pencil", "foley:06574", [[0.01, 0.45]], flows);
add("pencil", "foley:09024", [[0.03, 0.6]], flows);
add("pencil", "foley:06539", [[0.1, 0.62]], flows);
add("pencil", "foley:02423", [[0.18, 0.7]], flows);
strikes("tap", "fsd:392153", [3.522, 0.396, 0.78], 0.1, { mellow: 8 });
strikes("drawer", "foley:07999", [0.692], 0.45);
