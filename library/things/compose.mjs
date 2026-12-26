// Puts the sound of a real thing together, from the pieces its recipe names, and
// makes it as loud as the rest of the library.
import { db, deskFor, play } from "../bank/desk.mjs";
import { finished } from "../bank/stage.mjs";
import { loudness } from "../studio.mjs";

export const most = (side) =>
  side.reduce((a, x) => Math.max(a, Math.abs(x)), 0);

/** One take of a sound, from 0. */
export function compose({ id, level, pre, before, recipe }, i) {
  const c = deskFor(`${id} ${i}`, { pre, before });
  const played = play(c, recipe(i));
  const done = finished({ ...played, level: -24 });
  // By how the rest of the library is measured, and never into its ceiling.
  const top = Math.max(...done.sound.map(most));
  const gain = Math.min(db(level - loudness(...done.sound)), db(-2) / top);
  return {
    ...done,
    sound: done.sound.map((side) => side.map((x) => x * gain)),
  };
}
