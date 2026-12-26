// Puts one sound of a recorded preset together, from the pieces its recipe names,
// and makes it as loud and as long as that moment may be, like every other
// preset. Nothing is echoed: it's as close as it was recorded.
import { join } from "node:path";
import { limits } from "../moments.mjs";
import { bankIn, deskFor, play } from "../bank/desk.mjs";
import { between, shelf } from "../bank/stage.mjs";
import { ready } from "../studio.mjs";

const banks = new Map();
export function bankOf(id) {
  if (!banks.has(id))
    banks.set(id, bankIn(join(process.cwd(), "library", "recorded", id)));
  return banks.get(id);
}

/** How much of all that's heard is over 5 kHz, in decibels. */
function edgeOf(sound) {
  const energy = (sides) =>
    sides.reduce((sum, side) => side.reduce((a, x) => a + x * x, sum), 0);
  return (
    10 * Math.log10(energy(between(sound, 5000, 0, 2)) / energy(sound) + 1e-9)
  );
}

/**
 * Takes the edge off, as far as it's needed. A microphone is nearer to a key or
 * a cup than ears ever are, and what's heard fifty times a day can't be sharp.
 * Only what's over the limit changes, so what was soft stays as it was.
 */
function calm(sound, most) {
  for (let less = 0; less < 24; less += 1.5) {
    const now = less ? shelf(sound, 3400, -less, "high") : sound;
    if (edgeOf(now) <= most) return now;
  }
  return shelf(sound, 3400, -24, "high");
}

/** `take` counts from 0: the same moment, played once more. */
export function compose(set, moment, take = 0) {
  // It has to be there when it's pressed, so little is heard before the hit.
  const c = deskFor(`${set.id} ${moment.id} ${take}`, {
    bank: bankOf(set.id),
    pre: 6,
    before: 9,
  });
  const { sound } = play(c, (c) => set.sounds[moment.id](c, take));
  return ready(
    calm(sound, set.edge ?? -9).map((side) => Float64Array.from(side)),
    limits[moment.plays],
    set.floor,
  );
}
