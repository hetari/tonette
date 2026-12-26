// What Storybook is made of: a very small orchestra that sits beside a picture
// book. A plucked violin, a recorder, an ocarina that can slide, a bassoon, a
// glockenspiel, a triangle, a few blocks of wood, and the book's own pages.
// See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, notes, strikes } = pieceList();
export { pieces };

const struck = "Idiophones/Struck Idiophones";
const blown = "Aerophones/Edge-blown Aerophones";
const each = (tones, path) =>
  Object.fromEntries(tones.split(" ").map((tone) => [tone, path(tone)]));

const pizz = "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5";
// Everything's plucked twice, so that it's never the very same note again.
for (const again of [1, 2])
  notes(
    "pizz",
    "vsco",
    each(
      pizz,
      (tone) => `Strings/Solo Violin/Pizz/LLVln_Pizz_${tone}_f_RR${again}`,
    ),
    { at: [0, 1], fade: [1, 400], mellow: 4 },
  );
// These makers count octaves from one lower.
notes(
  "pipe",
  "vcsl",
  each(
    "C4 D4 E4 F#4 G#4 A#4 C5 D5 E5 F#5",
    (tone) =>
      `${blown}/Baroque Soprano Recorder/Staccato/SopRecorder_Stac_${tone}_rr1_Main`,
  ),
  { at: [0, 0.7], octave: 1, fade: [2, 60], mellow: 4 },
);
notes(
  "whistle",
  "vcsl",
  each(
    "A#4 C5 D5 A5",
    (tone) => `${blown}/Ocarina, Small/Sustain/ocarina_${tone}_sustain0`,
  ),
  { at: [0, 2.2], octave: 1, tight: true, fade: [3, 60], mellow: 4 },
);
notes(
  "bear",
  "vsco",
  each(
    "D1 F1 A1 C2 D#2 E2 G2 A2 C3",
    (tone) => `Woodwinds/Bassoon/stac/PSBassoon_${tone}_v2_rr1`,
  ),
  { at: [0, 0.8], octave: 1, fade: [2, 80] },
);
notes(
  "bells",
  "vcsl",
  {
    G4: `${struck}/Glockenspiel/glock_soft_G4_01`,
    C5: `${struck}/Glockenspiel/glock_soft_C5_02`,
    G5: `${struck}/Glockenspiel/glock_soft_G5_01`,
    C6: `${struck}/Glockenspiel/glock_soft_C6_01`,
    G6: `${struck}/Glockenspiel/glock_soft_G6_01`,
  },
  { at: [0, 2], octave: 1, fade: [1, 900], mellow: 4 },
);
strikes(
  "ting",
  `vcsl:${struck}/Triangles/Legacy/1/triangle1_hit_mp`,
  [0.084],
  1.9,
  { mellow: 9, fade: [1, 900] },
);
strikes(
  "ting",
  `vcsl:${struck}/Triangles/Legacy/2/triangle2_hit_mp`,
  [0.058],
  1.9,
  { mellow: 9, fade: [1, 900] },
);
strikes(
  "tink",
  `vcsl:${struck}/Triangles/Legacy/1/triangle1_hit_mp_muted2`,
  [0.022],
  0.5,
  { mellow: 9, fade: [1, 300] },
);
strikes(
  "tink",
  `vcsl:${struck}/Triangles/Legacy/1/triangle1_hit_mp_muted3`,
  [0.114],
  0.5,
  { mellow: 9, fade: [1, 300] },
);

// Feet.
const block = `vcsl:${struck}/Woodblock/wood_click`;
strikes("toe", `${block}_pp_rr1`, [0.006], 0.2);
strikes("toe", `${block}_pp_rr2`, [0.034], 0.2);
strikes("toe", `${block}_pp_rr3`, [0.014], 0.2);
strikes("block", `${block}_mp`, [0.022], 0.26);
strikes("block", `${block}_f_rr1`, [0.006], 0.26);
strikes("block", `${block}_f_rr2`, [0.014], 0.26);
strikes("block", `${block}3_vl2`, [0.012], 0.26);
const box = `vcsl:${struck}/Cajon/Cajon_hit`;
add("thud", `${box}1_mp_rr1`, [[0, 0.4]], { fade: [1, 160] });
add("thud", `${box}1_mp_rr2`, [[0, 0.4]], { fade: [1, 160] });
add("thud", `${box}2_mp_rr1`, [[0, 0.4]], { fade: [1, 160] });

const paper = { ...flows, low: 150, mellow: 4 };
add("page", "foley:01471", [[0, 0.66]], paper);
add(
  "page",
  "foley:01765",
  [
    [0.02, 0.62],
    [0.7, 1.3],
  ],
  paper,
);
add("page", "foley:01532", [[0.55, 1.35]], paper);
add("page", "foley:01614", [[0.2, 0.95]], paper);
add("page", "foley:00996", [[0.3, 1.2]], paper);
// A cork that comes out of a little bottle.
strikes("pop", "fsd:434143", [2.084, 3.46, 5.424, 0.672], 0.3, { low: 60 });
add("bubble", "foley:09963", [
  [0, 0.42],
  [0.64, 0.93],
  [1.2, 1.65],
]);
const toy = `vcsl:${struck}/Ratchet/Ratchet2`;
add("wind", `${toy}_Slow_rr1_Mid`, [[0, 1.2]], { mellow: 8 });
add("wind", `${toy}_Crank_v1_rr1_Mid`, [[0, 0.8]], { mellow: 8 });
add("coin", "fsd:423335", [[0, 1]], { mellow: 6 });
add("coin", "fsd:423334", [[0, 1]], { mellow: 6 });
