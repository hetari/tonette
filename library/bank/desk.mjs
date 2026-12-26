// Where recordings become a sound: layers of real things, each put on the
// moment it belongs to. Nothing is echoed. What's heard is what was recorded,
// as close as it was recorded.
//
// Every layer is `[piece, at, level, more]`. `at` is in milliseconds from the
// frame it's for, so 0 is the frame itself and -40 a little before. A piece
// knows when it's hit, or when what passes is closest, and that's what's put
// there. `level` is in decibels next to the others, as loud as ears hear it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { note, RATE, Take } from "../studio.mjs";
import {
  between,
  by,
  db,
  looped,
  mix,
  msOf,
  placed,
  shape,
  shelf,
  wrapped,
} from "./stage.mjs";

const frames = (ms) => Math.round((ms / 1000) * RATE);

/** The pieces in one folder: what's known about each, and what's in them. */
export function bankIn(folder) {
  const about = JSON.parse(readFileSync(join(folder, "about.json"), "utf8"));
  const kept = new Map();
  /** The pieces of an instrument, by how high they are. */
  const notes = {};
  for (const [id, { hz }] of Object.entries(about)) {
    if (!hz) continue;
    const name = id.slice(0, id.lastIndexOf("-"));
    (notes[name] ??= []).push({ id, hz });
  }
  return {
    about,
    notes,
    load(id) {
      if (!about[id]) throw new Error(`There's no piece called ${id}`);
      if (!kept.has(id)) {
        const file = readFileSync(join(folder, "pieces", `${id}.wav`));
        kept.set(
          id,
          Float64Array.from(
            { length: (file.length - 44) / 2 },
            (_, i) => file.readInt16LE(44 + i * 2) / 32767,
          ),
        );
      }
      return kept.get(id);
    },
    /** Which pieces were played, to know which of them are needed. */
    played: () => [...kept.keys()],
  };
}
const own = bankIn(join(process.cwd(), "library", "bank"));
export const played = own.played;

/** A motor that gets faster or slower on its way, from one rate to another. */
function bent(side, [from, to]) {
  const out = [];
  let at = 0;
  while (at < side.length - 1) {
    const k = Math.floor(at);
    out.push(side[k] + (side[k + 1] - side[k]) * (at - k));
    at += from * (to / from) ** (at / side.length);
  }
  return Float64Array.from(out);
}

/** Faster or slower, as a tape is: `rate` 2 is an octave up and half as long. */
function turned(side, rate) {
  if (Math.abs(rate - 1) < 1e-4) return side;
  // What would fold back when it's faster is taken off first.
  const from =
    rate > 1.02 ? between([side], 0, (RATE / 2 / rate) * 0.92, 2)[0] : side;
  const n = Math.floor((side.length - 1) / rate);
  return Float64Array.from({ length: n }, (_, i) => {
    const at = i * rate;
    const k = Math.floor(at);
    const t = at - k;
    const a = from[k - 1] ?? 0;
    const b = from[k] ?? 0;
    const c = from[k + 1] ?? 0;
    const d = from[k + 2] ?? 0;
    return (
      b +
      0.5 *
        t *
        (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
    );
  });
}

/**
 * Longer or shorter without getting lower or higher. Short stretches are laid
 * over each other, and each is moved a little to where it fits the last best.
 */
function stretched(side, by) {
  if (Math.abs(by - 1) < 0.01) return side;
  const size = frames(46);
  const half = size >> 1;
  const seek = frames(11);
  const n = Math.round(side.length * by);
  const out = new Float64Array(n + size);
  const much = new Float64Array(n + size);
  let last = 0;
  for (let to = 0; to < n; to += half) {
    const ideal = Math.round(to / by);
    let from = ideal;
    if (to) {
      let best = -Infinity;
      for (let move = -seek; move <= seek; move += 6) {
        let sum = 0;
        let own = 1e-9;
        for (let i = 0; i < half; i += 5) {
          const x = side[ideal + move + i] ?? 0;
          sum += x * (side[last + half + i] ?? 0);
          own += x * x;
        }
        const fits = sum / Math.sqrt(own);
        if (fits > best) {
          best = fits;
          from = ideal + move;
        }
      }
    }
    for (let i = 0; i < size; i++) {
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / size);
      out[to + i] += (side[from + i] ?? 0) * w;
      much[to + i] += w;
    }
    last = from;
  }
  return out.slice(0, n).map((x, i) => x / Math.max(much[i], 0.2));
}

/** Those that go on for as long as they're played, and can be made to go on. */
const HELD =
  /^(horn|trumpet|trombone|tuba|cello|violin|cello-trem|violin-trem|roll|cymbal-swell)-\d+$/;

/** Short notes stop when they're let go of, and not when the hall does. */
const DAMPED = /-short$/;
const DAMP = { long: 420, end: 270 };

/**
 * What a recipe is written with. `length` is in percent and `pitch` in
 * semitones; both go into the recipe, so nothing is done to a finished sound.
 * `pre` is how much may be heard before something's hit, and `before` how much
 * before the frame at all, in milliseconds. `bank` is where the pieces are.
 */
export function deskFor(
  name,
  { length = 100, pitch = 0, pre: close, before, bank = own } = {},
) {
  const { about, notes, load } = bank;
  const long = length / 100;
  const up = 2 ** (pitch / 12);
  const random = new Take(name, 0).random;

  /** One piece as it's played, and when it's hit in that. */
  function take(id, more = {}) {
    const { rate = 1, stretch = 1, from = 0, to, back = false } = more;
    const flows = more.flows ?? about[id].flow;
    let side = load(id);
    let hit = about[id].hit;
    if (more.lead) {
      // Only what leads up to it. It ends on its moment.
      side = side.slice(0, frames(hit));
      const wanted = more.lead * long * rate * (more.hz ? 1 : up);
      if (wanted < hit) side = side.slice(-frames(wanted));
      else side = stretched(side, wanted / hit);
      hit = Math.max(wanted, 1);
    }
    if (from || to) {
      side = side.slice(frames(from), to ? frames(to) : undefined);
      hit = Math.min(Math.max(hit - from, 0), (side.length / RATE) * 1000);
    }
    if (back) {
      side = side.slice().reverse();
      hit = (side.length / RATE) * 1000 - hit;
    }
    const fast = rate * (more.hz ? 1 : up);
    if (more.bend) {
      const was = side.length;
      side = bent(side, more.bend);
      hit *= side.length / was;
    }
    side = turned(side, fast);
    hit /= fast;
    // A higher whoosh isn't a shorter one, unless that's what is asked for.
    let much = stretch * (flows ? long * (more.hz ? 1 : up) : 1);
    // What's held is held for as long as it's asked to be, or as it lasts.
    const holds = HELD.test(id) && more.long;
    const wanted = holds ? more.long * long : more.long;
    const lasts = ((side.length / RATE) * 1000 - (more.hz ? hit : 0)) * much;
    if (holds && wanted > lasts) much *= wanted / lasts;
    side = stretched(side, much);
    hit *= much;
    // Where its moment is, for what has none of its own: 0 is where it starts.
    if (more.hit !== undefined) hit = more.hit * ((side.length / RATE) * 1000);
    // What's heard before it's hit, if there's more than is wanted.
    const pre =
      more.pre ?? (flows || back ? undefined : (close ?? (more.hz && 25)));
    if (pre && hit > pre) {
      side = side.slice(frames(hit - pre));
      const over = frames(Math.min(pre, 60) * 0.7);
      for (let i = 0; i < over; i++) side[i] *= (i / over) ** 2;
      hit = pre;
    }
    let sound = [side, side];
    if (more.low || more.high)
      sound = between(sound, more.low, more.high, more.steep ?? 1);
    if (more.dark) sound = shelf(sound, more.at ?? 2400, -more.dark, "high");
    if (more.body) sound = shelf(sound, 220, more.body);
    const ms = msOf(sound);
    const soft = more.soft ?? 0;
    const end = Math.min(wanted ?? ms, ms);
    const gone = more.end ?? 0;
    if (soft || gone || end < ms) {
      const over = Math.min(gone || 40, end);
      sound = sound.map((side) => side.slice(0, frames(end)));
      sound = sound.map((side) =>
        side.map((x, i) => {
          const at = (i / RATE) * 1000;
          const start = at < soft ? Math.sin(((at / soft) * Math.PI) / 2) : 1;
          const left = end - at;
          const stop =
            left < over ? Math.sin(((left / over) * Math.PI) / 2) : 1;
          return x * start ** 2 * stop ** 2;
        }),
      );
    }
    if (more.shape)
      sound = shape(
        sound,
        more.shape.map(([share, level]) => [share * msOf(sound), level]),
      );
    return { sound: by(sound, 0, more.over ?? 60), hit };
  }

  const c = {
    long,
    up,
    random,
    /** In milliseconds, as long as it's asked to be. */
    ms: (ms) => ms * long,
    /** One of an instrument's notes: the recording that's nearest, tuned. */
    note(name, high, at, level, more = {}) {
      const all = notes[name];
      if (!all) throw new Error(`Nothing is called ${name}`);
      const wanted = (typeof high === "number" ? high : note(high)) * up;
      const far = ({ hz }) => Math.abs(Math.log2(hz / wanted));
      const near = [...all].sort((a, b) => far(a) - far(b));
      const { id, hz } = near[more.other && far(near[1]) < 0.3 ? 1 : 0];
      return [
        id,
        at,
        level,
        {
          ...(DAMPED.test(name) && DAMP),
          ...more,
          rate: wanted / hz,
          hz: true,
        },
      ];
    },
    /** Several notes at once, spread from left to right. */
    chord: (name, highs, at, level, more = {}) =>
      highs.map((high, i) =>
        c.note(name, high, at + (more.roll ?? 0) * i, level, {
          pan:
            (more.wide ?? 0.4) *
              (highs.length > 1 ? (2 * i) / (highs.length - 1) - 1 : 0) +
            (more.where ?? 0),
          ...more,
        }),
      ),
    /** The same thing again and again: each `at` gets the next piece. */
    run: (ids, ats, level, more = {}) =>
      ats.map((at, i) => [
        ids[i % ids.length],
        at,
        (typeof level === "function" ? level(i, ats.length) : level) +
          (more.loose ?? 1.6) * (random() - 0.5),
        typeof more.each === "function" ? { ...more, ...more.each(i) } : more,
      ]),
    /** `count` moments from one to another, nearer together towards the end. */
    faster: (from, to, count, bend = 0.6) =>
      Array.from(
        { length: count },
        (_, i) => from + (to - from) * (i / (count - 1 || 1)) ** bend,
      ),
    /** Names in a row: `some("type", 1, 9)`. */
    some: (name, first, last) =>
      Array.from(
        { length: last - first + 1 },
        (_, i) => `${name}-${first + i}`,
      ),
    /** When each letter of some words is typed, with a pause before a word. */
    typed(words, { gap = 128, enter = false } = {}) {
      const ats = [];
      let at = 0;
      const next = (ms) => {
        if (ats.length) at += ms * (0.78 + 0.44 * random());
        ats.push(at);
      };
      words.forEach((letters, w) => {
        if (w) next(gap * 0.95);
        for (let i = 0; i < letters; i++) next(i || !w ? gap : gap * 1.5);
      });
      if (enter) next(gap * 2.6);
      return ats;
    },
    /**
     * Puts the layers together. `lands` is where the frame is in it. With
     * `loop` it's that many milliseconds long and has no seam: what rings on
     * past the end is heard at the start, or, for `isFlat`, its end fades into
     * its start.
     */
    put(layers, { beats, loop, isFlat } = {}) {
      const parts = layers.map(([id, at, level = 0, more]) => {
        const { sound, hit } = take(id, more);
        const pan = more?.pan ?? 0;
        const ms = msOf(sound);
        const spread = Array.isArray(pan)
          ? pan.map((x, i) => [(i / (pan.length - 1)) * ms, x])
          : pan;
        return {
          sound: spread === 0 ? sound : placed(sound, spread),
          from: at * long - hit,
          level,
        };
      });
      const start = Math.min(...parts.map(({ from }) => from));
      const first = before ? Math.max(start, -before * long) : start;
      const all = mix(
        ...parts.map(({ sound, from, level }) => [
          sound,
          { at: from - first, level },
        ]),
      );
      if (first > start) {
        // What's left of its way there comes in by itself.
        const over = frames(-first * 0.55);
        for (const side of new Set(all))
          for (let i = 0; i < over; i++)
            side[i] *= Math.sin(((i / over) * Math.PI) / 2) ** 2;
      }
      const ms = loop * long;
      // Silent, and as long as the loop, so that it's never shorter than that.
      const still = loop && new Float64Array(frames(ms));
      return {
        sound: loop
          ? (isFlat ? looped : wrapped)(mix(all, [still, still]), ms)
          : all,
        lands: loop ? 0 : -first,
        beats: beats?.map((at) => at * long - first),
      };
    },
  };
  return c;
}

/** What a theme's recipe says, played: a list of layers, or with more to it. */
export function play(c, recipe) {
  const said = typeof recipe === "function" ? recipe(c) : recipe;
  return Array.isArray(said) ? c.put(said) : c.put(said.layers, said);
}

export { db };
