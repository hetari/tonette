// What Teahouse is made of: a room with sliding doors. A dan tranh, which is a
// zither with a bridge under each string, bamboo, a slit drum, small clay cups
// and their lids, water, a bowl that sings and bells no bigger than a hand.
// See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, notes, strikes } = pieceList();
export { pieces };

const zither = "Chordophones/Zithers/Dan Tranh";
const struck = "Idiophones/Struck Idiophones";
// Its maker counts octaves from one lower.
const strings = (kind, tones) =>
  Object.fromEntries(
    tones
      .split(" ")
      .map((tone) => [
        tone.toUpperCase(),
        `${zither}/${kind.replace("*", tone)}`,
      ]),
  );
notes(
  "tranh",
  "vcsl",
  strings(
    "Normal/*_mf_1",
    "C#2 D#2 F#2 G#2 b2 C#3 D#3 F#3 G#3 B3 C#4 D#4 F#4 G#4 B4",
  ),
  { at: [0, 2.2], octave: 1, fade: [1, 800], mellow: 3 },
);
// The other hand shakes the string, behind the bridge.
notes(
  "sway",
  "vcsl",
  strings("Vibrato/*_vib_mf_1", "F#2 G#2 B2 C#3 D#3 F#3 G#3 B3 C#4 D#4"),
  { at: [0, 2.2], octave: 1, fade: [1, 800], mellow: 3 },
);
// All of the strings, one after another.
add("rise", `vcsl:${zither}/Gliss/Gliss_Up_Med_mf_1`, [[0.02, 1.7]], {
  ...flows,
  fade: [4, 300],
  mellow: 3,
});
add("rise", `vcsl:${zither}/Gliss/Gliss_Up_Med_ff_1`, [[0.02, 1.7]], {
  ...flows,
  fade: [4, 300],
  mellow: 5,
});
add("fall", `vcsl:${zither}/Gliss/Gliss_Dwn_Med_mf_1`, [[0, 1.7]], {
  ...flows,
  fade: [4, 300],
  mellow: 3,
});
add("fall", `vcsl:${zither}/Gliss/Gliss_Dwn_Med_ff_1`, [[0, 1.7]], {
  ...flows,
  fade: [4, 300],
  mellow: 5,
});
add("hand", `vcsl:${zither}/FX/FX_05c`, [[0, 0.5]], {
  fade: [1, 260],
  mellow: 5,
});

for (const file of [
  "LogDrumHi_MedM_v2_rr1_Sum",
  "LogDrumHi_MedM_v1_rr1_Sum",
  "LogDrumHi_MedM_v3_rr1_Sum",
])
  add("log", `vcsl:${struck}/Slit Drum/${file}`, [[0, 0.5]], {
    fade: [1, 200],
  });
for (const file of [
  "LogDrumLo_MedM_v2_rr1_Sum",
  "LogDrumLo_MedM_v1_rr1_Sum",
  "LogDrumLo_MedM_v3_rr1_Sum",
])
  add("log-low", `vcsl:${struck}/Slit Drum/${file}`, [[0, 0.6]], {
    fade: [1, 260],
  });
// Canes that knock against each other.
for (const file of ["mf", "mf_2", "mp", "mf_3"])
  add("bamboo", `vcsl:${struck}/Claves/Legacy/claves_${file}`, [[0, 0.3]], {
    fade: [1, 110],
    mellow: 8,
  });
// Two bits of hard wood that say where a phrase ends.
strikes("clap", `vcsl:${struck}/Woodblock/wood_click2_mp`, [0.008], 0.24, {
  mellow: 6,
});
strikes("clap", `vcsl:${struck}/Woodblock/wood_click3_vl1`, [0.02], 0.24, {
  mellow: 6,
});

const clay = { mellow: 8 };
strikes("cup", "fsd:406717", [1.286], 0.2, clay);
strikes("cup", "fsd:365519", [1.526, 1.662], 0.15, clay);
strikes("cup", "fsd:406722", [3.37], 0.15, clay);
strikes("touch", "fsd:406716", [0.698], 0.5, { mellow: 11 });
strikes("touch", "fsd:406717", [0.43], 0.5, { mellow: 11 });
strikes("touch", "fsd:60475", [0.008, 0.846], 0.16, clay);
strikes("lid", "fsd:389685", [0.802], 0.24, clay);
strikes("lid", "fsd:389685", [1.07], 0.32, clay);
strikes("lid", "fsd:214191", [0.488], 0.36, clay);
strikes("drip", "fsd:386440", [0.666, 2.074, 5.572, 8.128], 0.28, {
  low: 200,
  mellow: 4,
});
strikes("drip", "fsd:420221", [1.622], 0.14, { low: 200, mellow: 4 });
strikes("drip", "fsd:388284", [5.594], 0.2, { low: 200, mellow: 4 });
add("pour", "fsd:163731", [[0.86, 1.78]], { ...flows, low: 250, mellow: 5 });
const paper = { ...flows, low: 110, mellow: 4 };
add(
  "slide",
  "fsd:413027",
  [
    [0.5, 1.3],
    [5.5, 6.3],
  ],
  paper,
);
add(
  "slide",
  "fsd:413028",
  [
    [0.7, 1.5],
    [5.9, 6.7],
  ],
  paper,
);
strikes("stop", "fsd:413027", [7.724], 0.26, { low: 90, mellow: 4 });
strikes("stop", "fsd:413028", [7.706, 9.13], 0.26, { low: 90, mellow: 4 });

notes(
  "bowl",
  "fsd",
  { "C#4": 417116, C5: 415136 },
  { at: [0, 2.6], octave: 0, fade: [2, 1100], mellow: 6 },
);
for (const [tone, file] of Object.entries({
  "F#7": "HB_1",
  E7: "HB_2",
  B6: "HB_3",
}))
  add("bell", `vcsl:${struck}/Hand Bells, Nepalese/${file}`, [[0, 2.2]], {
    octave: 0,
    tone,
    fade: [1, 1000],
    mellow: 8,
  });
add("wind", "fsd:273883", [[0, 2.4]], {
  octave: 0,
  tone: "C7",
  fade: [1, 1000],
  mellow: 8,
});
add(
  "coins",
  "foley:03550",
  [
    [1.45, 1.89],
    [3.37, 4.2],
  ],
  { mellow: 7 },
);
strikes("seal", "fsd:389692", [4.764, 5.966], 0.14);
