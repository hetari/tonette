// Goes through what was made and names what's wrong: `node library/check.mjs`.
import { readFileSync } from "node:fs";
import { apart } from "./measure.mjs";
import { limits } from "./moments.mjs";
import { presets } from "./presets.mjs";

const heard = JSON.parse(readFileSync("library/out/heard.json", "utf8"));
/** Presets sound as they do in the package, so only how they're finished is checked. */
const isPreset = ({ set }) => presets.some(({ id }) => id === set);
const wrong = [];
const nameOf = ({ set, id, take }) =>
  `${set}/${id}${take > 1 ? `-${take}` : ""}`;
const say = (one, what) => wrong.push(`${nameOf(one)}: ${what}`);
for (const one of heard) {
  const { loud, long } = limits[one.plays];
  if (Math.abs(one.loud - loud) > 0.8)
    say(one, `${one.loud.toFixed(1)} dB instead of ${loud}`);
  if (one.long > long) say(one, `${one.long.toFixed(2)} s, over ${long}`);
  if (one.peak > -0.9) say(one, `peaks at ${one.peak.toFixed(1)} dB`);
  if (isPreset(one)) continue;
  if (one.loud - one.small > 6.5)
    say(one, `${(one.loud - one.small).toFixed(1)} dB lost on a phone`);
  if (one.mono < -3) say(one, `${one.mono.toFixed(1)} dB lost in mono`);
  if (one.sharp > -2.5 && one.plays !== "faint")
    say(one, `sharp: ${one.sharp.toFixed(1)} dB of it is over 5 kHz`);
}
const own = heard.filter((one) => !isPreset(one));
const pairs = [];
for (let i = 0; i < own.length; i++)
  for (let j = i + 1; j < own.length; j++) {
    const [a, b] = [own[i], own[j]];
    // Takes of one moment are meant to be alike.
    if ((a.set === b.set) !== (a.id === b.id)) pairs.push([apart(a, b), a, b]);
  }
pairs.sort((a, b) => a[0] - b[0]);
const alike = pairs.filter(([far]) => far < 4);
console.log(`${wrong.length} wrong\n${wrong.join("\n")}`);
console.log(`\n${alike.length} pairs too alike; the closest:`);
for (const [far, a, b] of pairs.slice(0, 22))
  console.log(far.toFixed(1), nameOf(a), nameOf(b));
