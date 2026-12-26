// What Carnival is made of: a street band without a single note in it. Congas
// and bongos, two cowbells, agogo bells, claves, a scraper, beads, shakers,
// a tambourine, a big drum and the leader's whistle.
// See ../../bank/list.mjs.
import { flows, pieceList } from "../../bank/list.mjs";

const { pieces, add, strikes } = pieceList();
export { pieces };

const struck = "Idiophones/Struck Idiophones";
const skins = "Membranophones/Struck Membranophones";
const all = (name, from, files, at, how) =>
  files
    .split(" ")
    .forEach((file) => add(name, `vcsl:${from}${file}`, [at], how));

// Open tones ring, and the hand stays on the others.
const open = { fade: [1, 260] };
const shut = { fade: [1, 110] };
all(
  "quinto",
  `${skins}/Conga/Quinto_HitN_`,
  "v3_rr1_Sum v3_rr2_Sum v2_rr1_Sum",
  [0, 0.6],
  open,
);
all(
  "conga",
  `${skins}/Conga/Conga_HitN_`,
  "v3_rr1_Sum v3_rr2_Sum v2_rr1_Sum",
  [0, 0.6],
  open,
);
all(
  "tumba",
  `${skins}/Conga/Tumba_HitN_`,
  "v3_rr1_Sum v3_rr2_Sum v4_rr1_Sum",
  [0, 0.65],
  open,
);
all(
  "palm",
  `${skins}/Conga/`,
  "Quinto_HitFM1_v2_rr1_Sum Quinto_HitFM1_v2_rr2_Sum Conga_HitFM_v2_rr1_Sum Conga_HitFM_v2_rr2_Sum Tumba_HitFM_v3_rr1_Sum Tumba_HitFM_v3_rr2_Sum",
  [0, 0.35],
  shut,
);
all(
  "high",
  `${skins}/Bongos/BongoH_Hit1_`,
  "v3_rr1_Mid v3_rr2_Mid v2_rr1_Mid",
  [0, 0.5],
  open,
);
all(
  "low",
  `${skins}/Bongos/BongoL_Hit1_`,
  "v3_rr1_Mid v3_rr2_Mid v2_rr1_Mid",
  [0, 0.5],
  open,
);
all(
  "dry",
  `${skins}/Bongos/BongoH_HitMuted1_`,
  "v3_rr1_Mid v3_rr2_Mid v2_rr1_Mid v2_rr2_Mid",
  [0, 0.25],
  shut,
);
all(
  "dull",
  `${skins}/Bongos/BongoL_HitMuted2_`,
  "v3_rr1_Mid v3_rr2_Mid v2_rr1_Mid",
  [0, 0.25],
  shut,
);
all(
  "big",
  `${skins}/Frame Drum/HDrumL_Hit_`,
  "v3_rr1_Sum v3_rr2_Sum",
  [0, 0.9],
  { fade: [1, 400] },
);

const metal = { mellow: 6 };
all(
  "cow",
  `${struck}/Cowbells/Cowbell1_Normal_`,
  "v2_rr1_Mid v3_rr1_Mid",
  [0, 0.7],
  { ...metal, fade: [1, 300] },
);
all("cow", `${struck}/Cowbells/Cowbell1_Hit_`, "v2_rr1_Mid", [0, 0.7], {
  ...metal,
  fade: [1, 300],
});
all(
  "cow-low",
  `${struck}/Cowbells/Cowbell2_Normal_`,
  "v2_rr1_Mid v3_rr1_Mid",
  [0, 0.7],
  { ...metal, fade: [1, 300] },
);
all(
  "cow-shut",
  `${struck}/Cowbells/Cowbell1_Muted_`,
  "v2_rr1_Mid v3_rr1_Mid",
  [0, 0.22],
  { ...metal, ...shut },
);
all("cow-shut", `${struck}/Cowbells/Cowbell2_Muted_`, "v2_rr1_Mid", [0, 0.22], {
  ...metal,
  ...shut,
});
all(
  "agogo-high",
  `${struck}/Agogo Bells/Agogo_High_`,
  "v1_rr1_Mid v2_rr1_Mid",
  [0, 0.9],
  { mellow: 9, fade: [1, 400] },
);
all(
  "agogo-low",
  `${struck}/Agogo Bells/Agogo_Low_`,
  "v1_rr1_Mid v2_rr1_Mid",
  [0, 0.9],
  { mellow: 9, fade: [1, 400] },
);
all("clave", `${struck}/Claves/Legacy/claves_`, "mf mf_2 mf_3 mp", [0, 0.3], {
  mellow: 8,
  fade: [1, 120],
});

const scraped = { ...flows, mellow: 5 };
add("scrape", `vcsl:${struck}/Guiro/Guiro_Fast_rr1_Mid`, [[0, 0.36]], scraped);
add("scrape", `vcsl:${struck}/Guiro/Guiro_Med_rr1_Mid`, [[0, 0.72]], scraped);
add(
  "scrape",
  `vcsl:${struck}/Guiro/Guiro_Slow_rr2_Mid`,
  [[0.78, 1.24]],
  scraped,
);
strikes("tap", `vcsl:${struck}/Guiro/Guiro_Hit_rr1_Mid`, [0.006], 0.2, metal);
strikes("tap", `vcsl:${struck}/Guiro/Guiro_Hit_rr2_Mid`, [0.006], 0.2, metal);
const sand = { mellow: 12 };
all("bead", `${struck}/Cabasa/Cabasa1_Hit_`, "rr1_Mid rr2_Mid", [0, 0.12], {
  ...sand,
  ...shut,
});
all(
  "rub",
  `${struck}/Cabasa/Cabasa1_Rub_`,
  "v1_rr1_Mid v2_rr1_Mid v2_rr2_Mid v1_rr2_Mid",
  [0, 0.3],
  { ...flows, ...sand },
);
all(
  "shake",
  `${struck}/Shaker, Large/LShaker_`,
  "Hit_rr1_Mid Hit_rr2_Mid",
  [0, 0.3],
  { mellow: 8, ...shut },
);
all(
  "shake",
  `${struck}/Shaker, Large/LShaker_Shake1D_`,
  "rr2_Mid rr3_Mid",
  [0.03, 0.4],
  { ...flows, mellow: 8 },
);
all(
  "jingle",
  `${struck}/Tambourine `,
  "1/Tamb1_Hit_v2_rr1_Mid 2/Tamb2_Hit_v2_rr2_Mid 2/Tamb2_Hit_v1_rr1_Mid",
  [0, 0.5],
  { mellow: 9, fade: [1, 220] },
);
all("rattle", `${struck}/Vibraslap/Legacy/vibraslap_`, "rr1 rr4", [0, 1.3], {
  mellow: 6,
  fade: [1, 600],
});
const breath = { ...flows, mellow: 8 };
add(
  "whistle",
  "vcsl:Aerophones/Edge-blown Aerophones/Ball Whistle/Main_BallWhistle_Short-001",
  [[0, 0.32]],
  breath,
);
add(
  "whistle",
  "vcsl:Aerophones/Edge-blown Aerophones/Ball Whistle/Main_BallWhistle_Long-001",
  [[0, 1.25]],
  breath,
);
