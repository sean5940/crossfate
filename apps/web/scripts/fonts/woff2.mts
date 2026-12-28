/**
 * ttf 를 woff2 로 묶고 woff2 를 다시 풀거나 표를 꺼낸다(W3C WOFF2 규격). 새 도구를 받지 않으려고 Node 의 brotli 만 쓴다.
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

/** 줄기 하나를 앞에서부터 읽는다. */
function reader(bytes: Buffer) {
  let at = 0;
  const take = (size: number) => {
    at += size;
    return bytes.subarray(at - size, at);
  };
  const byte = () => take(1)[0]!;
  /** 규격 4.1 의 255UInt16 */
  const short = () => {
    const first = byte();
    if (first === 253) return take(2).readUInt16BE(0);
    return first === 255 ? byte() + 253 : first === 254 ? byte() + 506 : first;
  };
  return { take, byte, short };
}

/** `triplet` 이 접은 점 하나를 편다. */
function unfold(index: number, data: ReturnType<typeof reader>): [dx: number, dy: number] {
  const x = (value: number) => (index & 1 ? value : -value);
  const y = (value: number) => (index & 2 ? value : -value);
  const a = data.byte();
  if (index < 10) return [0, x(((index & 14) << 7) + a)];
  if (index < 20) return [x((((index - 10) & 14) << 7) + a), 0];
  if (index < 84) return [x(1 + ((index - 20) & 0x30) + (a >> 4)), y(1 + (((index - 20) & 0x0c) << 2) + (a & 15))];
  const b = data.byte();
  if (index < 120) return [x(1 + (Math.floor((index - 84) / 12) << 8) + a), y(1 + ((((index - 84) % 12) >> 2) << 8) + b)];
  const c = data.byte();
  if (index < 124) return [x((a << 4) + (b >> 4)), y(((b & 15) << 8) + c)];
  return [x((a << 8) + b), y((c << 8) + data.byte())];
}

/** 좌표 차이 하나를 TrueType 의 가장 짧은 꼴로 담고 점의 표시에 더할 비트를 낸다. */
function packDelta(delta: number, short: number, same: number, out: number[]): number {
  if (delta === 0) return same;
  if (Math.abs(delta) > 255) {
    out.push(...u16(delta));
    return 0;
  }
  out.push(Math.abs(delta));
  return delta > 0 ? short | same : short;
}

/** 이어지는 같은 표시를 한 번만 적는다. */
function packFlags(flags: readonly number[]): number[] {
  const out: number[] = [];
  for (let k = 0, run = 0; k < flags.length; k += run) {
    for (run = 1; run < 256 && flags[k + run] === flags[k]; ) run += 1;
    out.push(...(run > 1 ? [flags[k]! | 8, run - 1] : [flags[k]!]));
  }
  return out;
}

/** `transformGlyf` 를 거꾸로 돌려 glyf 와 긴 꼴의 loca 를 낸다. */
function restoreGlyf(packed: Buffer): { glyf: Buffer; loca: Buffer } {
  if (packed.readUInt16BE(2) !== 0) throw new Error("겹침 표시가 든 glyf 는 풀지 못한다");
  const count = packed.readUInt16BE(4);
  let end = 36;
  const stream = (index: number) => {
    const start = end;
    end += packed.readUInt32BE(8 + index * 4);
    return reader(packed.subarray(start, end));
  };
  const contours = stream(0);
  const points = stream(1);
  const flags = stream(2);
  const data = stream(3);
  const composites = stream(4);
  const boxes = stream(5);
  const instructions = stream(6);
  const boxBitmap = boxes.take(4 * Math.floor((count + 31) / 32));

  const glyphOf = (i: number): Buffer => {
    const contourCount = contours.take(2);
    const contourTotal = contourCount.readInt16BE(0);
    if (contourTotal === 0) return Buffer.alloc(0);
    const box = boxBitmap[i >> 3]! & (0x80 >> (i & 7)) ? boxes.take(8) : null;

    if (contourTotal < 0) {
      if (box === null) throw new Error(`합친 글리프 ${i} 에 테두리가 없다`);
      const parts = [contourCount, box];
      let hasInstructions = false;
      for (let more = true; more; ) {
        const head = composites.take(4);
        const flag = head.readUInt16BE(0);
        parts.push(head, composites.take((flag & 1 ? 4 : 2) + (flag & 8 ? 2 : flag & 0x40 ? 4 : flag & 0x80 ? 8 : 0)));
        hasInstructions ||= (flag & 0x100) !== 0;
        more = (flag & 0x20) !== 0;
      }
      if (hasInstructions) {
        const length = data.short();
        parts.push(u16(length), instructions.take(length));
      }
      return Buffer.concat(parts);
    }

    let last = -1;
    const ends = Array.from({ length: contourTotal }, () => u16((last += points.short())));
    const pointFlags: number[] = [];
    const xs: number[] = [];
    const ys: number[] = [];
    const bounds: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let k = 0, x = 0, y = 0; k <= last; k += 1) {
      const flag = flags.byte();
      const [dx, dy] = unfold(flag & 0x7f, data);
      x += dx;
      y += dy;
      bounds[0] = Math.min(bounds[0], x);
      bounds[1] = Math.min(bounds[1], y);
      bounds[2] = Math.max(bounds[2], x);
      bounds[3] = Math.max(bounds[3], y);
      pointFlags.push((flag & 0x80 ? 0 : 1) | packDelta(dx, 2, 16, xs) | packDelta(dy, 4, 32, ys));
    }
    const length = data.short();
    const outline = Buffer.from([...packFlags(pointFlags), ...xs, ...ys]);
    return Buffer.concat([contourCount, box ?? Buffer.concat(bounds.map(u16)), ...ends, u16(length), instructions.take(length), outline]);
  };

  const glyphs = Array.from({ length: count }, (_, i) => padded(glyphOf(i)));
  let offset = 0;
  const loca = Buffer.concat([u32(0), ...glyphs.map(({ length }) => u32((offset += length)))]);
  return { glyf: Buffer.concat(glyphs), loca };
}

/** 네 바이트에 맞춘다. */
const padded = (bytes: Buffer) => Buffer.concat([bytes, Buffer.alloc(-bytes.length & 3)]);

/**
 * woff2 를 ttf 로 푼다. `hb-subset` 에 원본을 줄 때 쓴다.
 *
 * `hb-subset` 이 woff2 를 바로 열게 하면 글자가 빠진다. FreeType 은 맨 마지막 글리프를 잃고(Gothic A1 의 「랗」 받침, Hahmlet 의 굵은 「₩」) CoreText 는
 * 가변 글꼴을 열지 못한다. 검사 합은 0 으로 둔다. `hb-subset` 은 읽을 때 보지 않고 낼 때 새로 적는다.
 */
export function toTtf(woff2: Buffer): Buffer {
  const tables = new Map(tablesIn(woff2).map(({ tag, data, transformed }) => {
    if (transformed && tag !== "glyf" && tag !== "loca") throw new Error(`변환한 ${tag} 표는 풀지 못한다`);
    return [tag, data];
  }));
  const { glyf, loca } = restoreGlyf(tables.get("glyf")!);
  const head = Buffer.from(tables.get("head")!);
  // loca 를 긴 꼴로 적었다.
  head.writeInt16BE(1, 50);
  tables.set("glyf", glyf).set("loca", loca).set("head", head);

  const sorted = [...tables].sort(([a], [b]) => (a < b ? -1 : 1));
  let offset = 12 + 16 * sorted.length;
  const records = sorted.map(([tag, { length }]) => {
    const record = Buffer.concat([Buffer.from(tag, "latin1"), u32(0), u32(offset), u32(length)]);
    offset += (length + 3) & ~3;
    return record;
  });
  return Buffer.concat([woff2.subarray(4, 8), u16(sorted.length), Buffer.alloc(6), ...records, ...sorted.map(([, data]) => padded(data))]);
}

interface Woff2Table {
  tag: string;
  data: Buffer;
  /** glyf 처럼 규격 5절의 변환을 거친 채로 담겼다. */
  transformed: boolean;
}

/** woff2 에 든 표를 담긴 차례와 꼴 그대로 낸다. */
function tablesIn(woff2: Buffer): Woff2Table[] {
  let at = HEADER_SIZE;
  const readBase128 = () => {
    let value = 0;
    for (;;) {
      const byte = woff2[at++]!;
      value = value * 128 + (byte & 0x7f);
      if ((byte & 0x80) === 0) return value;
    }
  };
  const entries = Array.from({ length: woff2.readUInt16BE(12) }, () => {
    const flag = woff2[at++]!;
    let tag = KNOWN_TAGS[flag & 0x3f]!;
    if ((flag & 0x3f) === 63) {
      tag = woff2.toString("latin1", at, at + 4);
      at += 4;
    }
    const size = readBase128();
    // glyf·loca 는 판 번호 3 이 「변환 없음」 이고 나머지 표는 0 이 「변환 없음」 이다.
    const transformed = flag >> 6 !== (tag === "glyf" || tag === "loca" ? 3 : 0);
    return { tag, transformed, size: transformed ? readBase128() : size };
  });
  const body = reader(brotliDecompressSync(woff2.subarray(at, at + woff2.readUInt32BE(20))));
  return entries.map(({ tag, transformed, size }) => ({ tag, transformed, data: body.take(size) }));
}

/** woff2 에서 표 하나를 꺼낸다. 변환을 거친 glyf·loca 는 담긴 그대로 낸다. */
export function woff2Table(woff2: Buffer, wanted: string): Buffer {
  const found = tablesIn(woff2).find(({ tag }) => tag === wanted);
  if (found === undefined) throw new Error(`${wanted} 표가 없다`);
  return found.data;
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
