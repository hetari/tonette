// Where the library's sounds are made: layers of things that touch, rub, ring,
// blow, drip and sing, put in a place, and brought to the right loudness. It's
// the same every time it runs. The research behind each is in
// docs/library-sounds.md; a set (in sets/) only says what happens.

export const RATE = 48000;

/** The same numbers for the same name, so a sound never changes by itself. */
function randomFor(name) {
  let state = 2166136261;
  for (const letter of name)
    state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const mix = (from, to, share) => from + (to - from) * share;

/** A pitch by its name, like "C5", "F#4" or "Bb3". */
export function note(name) {
  const [, letter, half, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
  const step = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter];
  const midi =
    12 * (Number(octave) + 1) + step + { "": 0, "#": 1, b: -1 }[half];
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Along a line of points, each `[share of the time, value]`, by ratio. */
function along(points, at) {
  if (typeof points === "number") return points;
  let i = 1;
  while (i < points.length - 1 && at > points[i][0]) i++;
  const [from, low] = points[i - 1];
  const [to, high] = points[i];
  const share = clamp((at - from) / (to - from || 1), 0, 1);
  return low > 0 && high > 0
    ? low * (high / low) ** share
    : mix(low, high, share);
}

/** Like `along`, with rounded corners, as a hand or a throat moves. */
function smoothly(points, at) {
  if (typeof points === "number") return points;
  let i = 1;
  while (i < points.length - 1 && at > points[i][0]) i++;
  const [from, low] = points[i - 1];
  const [to, high] = points[i];
  const share = clamp((at - from) / (to - from || 1), 0, 1);
  return along(
    [
      [0, low],
      [1, high],
    ],
    (1 - Math.cos(Math.PI * share)) / 2,
  );
}

/**
 * The push of two things that touch: up and down again, nearly half a sine, as
 * Hertz's law has it. Things lose something as they're squeezed, so it peaks
 * early and lets go more slowly; without that, some pitches would be missing.
 * Its sum is 1, so its length is only how hard they are.
 */
function pushOf(ms) {
  const long = Math.max((ms / 1000) * RATE, 1.5);
  const fine = 8;
  const push = new Array(Math.ceil(long)).fill(0);
  let sum = 0;
  for (let i = 0; i < long * fine; i++) {
    const now = Math.sin(
      Math.PI * Math.min((i + 0.5) / fine / long, 1) ** 0.72,
    );
    push[Math.min(Math.floor(i / fine), push.length - 1)] += now;
    sum += now;
  }
  return push.map((now) => now / sum);
}

/** How much of a push is left at a pitch. */
function reach(push, hz) {
  let re = 0;
  let im = 0;
  push.forEach((now, i) => {
    re += now * Math.cos((2 * Math.PI * hz * i) / RATE);
    im += now * Math.sin((2 * Math.PI * hz * i) / RATE);
  });
  return Math.hypot(re, im);
}

/** Lets one pitch ring with what drives it, and adds that to `into`. */
function ring(into, drive, { from = 0, hz, fade, level }) {
  if (hz > 19000) return;
  const kept = Math.exp(-fade / RATE);
  const a = 2 * kept * Math.cos((2 * Math.PI * hz) / RATE);
  const b = -kept * kept;
  const gain = level * Math.sin((2 * Math.PI * hz) / RATE);
  let last = 0;
  let before = 0;
  for (let i = from, k = 0; i < into.length; i++, k++) {
    const now = a * last + b * before + (k < drive.length ? drive[k] : 0);
    before = last;
    last = now;
    into[i] += now * gain;
  }
}

/** How fast a body fades at a pitch, per second. */
const fadeOf = (body, hz, times) =>
  Math.PI * hz * body.loss * times ** (body.grows ?? 0) + body.held;

/**
 * The pitches of a string and how much there is of each, by where it's plucked
 * (0.5 is its middle) and how stiff it is. The stiffer, the further its upper
 * pitches are above whole multiples.
 */
export const string = ({ count = 22, spot = 0.2, stiff = 0.00005 } = {}) =>
  Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    return [
      n * Math.sqrt((1 + stiff * n * n) / (1 + stiff)),
      Math.sin(n * Math.PI * spot) / n ** 0.9,
    ];
  });

/**
 * When the teeth of something catch as they go by: a zip, a ratchet, a dial.
 * They're the same way apart, so only the hand makes them faster or slower.
 * Gives `at` in milliseconds and `fast`, from 0 to 1.
 */
export function teeth(count, len, speed) {
  const steps = 600;
  const gone = [0];
  for (let i = 0; i < steps; i++)
    gone.push(gone[i] + smoothly(speed, (i + 0.5) / steps));
  const most = Array.isArray(speed)
    ? Math.max(...speed.map(([, value]) => value))
    : speed;
  return Array.from({ length: count }, (_, k) => {
    const aim = (gone[steps] * k) / Math.max(count - 1, 1);
    let i = 0;
    while (i < steps - 1 && gone[i + 1] < aim) i++;
    const share = (aim - gone[i]) / (gone[i + 1] - gone[i] || 1);
    return {
      at: (len * Math.min(i + share, steps)) / steps,
      fast: smoothly(speed, i / steps) / most,
    };
  });
}

/**
 * Something dropped lands again and again: each time the same share sooner and
 * softer than the last, which is how ears know that it's bouncing.
 */
export function bounces({ at = 0, gap, keep = 0.6, count = 4, force = 1 }) {
  const all = [];
  for (let i = 0, when = at; i < count; i++) {
    all.push({ at: when, force: force * keep ** i });
    when += gap * keep ** i;
  }
  return all;
}

/** From rest to rest, quickest at `peak`, through the pitches on a line. */
const moved = (hz, scale, peak) =>
  Array.from({ length: 9 }, (_, i) => {
    const share = i / 8;
    const quick =
      share < peak
        ? Math.sin(((share / peak) * Math.PI) / 2)
        : Math.cos((((share - peak) / (1 - peak)) * Math.PI) / 2);
    return [share, along(hz, share) * scale * Math.max(quick, 0.04) ** 0.5];
  });
/** How fast a hand goes over a surface, for `scrape` to be at these pitches. */
export const rubbed = (hz, grain, peak = 0.5) =>
  moved(hz, (1.7 * grain) / 1000, peak);
/** How fast air goes past something, for `whoosh` to be at these pitches. */
export const blown = (hz, thick, peak = 0.5) =>
  moved(hz, thick / 1000 / 0.2 / 1.25, peak);

/** One sound being made. All times are in milliseconds, all levels linear. */
export class Take {
  constructor(name, seconds = 4) {
    this.frames = Math.round(seconds * RATE);
    this.random = randomFor(name);
    this.left = new Float64Array(this.frames);
    this.right = new Float64Array(this.frames);
    /** What the room gets. */
    this.sentLeft = new Float64Array(this.frames);
    this.sentRight = new Float64Array(this.frames);
  }

  either() {
    return this.random() * 2 - 1;
  }

  /**
   * Puts a layer somewhere from left (-1) to right (1): louder on that side, and
   * sooner by `late` milliseconds. Ears only use the time for what's low; for a
   * high note it would only take from it where both sides meet, in one speaker.
   */
  put(layer, at, { pan = 0, to = pan, send = 0.2, late: most = 0.3 } = {}) {
    const start = Math.round((at / 1000) * RATE);
    const n = layer.length;
    for (let i = 0; i < n; i++) {
      const side = pan === to ? pan : mix(pan, to, i / n);
      const angle = ((side + 1) * Math.PI) / 4;
      const late = (Math.abs(side) * most * RATE) / 1000;
      const near = layer[i];
      const back = i - late;
      const whole = Math.floor(back);
      const far =
        whole >= 0 ? mix(layer[whole], layer[whole + 1] ?? 0, back - whole) : 0;
      const l = (side > 0 ? far : near) * Math.cos(angle) * Math.SQRT2;
      const r = (side > 0 ? near : far) * Math.sin(angle) * Math.SQRT2;
      const j = start + i;
      if (j < 0 || j >= this.frames) continue;
      this.left[j] += l;
      this.right[j] += r;
      this.sentLeft[j] += l * send;
      this.sentRight[j] += r * send;
    }
    return this;
  }

  /**
   * One thing strikes another. The push of the contact is what makes the body
   * ring, so a harder contact, which is shorter, is a brighter sound. What's
   * hit harder also lets go sooner. High modes fade first, by the material's
   * loss in each cycle, and how it's held takes the same from all of them.
   *
   * `size` of a body, in centimetres, adds the click it makes by being pushed
   * aside, which is most of what a small thing has. `bend` starts it a few
   * semitones higher, as a skin that's struck is tighter for a moment.
   */
  strike(body, options = {}) {
    const { at = 0, force = 1, hz = body.hz, damp = 1, rattle = 0 } = options;
    const { bend = 0, bendFor = 40 } = options;
    const contact =
      (options.contact ?? 0.5) *
      clamp(force, 0.05, 4) ** -0.2 *
      (1 + 0.05 * this.either());
    const spot = 0.16 * this.either();
    const modes = body.modes.map(([times, level, beside], i) => ({
      times,
      beside,
      level: level * Math.cos(i * spot),
    }));
    if (body.crowd) {
      // Thin plates have many small ones, spread but never on a grid.
      const own = randomFor(body.name);
      const { from, to, count, level } = body.crowd;
      const shift = hz / body.hz;
      for (let i = 0; i < count; i++)
        modes.push({
          times: ((from + ((to - from) * (i + own())) / count) * shift) / hz,
          level: level * (0.4 + 0.6 * own()) * (own() < 0.5 ? -1 : 1),
        });
    }
    const lowest = Math.PI * hz * body.loss + body.held;
    const seconds = Math.min(8 / (lowest * damp) + 0.02, 3.5);
    const layer = new Float64Array(Math.ceil(seconds * RATE));
    const blow = (later, strength, touch) => {
      const push = pushOf(touch);
      const from = Math.round(later * RATE);
      for (const { times, level, beside } of modes)
        for (const which of beside ? [times, beside] : [times]) {
          const pitch = hz * which;
          const fade = fadeOf(body, pitch, which) * damp;
          // Of a pair, one always gets more, by where it's hit. As much of each
          // would beat all the way down to nothing.
          const part = !beside ? 1 : which === times ? 0.82 : 0.3;
          const share = level * strength * part;
          if (bend)
            this.glide(layer, {
              from,
              pitch,
              fade,
              touch,
              share,
              bend,
              bendFor,
            });
          else ring(layer, push, { from, hz: pitch, fade, level: share });
        }
      if (!body.size) return;
      // Air gets out of the way of a ball of this size at the speed of sound,
      // so its click has a pitch, but not for even one turn of it.
      const turn = 343 / ((body.size * (body.hz / hz) ** 0.5) / 100);
      const pitch = Math.min(turn / (2 * Math.PI), 12000);
      const change = push
        .concat(0)
        .map((now, i) => ((now - (push[i - 1] ?? 0)) * RATE) / turn);
      ring(layer, change, {
        from,
        hz: pitch,
        fade: 2 * Math.PI * pitch,
        level: strength * (body.click ?? 1),
      });
    };
    blow(0, force, contact);
    // Two hard things separate and touch again within about 15 ms.
    for (let i = 0, later = 0; i < 3 && rattle > 0; i++) {
      later += (1.6 + 2.6 * this.random()) / 1000;
      blow(later, force * rattle * 0.5 ** i, Math.min(contact, 0.14));
    }
    return this.put(layer, at, { late: hz > 1000 ? 0 : 0.3, ...options });
  }

  /** A pitch that starts higher and settles while it fades. */
  glide(layer, { from, pitch, fade, touch, share, bend, bendFor }) {
    const level = share * reach(pushOf(touch), pitch);
    const rise = Math.max((touch / 1000) * RATE, 2);
    let phase = 0;
    for (let i = from, k = 0; i < layer.length; i++, k++) {
      const ms = (k / RATE) * 1000;
      phase +=
        (2 * Math.PI * pitch * 2 ** ((bend * Math.exp(-ms / bendFor)) / 12)) /
        RATE;
      layer[i] +=
        Math.sin(phase) *
        level *
        Math.exp((-fade * k) / RATE) *
        Math.min(k / rise, 1);
    }
  }

  /** Something that only changes slowly, and never quite the same way. */
  drift(pace) {
    let from = this.either();
    let to = this.either();
    let gone = 0;
    return () => {
      gone += pace / RATE;
      if (gone >= 1) {
        gone -= 1;
        from = to;
        to = this.either();
      }
      return mix(from, to, (1 - Math.cos(Math.PI * gone)) / 2);
    };
  }

  /**
   * One thing drawn over another. A surface is bumps, `grain` millimetres
   * apart with finer ones on them, and `speed` (metres a second) is how fast
   * they go by. So a faster hand is higher and louder at once. What it's drawn
   * over rings with it: `body`, as much as `sings`.
   */
  scrape(options) {
    const { at = 0, len, speed, grain = 0.3, level = 1, body } = options;
    const {
      sings = 0.5,
      air = 0.5,
      hz = body?.hz,
      damp = 1,
      edge = 0,
    } = options;
    const n = Math.round((len / 1000) * RATE);
    const most = Array.isArray(speed)
      ? Math.max(...speed.map(([, value]) => value))
      : speed;
    const sizes = [1, 0.46, 0.21, 0.1].map((size) => ({
      size,
      at: this.random(),
      low: this.either(),
      high: this.either(),
    }));
    const sway = this.drift(38);
    const drive = new Float64Array(n);
    let slow = 0;
    for (let i = 0; i < n; i++) {
      const now = smoothly(speed, i / n) * (1 + 0.16 * sway());
      let height = 0;
      for (const bump of sizes) {
        // Never more than one bump for each sample, or it's only hiss.
        bump.at += Math.min((now * 1000) / (grain * bump.size) / RATE, 0.9);
        if (bump.at >= 1) {
          bump.at -= 1;
          bump.low = bump.high;
          bump.high = this.either();
        }
        height += mix(bump.low, bump.high, bump.at) * bump.size ** 0.45;
      }
      // It can only push, and it leaves what's lower than `edge` untouched.
      const push = Math.max(height - edge, edge ? 0 : -9);
      slow += (push - slow) * 0.02;
      drive[i] = (push - slow) * (now / most) ** 1.2 * 0.5;
    }
    const over = body ? 0.12 : 0;
    const layer = new Float64Array(n + Math.round(over * RATE));
    for (let i = 0; i < n; i++) layer[i] = drive[i] * air * level;
    if (body)
      for (const [times, much] of body.modes)
        ring(layer, drive, {
          hz: hz * times,
          fade: fadeOf(body, hz * times, times) * damp,
          level: much * sings * level * 0.12,
        });
    const ends = Math.min(Math.round(0.004 * RATE), n >> 2);
    for (let i = 0; i < ends; i++) {
      layer[i] *= i / ends;
      if (!body) layer[n - 1 - i] *= i / ends;
    }
    return this.put(layer, at, options);
  }

  /**
   * Things that give way in small jumps: paper, leaves, ice, embers. Their
   * strength follows a power law, so most are tiny and a few stand out, with no
   * usual size. That's what tells it from hiss. `alpha` is the law's exponent.
   */
  crackle(options) {
    const { at = 0, len, rate, hz, level = 1, alpha = 1.45 } = options;
    const { ring: rings = 1, swell = 0, spread = 0.7, send = 0.15 } = options;
    const { pan = 0, to = pan, wide = 0.25, range = 300 } = options;
    const part = 1 - alpha;
    for (let time = 0; time < len;) {
      const share = time / len;
      const energy = (1 + this.random() * (range ** part - 1)) ** (1 / part);
      const loud =
        level *
        Math.sqrt(energy / range) *
        (swell ? Math.sin(Math.PI * clamp(share, 0.02, 0.98)) ** swell : 1);
      const pitch = clamp(
        along(hz, share) * 2 ** (this.either() * spread),
        60,
        16000,
      );
      const fade = rings * (0.6 + 0.8 * this.random());
      const layer = new Float64Array(Math.ceil(((fade * 7) / 1000) * RATE) + 8);
      const push = pushOf(0.05 + 180 / pitch / 6);
      for (const [times, much] of [
        [1, 1],
        [1.9 + 0.5 * this.random(), 0.5],
        [3.1 + 0.8 * this.random(), 0.3],
      ])
        ring(layer, push, {
          hz: pitch * times,
          fade: (1000 / fade) * times ** 0.5,
          level: much * loud,
        });
      this.put(layer, at + time, {
        pan: clamp(mix(pan, to, share) + this.either() * wide, -1, 1),
        send,
      });
      time += (-Math.log(1 - this.random() * 0.98) * 1000) / along(rate, share);
    }
    return this;
  }

  /**
   * Air going past something `thick` millimetres across. It sheds whirls, 0.2
   * times the speed divided by the thickness of them a second, and they get
   * louder with the third power of the speed. So its pitch and its loudness are
   * one movement: `speed`, in metres a second. `wake` is the rush behind it,
   * and a low `q` is something of many sizes, like a sleeve or a leaf.
   */
  whoosh(options) {
    const { at = 0, len, speed, thick = 4, level = 1, wake = 0.4 } = options;
    const { q = 2.5, gusts = 0.14 } = options;
    const n = Math.round((len / 1000) * RATE);
    const most = Math.max(...speed.map(([, value]) => value));
    const layer = new Float64Array(n);
    const slow = this.drift(9);
    const quick = this.drift(31);
    const bands = [
      { k: 1 / q, times: 1, one: 0, two: 0, much: 1 },
      { k: 1 / 0.6, times: 2.1, one: 0, two: 0, much: wake },
    ];
    let share = 0;
    for (let i = 0; i < n; i++) {
      if (i % 16 === 0) {
        const now =
          smoothly(speed, i / n) *
          (1 + gusts * (0.65 * slow() + 0.35 * quick()));
        const hz = (0.2 * now) / (thick / 1000);
        share = clamp(now / most, 0, 1.2) ** 3;
        for (const band of bands)
          band.g = Math.tan(
            (Math.PI * clamp(hz * band.times, 30, 18000)) / RATE,
          );
      } else {
        slow();
        quick();
      }
      const x = this.either();
      let out = 0;
      for (const band of bands) {
        const { g, k } = band;
        const high = (x - (k + g) * band.one - band.two) / (1 + g * (g + k));
        const middle = g * high + band.one;
        band.one = g * high + middle;
        const low = g * middle + band.two;
        band.two = g * middle + low;
        out += middle * Math.sqrt(k) * band.much;
      }
      layer[i] = out * share * level;
    }
    const ends = Math.min(Math.round(0.006 * RATE), n >> 2);
    for (let i = 0; i < ends; i++) {
      layer[i] *= i / ends;
      layer[n - 1 - i] *= i / ends;
    }
    return this.put(layer, at, options);
  }

  /**
   * A throat: birds, frogs and crickets. Two muscles make a call, breath and
   * tension, each going round once: `turn` is where the tension is on its
   * round, from and to (0 is highest, 0.5 is lowest), so 0.5 to 1 rises, 0 to 0.5
   * falls and 0.5 to 1.5 goes up and comes back. Breath is what you hear it
   * by. A low note has more overtones than a high one, and none is quite even.
   */
  sing(options) {
    const { at = 0, len, low, high, turn: [from, end] = [0.5, 1] } = options;
    const { level = 1, rich = 0.12, breath = 0.05, soft = 0.7 } = options;
    const { flutter = 0, flutterHz = 28 } = options;
    const n = Math.round((len / 1000) * RATE);
    const layer = new Float64Array(n);
    const sway = this.drift(45);
    const push = this.drift(60);
    let phase = 0;
    let hiss = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const tension = (1 + Math.cos(2 * Math.PI * mix(from, end, t))) / 2;
      const hz =
        low *
        (high / low) ** tension *
        (1 + 0.004 * sway()) *
        (1 +
          flutter *
            Math.sin((2 * Math.PI * flutterHz * i) / RATE + this.frames));
      phase += (2 * Math.PI * hz) / RATE;
      const air = Math.sin(Math.PI * t) ** soft * (1 + 0.1 * push());
      const over = rich * Math.min(2200 / hz, 2.5) * air;
      hiss += (this.either() - hiss) * 0.35;
      layer[i] =
        level *
        air *
        (Math.sin(phase) +
          over * Math.sin(2 * phase + 0.4) +
          over * 0.45 * Math.sin(3 * phase + 1.1) +
          breath * hiss * Math.sin(phase * 0.5));
    }
    return this.put(layer, at, { late: high > 1000 ? 0 : 0.3, ...options });
  }

  /**
   * What a sheet of ice answers from far away. High waves run through a plate
   * faster than low ones, so a single knock arrives as a falling whistle.
   */
  sheet(options) {
    const {
      at = 0,
      len,
      high = 5200,
      low = 420,
      turn = 18,
      level = 1,
    } = options;
    const n = Math.round((len / 1000) * RATE);
    const layer = new Float64Array(n);
    const sway = this.drift(20);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const ms = (i / RATE) * 1000;
      const hz =
        (low + (high - low) * (turn / (turn + ms)) ** 2) * (1 + 0.01 * sway());
      phase += (2 * Math.PI * hz) / RATE;
      const heard =
        Math.min(ms / 1.5, 1) *
        Math.exp((-3.2 * ms) / len) *
        Math.min((n - i) / (0.02 * RATE), 1);
      layer[i] =
        level * heard * (Math.sin(phase) + 0.18 * Math.sin(2 * phase + 0.7));
    }
    return this.put(layer, at, options);
  }

  /** Air, friction and brushes: noise in a band that moves. */
  noise(options) {
    const { at = 0, len, hz, q = 1, level = 1, peak = 0.1 } = options;
    const { curve = 2, grit = 0, kind = "band" } = options;
    const n = Math.round((len / 1000) * RATE);
    const layer = new Float64Array(n);
    let one = 0;
    let two = 0;
    let rough = 1;
    let aim = 1;
    let g = 0;
    const k = 1 / q;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      if (i % 16 === 0)
        g = Math.tan((Math.PI * clamp(along(hz, t), 20, 20000)) / RATE);
      const x = this.either();
      const high = (x - (k + g) * one - two) / (1 + g * (g + k));
      const band = g * high + one;
      one = g * high + band;
      const low = g * band + two;
      two = g * band + low;
      const out =
        kind === "low" ? low : kind === "high" ? high : band * Math.sqrt(k);
      // Rough things catch: the level jumps about many times a second.
      if (grit > 0) {
        if (this.random() < 900 / RATE) aim = 1 - grit * this.random();
        rough += (aim - rough) * 0.03;
      }
      const shape =
        t < peak
          ? Math.sin(((t / peak) * Math.PI) / 2) ** 2
          : ((1 - t) / (1 - peak)) ** curve;
      layer[i] = out * shape * rough * level;
    }
    return this.put(layer, at, options);
  }

  /**
   * A bubble in water. It isn't struck: it rings at 3.28 divided by its radius
   * in metres, and rises as it nears the surface while it fades.
   */
  bubble(options) {
    const { at = 0, hz, level = 1, rise = 0.12, fade } = options;
    // Bigger ones ring longer: heat and sound carry it off.
    const damping = fade ? 1000 / fade : 0.043 * hz + 0.0014 * hz ** 1.5;
    const n = Math.ceil((7 / damping) * RATE);
    let phase = 0;
    const layer = Float64Array.from({ length: n }, (_, i) => {
      const t = i / RATE;
      phase += (2 * Math.PI * hz * (1 + rise * damping * t)) / RATE;
      const start = Math.min((t * hz) / 1.2, 1);
      return (
        (Math.sin(phase) + 0.08 * Math.sin(2 * phase)) *
        Math.exp(-damping * t) *
        start *
        level
      );
    });
    return this.put(layer, at, options);
  }

  /**
   * A made tone: a few partials, a touch of bell, and a softer voice each side.
   * `wow` makes its pitch waver by that share, `wowHz` times a second, as tape does.
   */
  tone(options) {
    const { at = 0, hz, level = 1, attack = 3, hold = 0, fade = 120 } = options;
    const { partials = [1], bell, bend = 0, bendFor = 30, wide = 0 } = options;
    const { wow = 0, wowHz = 5 } = options;
    const seconds = (attack + hold + fade * 7) / 1000;
    const n = Math.ceil(Math.min(seconds, 3.8) * RATE);
    const voices = wide ? [0, -1, 1] : [0];
    for (const voice of voices) {
      const phases = partials.map(() => this.random() * 0.4);
      let swing = 0;
      const layer = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        const ms = (i / RATE) * 1000;
        const pitch =
          hz *
          2 ** ((voice * wide) / 1200) *
          2 ** ((bend * Math.exp(-ms / bendFor)) / 12) *
          (1 + wow * Math.sin((2 * Math.PI * wowHz * (at + ms)) / 1000));
        const body =
          ms < attack
            ? Math.sin(((ms / attack) * Math.PI) / 2) ** 2
            : ms < attack + hold
              ? 1
              : Math.exp(-(ms - attack - hold) / fade);
        let extra = 0;
        if (bell) {
          swing += (2 * Math.PI * pitch * bell.times) / RATE;
          extra = Math.sin(swing) * bell.amount * Math.exp(-ms / bell.fade);
        }
        let sum = 0;
        for (let p = 0; p < partials.length; p++) {
          phases[p] += (2 * Math.PI * pitch * (p + 1)) / RATE;
          sum +=
            Math.sin(phases[p] + extra) *
            partials[p] *
            // Higher ones go first here too.
            Math.exp((-ms * p * 0.9) / fade);
        }
        layer[i] = sum * body * level * (voice ? 0.24 : wide ? 0.9 : 1);
      }
      this.put(layer, at, {
        ...options,
        pan: clamp((options.pan ?? 0) + voice * 0.8, -1, 1),
        to: clamp((options.to ?? options.pan ?? 0) + voice * 0.8, -1, 1),
      });
    }
    return this;
  }
}

/**
 * What comes back from the walls of a room, worked out from where it is. Every
 * wall is a mirror: behind it is the same sound again, further away, and duller
 * for each wall it met. Both ears are a little apart, so each hears its own.
 * Sizes and places are in metres, and `soft` is what a wall keeps.
 */
export function walls({ size, from, ears, soft = 0.45 }) {
  const near = Math.hypot(...from.map((x, i) => x - ears[i]));
  const all = [];
  const sides = [-1, 0, 1];
  for (const x of sides)
    for (const y of sides)
      for (const z of sides) {
        const met = Math.abs(x) + Math.abs(y) + Math.abs(z);
        if (met === 0 || met > 2) continue;
        const image = [x, y, z].map((side, i) =>
          side < 0 ? -from[i] : side > 0 ? 2 * size[i] - from[i] : from[i],
        );
        const [left, right] = [-0.09, 0.09].map((ear) =>
          Math.hypot(
            image[0] - ears[0] - ear,
            image[1] - ears[1],
            image[2] - ears[2],
          ),
        );
        const heard = (far) => [
          ((far - near) / 343) * 1000,
          (near / far) * (1 - soft) ** met,
        ];
        all.push({ left: heard(left), right: heard(right), met });
      }
  return all;
}

/** A desk in a quiet room, for whatever is small enough to lie on it. */
export const DESK = walls({
  size: [3.4, 4.2, 2.5],
  from: [1.5, 0.75, 0.76],
  ears: [1.55, 1.25, 1.2],
});

/** A few dozen clicks at random places, each up or down: they blur a sound. */
function velvet(ms, name) {
  const next = randomFor(name);
  const every = RATE / 1700;
  return Array.from(
    { length: Math.floor(((ms / 1000) * RATE) / every) },
    (_, i) => {
      const at = Math.round((i + next()) * every);
      return [
        at,
        (next() < 0.5 ? -1 : 1) * Math.exp((-3 * at) / ((ms / 1000) * RATE)),
      ];
    },
  );
}

/**
 * The place around it. First what comes straight back: from the case or the
 * desk (`near`), then from the walls. Then a tail that says it's a room: blurred
 * first, so that no single echo stands out, and then through eight delays that
 * feed each other. Real rooms keep what's between 200 and 2,000 Hz longest, so
 * the tail loses its highs and its lows sooner.
 */
function place(take, room) {
  const { near = [], walls: back = [], tail = 0, bright = 6000 } = room;
  const { level = 1, distance = 1 } = room;
  const { frames, left, right, sentLeft, sentRight } = take;
  const both = sentLeft.map((x, i) => (x + sentRight[i]) * 0.5);
  const echo = (into, ms, loud, open) => {
    const late = Math.round((ms / 1000) * RATE);
    let dull = 0;
    for (let i = late; i < frames; i++) {
      dull += (both[i - late] - dull) * open;
      into[i] += dull * loud;
    }
  };
  for (const [ms, loud, side] of near) {
    echo(left, ms, loud * Math.sqrt(1 - side), 0.45);
    echo(right, ms, loud * Math.sqrt(1 + side), 0.45);
  }
  for (const { left: l, right: r, met } of back) {
    echo(left, l[0], l[1] * distance, 0.5 / met);
    echo(right, r[0], r[1] * distance, 0.5 / met);
  }
  if (!tail) return;
  const blurred = ["left", "right"].map((name) => {
    const to = new Float64Array(frames);
    const clicks = velvet(24, name);
    const share = 1 / Math.sqrt(clicks.length * 0.3);
    const side = name === "left" ? sentLeft : sentRight;
    for (const [at, much] of clicks)
      for (let i = at; i < frames; i++) to[i] += side[i - at] * much * share;
    return to;
  });
  const lines = [1123, 1301, 1493, 1709, 1931, 2203, 2503, 2801].map((n) => ({
    memory: new Float64Array(Math.round(n * (0.45 + tail * 0.45))),
    at: 0,
    dull: 0,
    deep: 0,
  }));
  const open = 1 - Math.exp((-2 * Math.PI * bright) / RATE);
  const under = 1 - Math.exp((-2 * Math.PI * 170) / RATE);
  const keeps = lines.map(
    ({ memory }) => 10 ** ((-3 * memory.length) / (tail * RATE)),
  );
  const early = Math.round(0.006 * RATE);
  for (let i = 0; i < frames; i++) {
    const inLeft = i >= early ? blurred[0][i - early] : 0;
    const inRight = i >= early ? blurred[1][i - early] : 0;
    const outs = lines.map(({ memory, at }) => memory[at]);
    const shared = outs.reduce((sum, out) => sum + out, 0) / 4;
    let l = 0;
    let r = 0;
    for (let k = 0; k < 8; k++) {
      const line = lines[k];
      line.dull += (outs[k] - shared - line.dull) * open;
      line.deep += (line.dull - line.deep) * under;
      line.memory[line.at] =
        (line.dull - line.deep * 0.35) * keeps[k] +
        (k % 2 ? inRight : inLeft) * 0.5;
      line.at = (line.at + 1) % line.memory.length;
      if (k % 2) r += outs[k] * (k % 4 === 1 ? 1 : -1);
      else l += outs[k] * (k % 4 === 0 ? 1 : -1);
    }
    left[i] += l * level;
    right[i] += r * level;
  }
}

/** ITU-R BS.1770's filter: what's high counts more, what's very low less. */
export function weighted(samples) {
  const stages = [
    [
      1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241,
      0.73248077421585,
    ],
    [1, -2, 1, -1.99004745483398, 0.99007225036621],
  ];
  let from = samples;
  for (const [b0, b1, b2, a1, a2] of stages) {
    const to = new Float64Array(from.length);
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    for (let i = 0; i < from.length; i++) {
      const x = from[i];
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      to[i] = y;
    }
    from = to;
  }
  return from;
}

/** How loud the loudest 50 ms is to ears, in decibels under full scale. */
export function loudness(left, right) {
  const a = weighted(left);
  const b = weighted(right);
  const size = Math.round(0.05 * RATE);
  let sum = 0;
  let most = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] ** 2 + b[i] ** 2;
    if (i >= size) sum -= a[i - size] ** 2 + b[i - size] ** 2;
    most = Math.max(most, sum);
  }
  return -0.691 + 10 * Math.log10(most / size + 1e-12);
}

/** What a phone or a laptop plays of it: next to nothing under 400 Hz. */
export function onSmall(samples) {
  const w = (2 * Math.PI * 400) / RATE;
  const alpha = Math.sin(w) / Math.SQRT2;
  const c = Math.cos(w);
  const b0 = (1 + c) / 2 / (1 + alpha);
  const a1 = (-2 * c) / (1 + alpha);
  const a2 = (1 - alpha) / (1 + alpha);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  return samples.map((x) => {
    const y = b0 * (x - 2 * x1 + x2) - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  });
}

/** How much quieter it may be on a small speaker, in decibels. */
const LOST = 5;

/** Takes some of the lows away, until a small speaker plays enough of it. */
function lighten(sides) {
  for (let kept = 1; kept > 0.2; kept *= 0.84) {
    const now = sides.map((side) => {
      const slow = 1 - Math.exp((-2 * Math.PI * 320) / RATE);
      let one = 0;
      let two = 0;
      return side.map((x) => {
        one += (x - one) * slow;
        two += (one - two) * slow;
        return x - two * (1 - kept);
      });
    });
    if (loudness(...now) - loudness(...now.map(onSmall)) <= LOST || kept < 0.24)
      return now;
  }
  return sides;
}

/** Puts it in its place, and makes it ready. */
export function finish(take, room, limits) {
  // Only as far as the room can still be heard after it.
  let last = take.frames - 1;
  while (last > 0 && !take.left[last] && !take.right[last]) last--;
  take.frames = Math.min(
    take.frames,
    last + Math.ceil((0.12 + 1.3 * (room.tail ?? 0)) * RATE),
  );
  for (const side of ["left", "right", "sentLeft", "sentRight"])
    take[side] = take[side].slice(0, take.frames);
  place(take, room);
  return ready([take.left, take.right], limits, room.floor);
}

/** Trims it, and brings it to `loud`, with room to spare. */
export function ready([left, right], { loud, long }, floor = 60) {
  // Nothing this small moves much air slowly, and speakers only strain at it.
  for (const side of [left, right]) {
    const slow = 1 - Math.exp((-2 * Math.PI * floor) / RATE);
    let under = 0;
    let deeper = 0;
    for (let i = 0; i < side.length; i++) {
      under += (side[i] - under) * slow;
      const once = side[i] - under;
      deeper += (once - deeper) * slow;
      side[i] = once - deeper;
    }
  }
  let most = 0;
  for (let i = 0; i < left.length; i++)
    most = Math.max(most, Math.abs(left[i]), Math.abs(right[i]));
  // From the first moment that's heard to the last, 60 dB down.
  let first = 0;
  while (Math.max(Math.abs(left[first]), Math.abs(right[first])) < most * 0.002)
    first++;
  let last = left.length - 1;
  while (Math.max(Math.abs(left[last]), Math.abs(right[last])) < most * 0.001)
    last--;
  first = Math.max(0, first - Math.round(0.0005 * RATE));
  last = Math.min(last, first + Math.round(long * RATE));
  left = left.slice(first, last + 1);
  right = right.slice(first, last + 1);
  const ease = Math.min(
    Math.round(left.length * 0.35),
    Math.round(0.12 * RATE),
  );
  for (let i = 0; i < ease; i++) {
    const kept = Math.sin(((i / ease) * Math.PI) / 2) ** 2;
    left[left.length - 1 - i] *= kept;
    right[right.length - 1 - i] *= kept;
  }
  for (let i = 0; i < 12; i++) {
    left[i] *= i / 12;
    right[i] *= i / 12;
  }
  [left, right] = lighten([left, right]);
  const gain = 10 ** ((loud - loudness(left, right)) / 20);
  // Leaves almost all of it alone, and rounds off a peak before it can clip.
  const round = (x) => {
    const level = Math.abs(x);
    return level < 0.6
      ? x
      : Math.sign(x) * (0.6 + 0.29 * Math.tanh((level - 0.6) / 0.29));
  };
  return [left, right].map((side) =>
    Float32Array.from(side, (x) => round(x * gain)),
  );
}
