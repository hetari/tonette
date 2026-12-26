// Makes a zip, for the downloads.
import { crc32, deflateRawSync } from "node:zlib";

/** 1 January 2026, so that the same files always make the same zip. */
const DAY = ((2026 - 1980) << 9) | (1 << 5) | 1;

/** @param {[name: string, content: Buffer | string][]} files */
export function zip(files) {
  const parts = [];
  const index = [];
  let at = 0;
  for (const [name, said] of files) {
    const path = Buffer.from(name);
    const content = Buffer.from(said);
    // An MP3 is as small as it gets.
    const isPacked = !name.endsWith(".mp3");
    const packed = isPacked ? deflateRawSync(content, { level: 9 }) : content;
    const about = Buffer.alloc(26);
    about.writeUInt16LE(20, 0);
    about.writeUInt16LE(isPacked ? 8 : 0, 4);
    about.writeUInt16LE(DAY, 8);
    about.writeUInt32LE(crc32(content), 10);
    about.writeUInt32LE(packed.length, 14);
    about.writeUInt32LE(content.length, 18);
    about.writeUInt16LE(path.length, 22);
    parts.push(Buffer.from("PK\x03\x04"), about, path, packed);
    const where = Buffer.alloc(14);
    where.writeUInt32LE(at, 10);
    index.push(Buffer.from("PK\x01\x02\x14\x00"), about, where, path);
    at += 30 + path.length + packed.length;
  }
  const list = Buffer.concat(index);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06");
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(list.length, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, list, end]);
}
