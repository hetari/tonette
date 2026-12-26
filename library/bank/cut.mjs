// Cuts the pieces in `pieces.mjs` out of the recordings they're from, and puts
// them in library/bank/pieces: `node library/bank/cut.mjs`, or with names after
// it for only those. `--of upright` cuts those of a recorded preset, in
// library/recorded/upright. The recordings themselves are large and aren't in
// the repository (`library/recordings`, see docs/recordings.md). Needs ffmpeg.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { note, RATE, weighted } from "../studio.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const asks = process.argv.slice(2);
const of = asks[0] === "--of" && asks.splice(0, 2)[1];
const folder = `${root}library/${of ? `recorded/${of}` : "bank"}`;
const { pieces } = await import(`${folder}/pieces.mjs`);
const from = {
  fsd: (id) => `fsd50k/${id}.wav`,
  foley: (id) => `foleyset/${id}.wav`,
  vsco: (path) => `VSCO-2-CE/${path}.wav`,
  vcsl: (path) => `VCSL/${path}.wav`,
};
const fileOf = (source) => {
  const [where, ...rest] = source.split(":");
  return `${root}library/recordings/${from[where](rest.join(":"))}`;
};

const db = (much) => 10 ** (much / 20);

/** One side, in 16 bits: where a sound is put, is decided when it's played. */
function toMono(side) {
  const file = Buffer.alloc(44 + side.length * 2);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + side.length * 2, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(1, 22);
  file.writeUInt32LE(RATE, 24);
  file.writeUInt32LE(RATE * 2, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(side.length * 2, 40);
  side.forEach((x, i) => file.writeInt16LE(Math.round(x * 32767), 44 + i * 2));
  return file;
}

function read({ source, at = [0, 12], clean = 0, low = 40, high, mellow }) {
  const [start, end] = at;
  const filters = [
    `highpass=f=${low}`,
    high && `lowpass=f=${high},lowpass=f=${high}`,
    // Takes the hiss of the microphone down, not out: that would be heard.
    clean && `afftdn=nr=${clean}:nf=-50:tn=1`,
    // A microphone right beside it hears more of its edge than ears do.
    mellow && `highshelf=f=3800:width_type=q:width=0.6:g=${-mellow}`,
    `atrim=start=${start}:end=${end}`,
  ].filter(Boolean);
  const args = [
    ...["-v", "error", "-i", fileOf(source), "-af", filters.join(",")],
    ...["-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"],
  ];
  return new Promise((done, fail) => {
    const parts = [];
    let said = "";
    const run = spawn("ffmpeg", args);
    run.stdout.on("data", (part) => parts.push(part));
    run.stderr.on("data", (part) => (said += part));
    run.on("close", (code) => {
      if (code) return fail(new Error(`${source}: ${said}`));
      const all = Buffer.concat(parts);
      done(
        Float64Array.from({ length: all.length >> 2 }, (_, i) =>
          all.readFloatLE(i * 4),
        ),
      );
    });
  });
}

/** Those that are bowed or blown swell, and are there when they start. */
const SWELLS = /^(horn|trumpet|trombone|tuba|cello|violin)-\d+$/;

/** Where it's hit: the first moment that's nearly as loud as the loudest one. */
function hitOf(side, flow, share) {
  const heard = weighted(side);
  const size = Math.round(RATE * (flow ? 0.04 : 0.002));
  const loud = [];
  for (let i = 0; i + size <= heard.length; i += size) {
    let sum = 0;
    for (let k = i; k < i + size; k++) sum += heard[k] ** 2;
    loud.push(sum);
  }
  const most = Math.max(...loud);
  // What passes is there when it's loudest.
  const first = flow
    ? loud.indexOf(most) + 0.5
    : loud.findIndex((now) => now > most * share);
  return (first * size * 1000) / RATE;
}

/** Where something that has no strike in it is really there. */
function startOf(side) {
  const size = Math.round(RATE * 0.005);
  const loud = [];
  for (let i = 0; i + size <= side.length; i += size) {
    let sum = 0;
    for (let k = i; k < i + size; k++) sum += side[k] ** 2;
    loud.push(Math.sqrt(sum));
  }
  const most = Math.max(...loud);
  const first = loud.findIndex((now) => now > most * 0.28);
  return Math.max(0, (first - 1) * size);
}

/** How loud its loudest 60 ms are to ears, in decibels. */
function loudOf(side) {
  const heard = weighted(side);
  const size = Math.min(Math.round(RATE * 0.06), heard.length);
  let sum = 0;
  let most = 0;
  for (let i = 0; i < heard.length; i++) {
    sum += heard[i] ** 2;
    if (i >= size) sum -= heard[i - size] ** 2;
    most = Math.max(most, sum);
  }
  return 10 * Math.log10(most / (RATE * 0.06) + 1e-12);
}

/** How much of one pitch there is in a part of it. */
function much(side, from, n, hz) {
  let re = 0;
  let im = 0;
  for (let i = 0; i < n; i++) {
    const x = side[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
    re += x * Math.cos((2 * Math.PI * hz * i) / RATE);
    im += x * Math.sin((2 * Math.PI * hz * i) / RATE);
  }
  return Math.hypot(re, im);
}

/**
 * How high it is. An instrument's note is known, but for how far out of tune it
 * is. `octave` is how many of them its maker counts from somewhere else. A bell
 * is as high as its strongest pitch.
 */
function pitchOf(side, hit, { tone, octave = 1 }) {
  const from = Math.round(((hit + 60) / 1000) * RATE);
  const n = Math.min(Math.round(RATE * 0.34), side.length - from);
  const best = (list, score) =>
    list.map((hz) => [score(hz), hz]).sort((a, b) => b[0] - a[0])[0][1];
  const near = (hz, cents, step) =>
    Array.from(
      { length: 2 * Math.floor(cents / step) + 1 },
      (_, i) => hz * 2 ** ((i * step - cents) / 1200),
    );
  if (tone === true) {
    const all = near(1700, 2000, 12);
    const rough = best(all, (hz) => much(side, from, n, hz));
    return best(near(rough, 14, 2), (hz) => much(side, from, n, hz));
  }
  return best(near(note(tone) * 2 ** octave, 60, 4), (hz) =>
    [1, 2, 3].reduce((sum, k) => sum + much(side, from, n, hz * k), 0),
  );
}

async function make(id) {
  const piece = pieces[id];
  let side = await read(piece);
  if (piece.tight) side = side.slice(startOf(side));
  const n = side.length;
  if (!n) throw new Error(`${id} is empty`);
  const [soft, end] = piece.fade ?? [2, 30];
  const a = Math.min(Math.round((soft / 1000) * RATE), n >> 2);
  const b = Math.min(Math.round((end / 1000) * RATE), n >> 1);
  for (let i = 0; i < a; i++) side[i] *= i / a;
  for (let i = 0; i < b; i++)
    side[n - 1 - i] *= Math.sin(((i / b) * Math.PI) / 2) ** 2;
  let most = 1e-9;
  for (const x of side) most = Math.max(most, Math.abs(x));
  for (let i = 0; i < n; i++) side[i] *= db(-1) / most;
  const hit =
    piece.hit ??
    hitOf(side, piece.flow, piece.swells || SWELLS.test(id) ? 0.04 : 0.2);
  writeFileSync(`${folder}/pieces/${id}.wav`, toMono(side));
  return {
    hit: Math.round(hit * 10) / 10,
    loud: Math.round(loudOf(side) * 10) / 10,
    ...(piece.flow && { flow: true }),
    ...(piece.tone && {
      hz: Math.round(pitchOf(side, hit, piece) * 100) / 100,
    }),
  };
}

const asked = Object.keys(pieces).filter(
  (id) => !asks.length || asks.some((name) => id.startsWith(name)),
);
mkdirSync(`${folder}/pieces`, { recursive: true });
const list = `${folder}/about.json`;
const hits = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {};
const left = [...asked];
await Promise.all(
  Array.from({ length: Math.max(2, availableParallelism() - 3) }, async () => {
    for (let id = left.shift(); id; id = left.shift())
      hits[id] = await make(id);
  }),
);
writeFileSync(
  list,
  `${JSON.stringify(Object.fromEntries(Object.keys(pieces).map((id) => [id, hits[id]])), null, 1)}\n`,
);
console.log(`${asked.length} pieces cut`);
