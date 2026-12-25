/**
 * ttf 를 woff2 로 묶고 woff2 에서 표를 꺼낸다(W3C WOFF2 규격). 새 도구를 받지 않으려고 Node 의 brotli 만 쓴다.
 *
 * glyf 는 규격 5.1 의 변환을 거쳐 작게 담고 loca 는 비운다. 브라우저가 글꼴을 풀 때 되살린다.
 */
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";

/** 규격 4.1 의 이름 번호 차례다. */
const KNOWN_TAGS = (
  "cmap,head,hhea,hmtx,maxp,name,OS/2,post,cvt ,fpgm,glyf,loca,prep,CFF ,VORG,EBDT,EBLC,gasp,hdmx,kern,LTSH,PCLT,VDMX,vhea,vmtx,BASE,GDEF,GPOS," +
  "GSUB,EBSC,JSTF,MATH,CBDT,CBLC,COLR,CPAL,SVG ,sbix,acnt,avar,bdat,bloc,bsln,cvar,fdsc,feat,fmtx,fvar,gvar,hsty,just,lcar,mort,morx,opbd,prop," +
  "trak,Zapf,Silf,Glat,Gloc,Feat,Sill"
).split(",");
const HEADER_SIZE = 48;

const u16 = (value: number) => Buffer.from([(value >> 8) & 255, value & 255]);
const u32 = (value: number) => {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
};
/** 규격 4.1 의 UIntBase128 */
const base128 = (value: number) => {
  const out = [value & 0x7f];
  for (let rest = value >>> 7; rest > 0; rest >>>= 7) out.unshift((rest & 0x7f) | 0x80);
  return Buffer.from(out);
};
/** 규격 4.1 의 255UInt16 */
const short255 = (value: number): number[] =>
  value < 253 ? [value] : value < 506 ? [255, value - 253] : value < 762 ? [254, value - 506] : [253, value >> 8, value & 255];

/** 점 하나의 좌표 차이를 규격 5.2 의 표대로 접는다. */
function triplet(dx: number, dy: number, onCurve: boolean, flags: number[], data: number[]): void {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const off = onCurve ? 0 : 128;
  const xSign = dx < 0 ? 0 : 1;
  const ySign = dy < 0 ? 0 : 1;
  const signs = xSign + 2 * ySign;
  if (dx === 0 && ay < 1280) {
    flags.push(off + ((ay & 0xf00) >> 7) + ySign);
    data.push(ay & 255);
  } else if (dy === 0 && ax < 1280) {
    flags.push(off + 10 + ((ax & 0xf00) >> 7) + xSign);
    data.push(ax & 255);
  } else if (ax < 65 && ay < 65) {
    flags.push(off + 20 + ((ax - 1) & 0x30) + (((ay - 1) & 0x30) >> 2) + signs);
    data.push((((ax - 1) & 0xf) << 4) | ((ay - 1) & 0xf));
  } else if (ax < 769 && ay < 769) {
    flags.push(off + 84 + 12 * (((ax - 1) & 0x300) >> 8) + (((ay - 1) & 0x300) >> 6) + signs);
    data.push((ax - 1) & 255, (ay - 1) & 255);
  } else if (ax < 4096 && ay < 4096) {
    flags.push(off + 120 + signs);
    data.push(ax >> 4, ((ax & 0xf) << 4) | (ay >> 8), ay & 255);
  } else {
    flags.push(off + 124 + signs);
    data.push(ax >> 8, ax & 255, ay >> 8, ay & 255);
  }
}

function transformGlyf(glyf: Buffer, loca: Buffer, longLoca: boolean, count: number): Buffer {
  const at = (i: number) => (longLoca ? loca.readUInt32BE(i * 4) : loca.readUInt16BE(i * 2) * 2);
  const contours: number[] = [];
  const points: number[] = [];
  const flags: number[] = [];
  const glyphs: number[] = [];
  const composites: number[] = [];
  const boxes: number[] = [];
  const instructions: number[] = [];
  const boxBitmap = Buffer.alloc(4 * Math.floor((count + 31) / 32));
  const keepBox = (glyph: Buffer, i: number) => {
    boxBitmap[i >> 3]! |= 0x80 >> (i & 7);
    boxes.push(...glyph.subarray(2, 10));
  };

  for (let i = 0; i < count; i += 1) {
    const glyph = glyf.subarray(at(i), at(i + 1));
    const contourCount = glyph.length === 0 ? 0 : glyph.readInt16BE(0);
    contours.push(...u16(contourCount));
    if (contourCount === 0) continue;

    if (contourCount < 0) {
      let p = 10;
      let more = true;
      let hasInstructions = false;
      while (more) {
        const flag = glyph.readUInt16BE(p);
        hasInstructions ||= (flag & 0x100) !== 0;
        more = (flag & 0x20) !== 0;
        p += 4 + (flag & 1 ? 4 : 2) + (flag & 8 ? 2 : flag & 0x40 ? 4 : flag & 0x80 ? 8 : 0);
      }
      composites.push(...glyph.subarray(10, p));
      if (hasInstructions) {
        const length = glyph.readUInt16BE(p);
        glyphs.push(...short255(length));
        instructions.push(...glyph.subarray(p + 2, p + 2 + length));
      }
      keepBox(glyph, i);
      continue;
    }

    let p = 10;
    let last = -1;
    for (let c = 0; c < contourCount; c += 1, p += 2) {
      const end = glyph.readUInt16BE(p);
      points.push(...short255(end - last));
      last = end;
    }
    const total = last + 1;
    const codeLength = glyph.readUInt16BE(p);
    p += 2;
    const code = glyph.subarray(p, p + codeLength);
    p += codeLength;
    const pointFlags: number[] = [];
    while (pointFlags.length < total) {
      const flag = glyph[p++]!;
      pointFlags.push(flag);
      if (flag & 8) for (let repeat = glyph[p++]!; repeat > 0; repeat -= 1) pointFlags.push(flag);
    }
    const axis = (short: number, same: number) =>
      pointFlags.map((flag) => {
        if (flag & short) return flag & same ? glyph[p++]! : -glyph[p++]!;
        if (flag & same) return 0;
        p += 2;
        return glyph.readInt16BE(p - 2);
      });
    const xs = axis(2, 16);
    const ys = axis(4, 32);
    let x = 0;
    let y = 0;
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (let k = 0; k < total; k += 1) {
      x += xs[k]!;
      y += ys[k]!;
      box[0] = Math.min(box[0]!, x);
      box[1] = Math.min(box[1]!, y);
      box[2] = Math.max(box[2]!, x);
      box[3] = Math.max(box[3]!, y);
      triplet(xs[k]!, ys[k]!, (pointFlags[k]! & 1) !== 0, flags, glyphs);
    }
    glyphs.push(...short255(codeLength));
    instructions.push(...code);
    // 점에서 셈한 테두리와 다를 때만 원래 값을 적는다.
    if (box.some((value, side) => value !== glyph.readInt16BE(2 + side * 2))) keepBox(glyph, i);
  }

  const streams = [contours, points, flags, glyphs, composites, [...boxBitmap, ...boxes], instructions].map((bytes) => Buffer.from(bytes));
  return Buffer.concat([u16(0), u16(0), u16(count), u16(longLoca ? 1 : 0), ...streams.map(({ length }) => u32(length)), ...streams]);
}

export function toWoff2(ttf: Buffer): Buffer {
  const tables = Array.from({ length: ttf.readUInt16BE(4) }, (_, i) => {
    const record = 12 + i * 16;
    const start = ttf.readUInt32BE(record + 8);
    return { tag: ttf.toString("latin1", record, record + 4), data: ttf.subarray(start, start + ttf.readUInt32BE(record + 12)) };
  }).filter(({ tag }) => tag !== "DSIG");
  const get = (tag: string) => {
    const found = tables.find((table) => table.tag === tag);
    if (found === undefined) throw new Error(`${tag} 표가 없다`);
    return found;
  };
  // loca 는 glyf 바로 뒤에 온다(규격 5.3).
  const order = tables.filter(({ tag }) => tag !== "loca");
  order.splice(order.indexOf(get("glyf")) + 1, 0, get("loca"));

  const directory: Buffer[] = [];
  const body: Buffer[] = [];
  let sfntSize = 12 + 16 * order.length;
  for (const { tag, data } of order) {
    const known = KNOWN_TAGS.indexOf(tag);
    directory.push(Buffer.from([known < 0 ? 63 : known]));
    if (known < 0) directory.push(Buffer.from(tag, "latin1"));
    directory.push(base128(data.length));
    sfntSize += (data.length + 3) & ~3;
    if (tag === "glyf" || tag === "loca") {
      const packed =
        tag === "loca" ? Buffer.alloc(0) : transformGlyf(data, get("loca").data, get("head").data.readInt16BE(50) === 1, get("maxp").data.readUInt16BE(4));
      directory.push(base128(packed.length));
      body.push(packed);
    } else if (tag === "head") {
      // 손실 없이 접었다는 표시(11번 비트)다(규격 5절).
      const head = Buffer.from(data);
      head.writeUInt16BE(head.readUInt16BE(16) | 0x0800, 16);
      body.push(head);
    } else body.push(data);
  }

  const raw = Buffer.concat(body);
  const packed = brotliCompressSync(raw, {
    params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT,
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_LGWIN]: 22,
      [constants.BROTLI_PARAM_SIZE_HINT]: raw.length,
    },
  });
  const entries = Buffer.concat(directory);
  const length = (HEADER_SIZE + entries.length + packed.length + 3) & ~3;
  const out = Buffer.alloc(length);
  Buffer.concat([
    Buffer.from("wOF2"),
    ttf.subarray(0, 4),
    u32(length),
    u16(order.length),
    u16(0),
    u32(sfntSize),
    u32(packed.length),
    u16(1),
    u16(0),
    Buffer.alloc(20),
    entries,
    packed,
  ]).copy(out);
  return out;
}

/** woff2 에서 표 하나를 꺼낸다. 변환을 거친 glyf·loca 는 담긴 그대로 낸다. */
export function woff2Table(woff2: Buffer, wanted: string): Buffer {
  let at = HEADER_SIZE;
  const readBase128 = () => {
    let value = 0;
    for (;;) {
      const byte = woff2[at++]!;
      value = value * 128 + (byte & 0x7f);
      if ((byte & 0x80) === 0) return value;
    }
  };
  let offset = 0;
  let found: [number, number] | null = null;
  for (let i = 0; i < woff2.readUInt16BE(12); i += 1) {
    const flag = woff2[at++]!;
    let tag = KNOWN_TAGS[flag & 0x3f];
    if ((flag & 0x3f) === 63) {
      tag = woff2.toString("latin1", at, at + 4);
      at += 4;
    }
    let size = readBase128();
    // glyf·loca 는 판 번호 3 이 「변환 없음」 이고 나머지 표는 0 이 「변환 없음」 이다.
    const version = flag >> 6;
    if (tag === "glyf" || tag === "loca" ? version !== 3 : version !== 0) size = readBase128();
    if (tag === wanted) found = [offset, offset + size];
    offset += size;
  }
  if (found === null) throw new Error(`${wanted} 표가 없다`);
  return brotliDecompressSync(woff2.subarray(at, at + woff2.readUInt32BE(20))).subarray(...found);
}

/** 문자표(cmap)에 든 글자의 번호를 작은 차례로 낸다. 형식 4 와 12 를 읽는다. */
export function codePointsOf(cmap: Buffer): number[] {
  const codes = new Set<number>();
  for (let i = 0; i < cmap.readUInt16BE(2); i += 1) {
    const at = cmap.readUInt32BE(4 + i * 8 + 4);
    const format = cmap.readUInt16BE(at);
    if (format === 12) {
      for (let g = 0; g < cmap.readUInt32BE(at + 12); g += 1) {
        const group = at + 16 + g * 12;
        for (let code = cmap.readUInt32BE(group); code <= cmap.readUInt32BE(group + 4); code += 1) codes.add(code);
      }
    } else if (format === 4) {
      const doubled = cmap.readUInt16BE(at + 6);
      for (let s = 0; s < doubled; s += 2) {
        const end = cmap.readUInt16BE(at + 14 + s);
        const start = cmap.readUInt16BE(at + 16 + doubled + s);
        const delta = cmap.readUInt16BE(at + 16 + doubled * 2 + s);
        const rangeAt = at + 16 + doubled * 3 + s;
        const range = cmap.readUInt16BE(rangeAt);
        for (let code = start; code <= end && code !== 0xffff; code += 1) {
          const glyph = range === 0 ? (code + delta) & 0xffff : cmap.readUInt16BE(rangeAt + range + (code - start) * 2);
          if (glyph !== 0) codes.add(code);
        }
      }
    }
  }
  return [...codes].sort((a, b) => a - b);
}
