// Writes down where every piece is from, in the sources.json beside each list
// of pieces: who recorded it, what they called it, and its page.
// `node library/bank/sources.mjs`, after anything in a pieces.mjs has changed.
// It stops at a recording that isn't in the public domain. Needs the
// recordings (docs/recordings.md).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { recorded } from "../recorded/index.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const recordings = `${root}library/recordings`;

/** A row of a CSV file, whose texts may have commas in them. */
const cells = (row) =>
  [...row.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(
    ([, quoted, plain]) => quoted?.replaceAll('""', '"') ?? plain,
  );

const [head, ...rows] = readFileSync(
  `${recordings}/foleyset/foleyset_metadata.csv`,
  "utf8",
)
  .trim()
  .split(/\r?\n/)
  .map(cells);
const foley = new Map(
  rows.map((row) => [
    row[0].replace(".wav", ""),
    Object.fromEntries(head.map((key, i) => [key, row[i]])),
  ]),
);
const fsd = Object.assign(
  {},
  ...["dev", "eval"].map((part) =>
    JSON.parse(
      readFileSync(
        `${recordings}/fsd50k/${part}_clips_info_FSD50K.json`,
        "utf8",
      ),
    ),
  ),
);

const freely = "http://creativecommons.org/publicdomain/zero/1.0/";
const from = {
  fsd(id) {
    const { title, uploader, license } = fsd[id];
    if (license !== freely) throw new Error(`${id} isn't CC0: ${license}`);
    return {
      title,
      by: uploader,
      at: `https://freesound.org/people/${encodeURIComponent(uploader)}/sounds/${id}/`,
      in: "FSD50K",
    };
  },
  foley(id) {
    const { description, username, url } = foley.get(id);
    return { title: description, by: username, at: url, in: "FoleySet" };
  },
  vsco: (path) => ({ title: path, by: "Versilian Studios", in: "VSCO 2 CE" }),
  vcsl: (path) => ({ title: path, by: "Versilian Studios", in: "VCSL" }),
};

const everyone = new Set();
let every = 0;
/** The bank of the real things, and that of each recorded preset. */
for (const folder of ["bank", ...recorded.map(({ id }) => `recorded/${id}`)]) {
  const { pieces } = await import(`../${folder}/pieces.mjs`);
  const about = JSON.parse(
    readFileSync(`${root}library/${folder}/about.json`, "utf8"),
  );
  const sources = new Map();
  for (const id of Object.keys(about)) {
    const { source } = pieces[id];
    if (!sources.has(source)) {
      const [where, ...rest] = source.split(":");
      sources.set(source, { ...from[where](rest.join(":")), pieces: [] });
    }
    sources.get(source).pieces.push(id);
  }
  const list = [...sources.values()].sort(
    (a, b) => a.in.localeCompare(b.in) || a.by.localeCompare(b.by),
  );
  writeFileSync(
    `${root}library/${folder}/sources.json`,
    `${JSON.stringify(list, null, 1)}\n`,
  );
  for (const { by } of list) everyone.add(by);
  every += list.length;
  console.log(`${folder}: ${list.length} recordings`);
}
console.log(`${every} recordings by ${everyone.size} people`);
