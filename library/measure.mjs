// What can be measured about a sound, to find faults before anyone listens.
import { RATE } from "./studio.mjs";

function spectrum(samples, from, size) {
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  for (let i = 0; i < size; i++)
    re[i] =
      (samples[from + i] ?? 0) *
      (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j]] = [re[j], re[i]];
  }
  for (let len = 2; len <= size; len <<= 1) {
    const turn = (-2 * Math.PI) / len;
    for (let i = 0; i < size; i += len)
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(turn * k),
          s = Math.sin(turn * k);
        const a = i + k,
          b = a + len / 2;
        const x = re[b] * c - im[b] * s,
          y = re[b] * s + im[b] * c;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
  }
  return Float64Array.from(
    { length: size / 2 },
    (_, i) => re[i] ** 2 + im[i] ** 2,
  );
}

const BANDS = 18;
/** Its shape in time and pitch, how bright it is, and what mono leaves of it. */
export function describe([left, right]) {
  const n = left.length;
  const mono = new Float64Array(n);
  let both = 0,
    one = 0,
    peak = 0,
    first = 0;
  for (let i = 0; i < n; i++) {
    mono[i] = (left[i] + right[i]) / 2;
    both += (left[i] ** 2 + right[i] ** 2) / 2;
    one += mono[i] ** 2;
    const most = Math.max(Math.abs(left[i]), Math.abs(right[i]));
    if (most > peak) {
      peak = most;
      first = i;
    }
  }
  // How long it's heard: until only a ten-thousandth of its energy is left.
  let rest = 0,
    end = n - 1;
  while (end > 0 && rest < one * 0.001) rest += mono[end--] ** 2;
  // Twelve slices of 40 ms, each in 18 bands from 90 Hz to 16 kHz.
  const size = 2048;
  const shape = [];
  let power = 0,
    weighed = 0,
    sharp = 0;
  for (let slice = 0; slice < 12; slice++) {
    const bins = spectrum(mono, Math.round(slice * 0.04 * RATE), size);
    const bands = new Array(BANDS).fill(0);
    for (let i = 1; i < bins.length; i++) {
      const hz = (i * RATE) / size;
      const at = Math.floor(
        (Math.log2(hz / 90) / Math.log2(16000 / 90)) * BANDS,
      );
      if (at >= 0 && at < BANDS) bands[at] += bins[i];
      power += bins[i];
      weighed += bins[i] * hz;
      if (hz > 5000) sharp += bins[i];
    }
    shape.push(bands);
  }
  const most = Math.max(...shape.flat());
  return {
    long: (end + 1) / RATE,
    file: n / RATE,
    peak: 20 * Math.log10(peak),
    toPeak: (first / RATE) * 1000,
    centre: Math.round(weighed / power),
    sharp: 10 * Math.log10(sharp / power + 1e-9),
    mono: 10 * Math.log10(one / both),
    shape: shape.map((bands) =>
      bands.map((band) =>
        Math.round(Math.max(10 * Math.log10(band / most + 1e-6), -45)),
      ),
    ),
  };
}

/** How different two are, in decibels a band, where either is heard. */
export function apart(a, b) {
  let sum = 0,
    count = 0;
  a.shape.forEach((bands, i) =>
    bands.forEach((band, j) => {
      const other = b.shape[i][j];
      if (Math.max(band, other) <= -40) return;
      sum += Math.abs(band - other);
      count++;
    }),
  );
  return sum / Math.max(count, 1);
}
