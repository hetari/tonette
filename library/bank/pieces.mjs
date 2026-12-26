// Every piece of a recording that the sounds of real things are made of: which
// recording, and from which second to which. `cut.mjs` cuts them. All of the
// recordings are in the public domain (CC0), and `sources.json` says who made
// each. Add nothing here that isn't.

/** What's cut, by its name: `velvet-1`, `velvet-2` and so on. */
export const pieces = {};
const counts = {};

/** Adds spans of one recording under a name: `[from, to]` in seconds. */
function add(name, source, spans, how = {}) {
  for (const at of spans) {
    counts[name] = (counts[name] ?? 0) + 1;
    pieces[`${name}-${counts[name]}`] = { source, at, ...how };
  }
}
/** One whole recording after another. */
const whole = (name, where, ids, how) =>
  ids
    .split(" ")
    .forEach((id) => add(name, `${where}:${id}`, [how?.at ?? [0, 12]], how));

// What passes is lined up by its middle, and what's struck by its start.
const flow = { flow: true, fade: [6, 40] };

// ---- Cloth, cork, doors and metal ----

whole(
  "velvet",
  "foley",
  "00337 00762 00795 01423 00597 01821 00088 01224 00857",
  flow,
);

whole(
  "flick",
  "foley",
  "01251 01310 01344 00732 00688 00980 01660 01279 00558 00876",
  flow,
);

add("cork", "fsd:434143", [
  [0.58, 1.1],
  [2, 2.5],
  [3.44, 4],
  [8.8, 9.35],
  [11.8, 12.4],
]);
add("pull", "fsd:347353", [[0.65, 2.93]], flow);

add("door-open", "fsd:402464", [[0.34, 3]], flow);
add("door-open", "foley:00724", [[0.04, 1.3]]);
add("door-close", "fsd:402464", [[6.15, 6.79]]);
add("door-close", "foley:00724", [[2.7, 4]]);
add("door-close", "foley:00054", [[2.45, 3.5]]);
add("knock", "fsd:389798", [
  [0, 0.48],
  [0.49, 0.87],
]);
add("knock", "foley:02487", [[0, 0.31]]);
add("knock", "foley:05032", [[0.14, 0.8]]);
add("lid", "fsd:104024", [[0, 1.4]]);
add("lid", "fsd:104023", [
  [2.66, 3.6],
  [3.44, 4.2],
]);
add("drawer", "fsd:389682", [
  [4.28, 5.1],
  [8.46, 9.2],
]);
add("drawer", "foley:00150", [[0.95, 2.45]]);
add("drawer", "foley:00155", [
  [0.42, 2],
  [3.74, 4.9],
]);

add("coin", "fsd:423335", [[0, 1.05]]);
add("coin", "fsd:423331", [[0, 1.05]]);
add("coin", "fsd:423334", [[0, 1.05]]);
add("coin", "fsd:423336", [[0, 0.8]]);
add("coin", "fsd:423337", [[0, 0.5]]);
add("coins", "foley:03550", [
  [1.45, 1.89],
  [3.37, 4.25],
]);

add("coin-flip", "foley:06311", [[0.05, 0.98]]);

add("crown", "fsd:414260", [
  [0.25, 0.9],
  [1.28, 1.8],
  [2.06, 2.8],
  [3.03, 3.6],
]);

add("lock", "foley:00827", [
  [0.03, 1.1],
  [1.28, 1.9],
  [1.8, 2.6],
  [2.63, 3.5],
  [4.06, 4.75],
]);

add("clasp", "foley:05831", [
  [0.33, 0.78],
  [0.9, 1.4],
  [1.88, 2.2],
]);
add("clasp", "foley:02531", [
  [0.02, 0.6],
  [1.78, 2.4],
  [3.95, 4.5],
]);
add("clasp", "foley:02821", [
  [0.01, 0.52],
  [1.45, 2.07],
  [2.91, 3.64],
]);

add(
  "paper",
  "foley:01568",
  [
    [0.36, 2.6],
    [2.46, 3.47],
  ],
  flow,
);
whole("paper", "foley", "00384", flow);
whole(
  "page",
  "foley",
  "00253 00405 01471 00296 01614 01765 00996 01532 01122 01270",
  flow,
);
add("tear", "foley:02220", [[0.07, 1]], flow);
whole("tear", "foley", "02500", flow);

add("pencil", "foley:02423", [
  [0.17, 1.72],
  [2.1, 3],
  [3.98, 4.88],
]);
whole("pencil", "foley", "06574 09024");
whole("zip", "foley", "01302 01571 01937 03511", flow);
// Struck once: how high it is, is measured when it's cut.
const bell = { tone: true, fade: [1, 500] };

// ---- Paper and machines ----

add(
  "type",
  "fsd:406241",
  [
    [1.288, 1.54],
    [2.278, 2.6],
    [3.962, 4.4],
    [5.076, 5.4],
    [5.926, 6.19],
    [6.192, 6.42],
    [6.7, 7.1],
    [8.7, 9.15],
    [9.47, 9.9],
  ],
  { clean: 8, fade: [1, 60] },
);
add("type-bell", "fsd:433596", [[0, 1.2]], { tone: true });
add("type-bell", "fsd:406243", [[0, 1.05]], { tone: true });
add("type-bell", "fsd:204466", [[0, 1.45]], { tone: true });
add("carriage", "fsd:424902", [[0.12, 3.95]], flow);
add("carriage", "fsd:406238", [[0.65, 3.27]], { ...flow, clean: 10 });
add("carriage-stop", "fsd:424902", [[4.36, 4.9]]);
whole("tab", "fsd", "433597 433598");
add("tab", "fsd:433599", [[1.3, 1.72]]);
add("tab", "fsd:433600", [[1.69, 2.1]]);
add("shutter", "fsd:390620", [[2.35, 2.95]]);
add("shutter", "fsd:404844", [[1.87, 2.18]]);
add("shutter", "fsd:404845", [[2.3, 2.63]]);
add("shutter", "fsd:409093", [[2.73, 3.2]]);
add("shutter", "fsd:409094", [[2.98, 3.58]]);
add("shutter", "fsd:409095", [[1.6, 2.08]]);
add("shutter", "fsd:412542", [[2.37, 2.86]]);
add("shutter", "fsd:412545", [[2, 2.5]]);
add("shutter", "fsd:155385", [[4.33, 4.76]]);
add("advance", "fsd:390620", [
  [0.26, 1.2],
  [1.2, 1.78],
]);
add("advance", "fsd:390621", [[0.02, 0.95]]);
add("advance", "fsd:404844", [[0.68, 1.27]]);
add("advance", "fsd:404845", [[0.36, 1.2]]);
add("advance", "fsd:409095", [[0.63, 1.27]]);
add("advance", "fsd:151798", [[1.4, 2.4]]);
add("dial", "fsd:412546", [
  [0.68, 0.88],
  [0.92, 1.09],
  [1.72, 1.86],
  [1.99, 2.2],
  [2.64, 2.8],
]);

add("adder", "fsd:396467", [
  [0, 1.03],
  [0.99, 2.24],
]);
add("receiver", "fsd:269379", [
  [3.8, 4.7],
  [8.1, 8.9],
  [10.37, 10.75],
]);

add("timer", "fsd:209698", [[14.17, 16.95]]);
add(
  "timer-tick",
  "fsd:396427",
  [0.712, 2.084, 3.452, 4.834, 6.206, 7.562, 8.922].map((from) => [
    from,
    from + 0.21,
  ]),
);
add("ratchet", "fsd:386202", [
  [0, 0.62],
  [1.39, 1.95],
  [2.92, 3.45],
]);
add("ratchet", "fsd:386205", [
  [0, 1],
  [1.6, 2.48],
]);
add("cabinet", "fsd:108268", [
  [3.46, 6.2],
  [6.5, 8.66],
]);
add("cabinet", "fsd:185842", [
  [0.1, 1.4],
  [2, 3.7],
]);
add("switch", "fsd:249931", [[0.68, 1.2]]);
add("switch", "foley:00540", [[3.67, 4.2]], { clean: 8 });
add("switch", "foley:01038", [
  [1.52, 1.99],
  [3.88, 4.43],
]);
add("switch", "foley:00859", [
  [0.16, 0.72],
  [3.8, 4.6],
]);
add("switch", "foley:00456", [
  [0, 0.6],
  [1.35, 1.95],
  [3.3, 3.9],
]);
add("switch", "foley:01899", [
  [0.13, 0.55],
  [1.32, 1.83],
]);
add("switch", "foley:00066", [
  [0.13, 0.5],
  [0.96, 1.5],
]);
add("rotary", "foley:00032", [
  [0.09, 0.53],
  [1.32, 1.95],
]);
add("radio", "foley:03331", [
  [0.1, 0.9],
  [1.65, 2.4],
]);
add("tuning", "foley:03762", [[2.5, 4]], { ...flow, clean: 8 });
add("clunk", "fsd:117556", [
  [0.5, 1],
  [2.44, 2.9],
]);

add("counter-bell", "fsd:221515", [[0.24, 3.9]], bell);
add("counter-bell", "fsd:96521", [[0.1, 3.6]], bell);
add("counter-bell", "fsd:149270", [[0.05, 2.35]], bell);

// ---- Water, wood and bubbles ----

add("log", "fsd:386222", [
  [2.99, 3.6],
  [5.97, 6.6],
  [8.9, 9.5],
  [12.02, 12.7],
  [14.98, 15.7],
]);
add("log", "fsd:386226", [[0, 0.45]]);

add("drop", "fsd:420220", [
  [0, 0.45],
  [1.15, 1.44],
  [1.83, 2.4],
]);
add("drop", "fsd:386440", [
  [0.65, 0.97],
  [2.06, 2.36],
  [3.22, 3.58],
  [5.55, 5.86],
  [8.11, 8.4],
]);
whole("drop", "foley", "01884 06305");
add("drop", "fsd:420221", [
  [1.03, 1.24],
  [1.61, 1.76],
]);
add("plop", "fsd:50623", [
  [0.08, 0.65],
  [1.74, 2.34],
  [4.2, 4.66],
  [5.39, 5.93],
  [7.19, 7.63],
  [8.67, 9.2],
]);
add("plop", "fsd:174795", [
  [0.23, 1.1],
  [4.57, 5.7],
]);
add("plop", "fsd:174798", [[0.16, 1.26]]);
whole("splash", "fsd", "404829 398038 398039 391949");
add("splash", "fsd:164595", [[0.87, 1.76]]);
whole("splash", "foley", "01181 01231");

whole("bubble", "foley", "08237 07359 09692");
add("bubble", "foley:09963", [
  [0, 0.42],
  [0.64, 0.93],
  [1.2, 1.65],
]);

// ---- Instruments ----
// Each is named after the note its maker gave it. What it really is, is
// measured when it's cut, and `desk.mjs` tunes the nearest one.

const vcsl = "vcsl:";

const CYMBAL = `${vcsl}Idiophones/Struck Idiophones`;
const ring = { fade: [1, 700] };

const MBIRA = `${vcsl}Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit`;
for (const key of [
  ...["B2_k8", "C#3_k7", "D#3_k6", "F#3_k5", "G#3_k4", "B3_k3", "C#4_k2"],
  ...["D#4_k13", "F#4_k14", "A4_k1", "B4_k15"],
])
  add("kalimba", `${MBIRA}_${key}_vl3_rr2`, [[0, 2]], {
    tone: key.split("_")[0],
    ...ring,
  });
for (const hit of ["hit1_f_rr1", "hit1_mp_rr1", "hit2_f_rr1"])
  add("box", `${CYMBAL}/Cajon/Cajon_${hit}`, [[0, 0.5]]);
for (const hit of ["Claves1_Hit_v2", "Claves2_Hit_v2", "Claves1_Hit_v3"])
  add("sticks", `${CYMBAL}/Claves/${hit}_rr1_Mid`, [[0, 0.4]]);
