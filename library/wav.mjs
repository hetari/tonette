/** The two sides of a WAV file of 16 bits, as `toWav` writes them. */
export function fromWav(file) {
  const frames = (file.length - 44) / 4;
  return [0, 2].map((side) =>
    Float64Array.from(
      { length: frames },
      (_, i) => file.readInt16LE(44 + i * 4 + side) / 32767,
    ),
  );
}

/** A stereo WAV file of 16 or 24 bits. */
export function toWav([left, right], rate, bits = 24) {
  const bytes = bits / 8;
  const most = 2 ** (bits - 1) - 1;
  const size = left.length * bytes * 2;
  const file = Buffer.alloc(44 + size);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + size, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(2, 22);
  file.writeUInt32LE(rate, 24);
  file.writeUInt32LE(rate * bytes * 2, 28);
  file.writeUInt16LE(bytes * 2, 32);
  file.writeUInt16LE(bits, 34);
  file.write("data", 36);
  file.writeUInt32LE(size, 40);
  for (let i = 0; i < left.length; i++) {
    const at = 44 + i * bytes * 2;
    file.writeIntLE(Math.round(left[i] * most), at, bytes);
    file.writeIntLE(Math.round(right[i] * most), at + bytes, bytes);
  }
  return file;
}
