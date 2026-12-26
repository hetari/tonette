// Leaves out the pieces that no sound plays: `node library/bank/tidy.mjs`.
// Run it before committing, as each is a file in the repository. A piece that's
// wanted after all comes back with `node library/bank/cut.mjs` and its name,
// or with `--of` and the name of its preset.
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { moments, takesOf } from "../moments.mjs";
import { bankOf, compose as playOn } from "../recorded/compose.mjs";
import { recorded } from "../recorded/index.mjs";
import { compose as thing } from "../things/compose.mjs";
import { sounds as things } from "../things/sounds.mjs";
import { played } from "./desk.mjs";

const nameOf = (id) => id.slice(0, id.lastIndexOf("-"));

/** Leaves only what's needed in a folder of pieces. */
function tidy(folder, needed) {
  const list = `${folder}/about.json`;
  const about = JSON.parse(readFileSync(list, "utf8"));
  // A sound that's put higher or lower takes another note of its instrument.
  const instruments = new Set(
    [...needed].filter((id) => about[id].hz).map(nameOf),
  );
  const kept = Object.entries(about).filter(
    ([id, { hz }]) => needed.has(id) || (hz && instruments.has(nameOf(id))),
  );
  const ids = new Set(kept.map(([id]) => `${id}.wav`));
  const gone = readdirSync(`${folder}/pieces`).filter((file) => !ids.has(file));
  for (const file of gone) rmSync(`${folder}/pieces/${file}`);
  writeFileSync(list, `${JSON.stringify(Object.fromEntries(kept), null, 1)}\n`);
  console.log(
    `${folder.split("/").at(-1)}: ${kept.length} pieces are played, ${gone.length} left out`,
  );
}
const library = fileURLToPath(new URL("..", import.meta.url));

for (const one of things)
  for (let i = 0; i < (one.takes ?? 3); i++) thing(one, i);

for (const set of recorded) {
  for (const moment of moments)
    for (let i = 0; i < takesOf(set, moment.id); i++) playOn(set, moment, i);
  tidy(`${library}recorded/${set.id}`, new Set(bankOf(set.id).played()));
}
tidy(`${library}bank`, new Set(played()));
