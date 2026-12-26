// What Upright is made of: one old upright piano, played softly, with its own
// wood, pedals and lid, and the music on its stand. See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, notes, strikes } = pieceList();
export { pieces };

const piano = "Chordophones/Zithers/Upright Piano, Knight";
const TONES = ["C#", "F", "A"];
const played = (how) =>
  Object.fromEntries(
    [2, 3, 4, 5, 6].flatMap((octave) =>
      TONES.map((tone) => [
        `${tone}${octave}`,
        `${piano}/Sustains/Player_${how}_rr1_${tone}${octave}`,
      ]),
    ),
  );
// Its maker counts octaves from one lower.
const strings = { at: [0, 2.6], octave: 1, fade: [1, 500] };
// Softly, as if there's felt between the hammers and the strings.
notes("felt", "vcsl", played("vl1"), { ...strings, mellow: 2 });
notes("full", "vcsl", played("vl2"), { ...strings });
// Its highest keys are more wood than string. Without the string, that's what
// any of them sounds like under a finger.
for (const how of ["vl1", "vl2"])
  for (const tone of ["A6", "C#6", "F6", "A5"])
    add(
      "wood",
      `vcsl:${piano}/Sustains/Player_${how}_rr1_${tone}`,
      [[0, 0.22]],
      {
        high: tone === "A5" ? 1100 : 1500,
        low: 90,
        fade: [1, 120],
      },
    );
const pedal = (way, at) =>
  `vcsl:${piano}/Pedal/${way}/Player_Ped${way}_00${at}`;
strikes("down", pedal("On", 3), [0.034], 0.32, { low: 70 });
strikes("down", pedal("On", 2), [0.05], 0.3, { low: 70 });
strikes("up", pedal("Off", 0), [0.106], 0.34, { low: 70 });
strikes("up", pedal("Off", 2), [0.038], 0.34, { low: 70 });
// The lid over the keys.
strikes("lid", "fsd:104023", [1.925, 3.03], 0.36, { mellow: 6 });
strikes("lid", "fsd:104024", [0.055], 0.3, { mellow: 6 });
const paper = { ...flows, low: 150 };
add("page", "foley:00296", [[1.02, 1.55]], paper);
add("page", "foley:01270", [[0.9, 1.5]], paper);
add("page", "foley:00996", [[0.5, 1.05]], paper);
