// What's done to a sound once its recordings are together: its level, its tone,
// where it is, and where it ends.
import { RATE, weighted } from "../studio.mjs";

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const frames = (ms) => Math.round((ms / 1000) * RATE);
export const db = (loud) => 10 ** (loud / 20);

/**
 * A value along points `[ms, value]`, with rounded corners. Pitches go by
 * ratio, as ears do; anything that can be zero or less goes straight.
 */
function curve(points) {
  if (typeof points === "number") return () => points;
  const byRatio = points.every(([, value]) => value > 0);
  let i = 1;
  return (ms) => {
    while (i < points.length - 1 && ms > points[i][0]) i++;
    while (i > 1 && ms < points[i - 1][0]) i--;
    const [from, low] = points[i - 1];
    const [to, high] = points[i];
    const gone = clamp((ms - from) / (to - from || 1), 0, 1);
    const share = (1 - Math.cos(Math.PI * gone)) / 2;
    return byRatio ? low * (high / low) ** share : low + (high - low) * share;
  };
}

/** A filter whose pitch can move: gives what's low, in the band, and high. */
function filter(q) {
  const k = 1 / q;
  let one = 0;
  let two = 0;
  let g = 0;
  const out = { low: 0, band: 0, high: 0 };
  return {
    to(hz) {
      g = Math.tan((Math.PI * clamp(hz, 12, 21000)) / RATE);
    },
    put(x) {
      const high = (x - (k + g) * one - two) / (1 + g * (g + k));
      const band = g * high + one;
      one = g * high + band;
      const low = g * band + two;
      two = g * band + low;
      out.low = low;
      out.band = band * Math.sqrt(k);
      out.high = high;
      return out;
    },
  };
}

// A sound is two sides of the same length.
const blank = (ms) => {
  const n = frames(ms);
  return [new Float64Array(n), new Float64Array(n)];
};
export const msOf = (sound) => (sound[0].length / RATE) * 1000;
const each = (sound, change) => sound.map((side, i) => change(side, i));

/** Everything together: `[sound, { at, level }]`, in milliseconds and decibels. */
export function mix(...parts) {
  const all = parts.map((part) => {
    const [sound, { at = 0, level = 0 } = {}] = Array.isArray(part[0])
      ? part
      : [part];
    return { sound, at, level };
  });
  const out = blank(
    Math.max(...all.map(({ sound, at }) => at + msOf(sound))) + 1,
  );
  for (const { sound, at, level } of all) {
    const start = frames(at);
    const loud = db(level);
    sound.forEach((side, s) => {
      for (let i = 0; i < side.length; i++)
        if (start + i >= 0 && start + i < out[s].length)
          out[s][start + i] += side[i] * loud;
    });
  }
  return out;
}

/** Its loudness along points, in decibels. */
export function shape(sound, points) {
  const at = curve(points);
  return each(sound, (side) => {
    let loud = 0;
    return side.map((x, i) => {
      if (i % 32 === 0) loud = db(at((i / RATE) * 1000));
      return x * loud;
    });
  });
}

/** Leaves only what's between two pitches, 12 dB an octave, `steep` times. */
export function between(sound, low, high, steep = 1) {
  return each(sound, (side) => {
    let now = side;
    for (let i = 0; i < steep; i++) {
      const under = filter(0.707);
      const over = filter(0.707);
      under.to(low || 12);
      over.to(high || 21000);
      now = now.map((x) => {
        const kept = low ? under.put(x).high : x;
        return high ? over.put(kept).low : kept;
      });
    }
    return now;
  });
}

const peakOf = (sound) => {
  let most = 0;
  for (const side of sound)
    for (const x of side) if (Math.abs(x) > most) most = Math.abs(x);
  return most;
};
/** Brings its loudest moment to a level, as ears hear it, to weigh layers. */
export const by = (sound, level, over = 60) => {
  const loud = db(level - loudest(sound, over));
  return each(sound, (side) => side.map((x) => x * loud));
};

/**
 * More or less of what's below a pitch, or above it, in decibels, with a slope
 * so gentle that it's only heard as darker or lighter.
 */
export function shelf(sound, hz, much, side = "low") {
  if (!much) return sound;
  const extra = db(much) - 1;
  const slow = 1 - Math.exp((-2 * Math.PI * hz) / RATE);
  return each(sound, (all) => {
    let under = 0;
    return all.map((x) => {
      under += (x - under) * slow;
      return x + extra * (side === "low" ? under : x - under);
    });
  });
}

/** The same `ms` again and again without a seam: its end fades into its start. */
export function looped(sound, ms) {
  const n = frames(ms);
  return each(sound, (side) => {
    const rest = side.length - n;
    return side.slice(0, n).map((x, i) => {
      if (i >= rest) return x;
      const share = (i / rest) * (Math.PI / 2);
      return x * Math.sin(share) + side[n + i] * Math.cos(share);
    });
  });
}

/** What rings on past the end is heard at the start, for a beat that repeats. */
export function wrapped(sound, ms) {
  const n = frames(ms);
  return each(sound, (side) => {
    const out = side.slice(0, n);
    for (let i = n; i < side.length; i++) out[i % n] += side[i];
    return out;
  });
}

/** Puts a sound from left (-1) to right (1), or along points, as ears hear it. */
export function placed(sound, pan) {
  if (pan === 0) return sound;
  const where = curve(pan);
  const n = sound[0].length;
  const places = Float64Array.from({ length: Math.ceil(n / 16) }, (_, i) =>
    where(((i * 16) / RATE) * 1000),
  );
  return each(sound, (side, s) => {
    let dull = 0;
    return side.map((_, i) => {
      const spot = places[(i / 16) | 0];
      const away = Math.max(s ? -spot : spot, 0);
      const loud = Math.cos(((s ? 1 - spot : 1 + spot) * Math.PI) / 4);
      const back = i - away * 0.0006 * RATE;
      const whole = Math.floor(back);
      const near = whole >= 0 ? side[whole] : 0;
      const x = near + ((side[whole + 1] ?? 0) - near) * (back - whole);
      // The head is in the way of what's high.
      dull += (x - dull) * (1 - 0.72 * away);
      return dull * loud * Math.SQRT2;
    });
  });
}

/** How loud the loudest `over` milliseconds are to ears, in decibels. */
export function loudest([left, right], over = 400) {
  const a = weighted(left);
  const b = weighted(right);
  const size = Math.min(frames(over), a.length);
  let sum = 0;
  let most = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] ** 2 + b[i] ** 2;
    if (i >= size) sum -= a[i - size] ** 2 + b[i - size] ** 2;
    most = Math.max(most, sum);
  }
  return -0.691 + 10 * Math.log10(most / frames(over) + 1e-12);
}

/** Keeps every peak under `most`, and looks ahead so that it's never heard. */
function held(sound, most) {
  const n = sound[0].length;
  const ahead = frames(3);
  const need = new Float64Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    const peak = Math.max(Math.abs(sound[0][i]), Math.abs(sound[1][i]));
    if (peak <= most) continue;
    const kept = most / peak;
    for (let j = Math.max(0, i - ahead); j <= Math.min(n - 1, i + ahead); j++)
      if (kept < need[j]) need[j] = kept;
  }
  // What begins at its loudest is held from its first moment.
  const half = ahead >> 1;
  const near = (i) => need[clamp(i, 0, n - 1)];
  let sum = 0;
  for (let i = -half; i < half; i++) sum += near(i);
  const smooth = need.map((_, i) => {
    const now = sum / (2 * half);
    sum += near(i + half) - near(i - half);
    return now;
  });
  // It lets go slowly.
  let now = 1;
  const gains = smooth.map((x) => {
    now = x < now ? x : now + (x - now) * 0.0004;
    return now;
  });
  return each(sound, (side) => side.map((x, i) => x * Math.min(gains[i], 1)));
}

/** How loud one is in a film: under a voice, beside it, or the moment itself. */
export const levels = { soft: -25, medium: -20, big: -15 };

/** Below this, next to its loudest moment, a sound has ended. */
const GONE = -62;

/**
 * Lets it die away sooner or later, so that it's over at `to`. What happens in
 * it stays as it is: only what rings on after `from` does so for less long, as
 * if a hand were put on it, or for longer. Both are frames.
 */
function ending(sound, { from, to }) {
  const n = sound[0].length;
  const most = peakOf(sound);
  const window = frames(10);
  // How loud it still gets after each moment.
  const still = new Float64Array(Math.ceil(n / window));
  for (let w = still.length - 1, top = 1e-9; w >= 0; w--) {
    for (let i = w * window; i < Math.min(n, (w + 1) * window); i++)
      top = Math.max(top, Math.abs(sound[0][i]), Math.abs(sound[1][i]));
    still[w] = 20 * Math.log10(top / most);
  }
  const at = (i) => still[Math.min(Math.floor(i / window), still.length - 1)];
  to = Math.min(to, n - 1);
  from = Math.min(from, to * 0.6);
  let tilt = (GONE - at(to)) / (to - from);
  // Never so much that it would swell again.
  if (tilt > 0)
    for (let i = from + window * 4; i < to; i += window)
      tilt = Math.min(tilt, (0.75 * (at(from) - at(i))) / (i - from));
  if (Math.abs(tilt) < 1e-9) return sound;
  return each(sound, (side) =>
    side.map((x, i) => (i > from ? x * db(tilt * (i - from)) : x)),
  );
}

/**
 * Trims it and brings it to its level, by its loudest `over` ms. With `to` it
 * also ends that many ms after it starts, or as near to that as it can.
 * `last` is when the last thing in it happens. `lands` is the moment that meets the
 * picture; it moves along with what's cut off the front.
 */
export function finished({
  sound,
  lands,
  level,
  over = 400,
  isLoop = false,
  to,
  last: lastly = lands,
}) {
  sound = isLoop ? sound : between(sound, 22, 0);
  const most = peakOf(sound);
  let [left, right] = sound;
  const heard = (i, under) =>
    Math.max(Math.abs(left[i]), Math.abs(right[i])) > most * db(under);
  let first = 0;
  while (first < left.length && !heard(first, -58)) first++;
  // A riser ends with what it leads up to, so there's no room to change.
  if (to && !isLoop && frames(lastly) - first < frames(to) * 0.85) {
    sound = ending(sound, { from: frames(lastly), to: first + frames(to) });
    [left, right] = sound;
  }
  let last = left.length - 1;
  while (last > first && !heard(last, GONE)) last--;
  first = Math.max(0, first - frames(1));
  // A loop is as long as it is, or it would no longer meet itself.
  if (isLoop) first = 0;
  else sound = each(sound, (side) => side.slice(first, last + 1));
  const n = sound[0].length;
  // What stops on its last moment, as a riser does, isn't faded before it.
  const rest = n - (frames(lastly) - first);
  const ease = Math.max(frames(12), Math.min(frames(180), n >> 2, rest));
  for (const side of isLoop ? [] : sound) {
    for (let i = 0; i < 48; i++) side[i] *= i / 48;
    for (let i = 0; i < ease; i++)
      side[n - 1 - i] *= Math.sin(((i / ease) * Math.PI) / 2) ** 2;
  }
  const loud = typeof level === "number" ? level : levels[level];
  const ceiling = db(-2);
  for (let i = 0; i < 3; i++) {
    const gain = db(loud - loudest(sound, over));
    // Never more than 5 dB of it held back: then it's as loud as it can be.
    const kept = Math.min(gain, (ceiling * db(5)) / peakOf(sound));
    sound = held(
      each(sound, (side) => side.map((x) => x * kept)),
      ceiling,
    );
  }
  return {
    sound: sound.map((side) => Float32Array.from(side)),
    lands: Math.round((lands - (first / RATE) * 1000) * 10) / 10,
  };
}
