// What Lounge is made of: a late set in a small bar. A vibraphone, a double bass
// that's plucked, brushes, and the snaps and glasses at the tables.
// See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, notes, strikes } = pieceList();
export { pieces };

const struck = "Idiophones/Struck Idiophones";
const bars = "F2 A2 C3 E3 G3 B3 D4 F4 A4 C5 E5".split(" ");
const vibes = (how, turn = {}) =>
  Object.fromEntries(
    bars.map((tone) => [
      tone,
      `${struck}/Vibraphone/${how[0].toUpperCase() + how.slice(1)} Mallets/Vibes_${how}_${tone}_v2_rr${turn[tone] ?? 1}_Main`,
    ]),
  );
// Both of their makers count octaves from one lower.
notes("vibes", "vcsl", vibes("soft"), {
  at: [0, 2.6],
  octave: 1,
  fade: [1, 700],
});
notes("mallet", "vcsl", vibes("hard"), {
  at: [0, 2.4],
  octave: 1,
  fade: [1, 700],
  mellow: 3,
});
for (const turn of [1, 2])
  notes(
    turn === 1 ? "bass" : "bass-again",
    "vsco",
    Object.fromEntries(
      "G0 A#0 C1 D1 E1 F#1 G#1 A1 C#2 E2 G#2 B2"
        .split(" ")
        .map((tone) => [
          tone,
          `Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_${tone}_v1_rr${turn}`,
        ]),
    ),
    { at: [0, 1.5], octave: 1, fade: [1, 500] },
  );

// Fingers, each from another hand.
strikes("snap", "fsd:364718", [0.368], 0.2, { mellow: 4 });
strikes("snap", "fsd:364719", [0.4], 0.2, { mellow: 4 });
strikes("snap", "fsd:364721", [0.512], 0.2, { mellow: 4 });
strikes("snap", "fsd:364722", [0.654], 0.2, { mellow: 4 });
strikes("snap", "fsd:364725", [0.392], 0.2, { mellow: 4 });
strikes("snap", "fsd:325265", [0.382], 0.2, { mellow: 4 });
const drum = "Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2";
for (const turn of [1, 2]) {
  add("rim", `vcsl:${drum}_stick_v1_rr${turn}_Mid`, [[0, 0.24]], {
    fade: [1, 90],
  });
  add("skin", `vcsl:${drum}_taps_v4_rr${turn}_Mid`, [[0, 0.26]], {
    fade: [1, 120],
  });
  add("tom", `vcsl:${drum}_HitNS_v2_rr${turn}_Mid`, [[0, 0.4]], {
    fade: [1, 200],
  });
  // The two cymbals: closed with a foot, and touched with a stick.
  add(
    "foot",
    `vcsl:${struck}/Hi-Hat Cymbal/HiHat_Close_rr${turn}_Mid`,
    [[0, 0.3]],
    { mellow: 9, fade: [1, 150] },
  );
  for (const v of [1, 2])
    add(
      "tick",
      `vcsl:${struck}/Hi-Hat Cymbal/HiHat_HitC_v${v}_rr${turn}_Mid`,
      [[0, 0.24]],
      { mellow: 11, fade: [1, 130] },
    );
  add(
    "open",
    `vcsl:${struck}/Hi-Hat Cymbal/HiHat_HitO_rr${turn}_Mid`,
    [[0, 1.6]],
    { mellow: 13, fade: [1, 900] },
  );
}
strikes("brush", "fsd:20299", [3.496, 3.958, 4.774, 5.43, 7.428, 7.904], 0.26);
add("sweep", "fsd:125018", [[0.12, 0.72]], { ...flows, mellow: 6 });
add("sweep", "fsd:125017", [[0.42, 1.05]], { ...flows, mellow: 4 });
strikes("ice", "fsd:119917", [1.482, 1.844, 2.364, 5.908], 0.16, {
  mellow: 7,
  low: 300,
});
strikes("ice", "fsd:406251", [1.494, 1.898], 0.16, { mellow: 7, low: 300 });
strikes("glass", "fsd:348279", [0.394], 0.9, {
  mellow: 6,
  tone: true,
  fade: [1, 400],
});
strikes("lighter", "fsd:378644", [0.594], 0.22, { mellow: 9 });
strikes("lighter", "fsd:349364", [2.47, 9.79], 0.2, { mellow: 9 });
