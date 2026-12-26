/**
 * 태국어 부호를 제자리에 놓은 글리프를 글꼴에 더한다. `build.mts` 가 부른다.
 *
 * `next/og` 는 글꼴의 자리표(GPOS)와 꼴표(GSUB)를 쓰지 않는다. 그대로 두면 성조 부호가 윗모음에 파묻힌다.
 * 자음과 부호 묶음을 모두 `hb-shape` 로 잡아 보고 자리나 꼴이 바뀌는 글리프마다 개인 영역 글자를 하나씩 준다.
 * 그 글자의 글리프는 원래 글리프를 그 자리로 옮긴 합성 글리프다. 묶음을 어떤 글자로 바꿀지는 표로 돌려준다.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const PRIVATE_START = 0xe000;
const PRIVATE_END = 0xf8ff;
const SARA_AA = "\u0e32";
/** 표에서 자음 자리를 뜻한다. */
const BASE = "\u25cc";

const chars = (from: number, to: number): string[] => Array.from({ length: to - from + 1 }, (_, i) => String.fromCharCode(from + i));

const CONSONANTS = chars(0x0e01, 0x0e2e);
const VOWELS = ["\u0e31", ...chars(0x0e34, 0x0e3a), "\u0e47", "\u0e4d"];
const TONES = chars(0x0e48, 0x0e4c);
/** 자음 뒤에 올 수 있는 부호 묶음이다. 모음과 성조는 하나씩이고, ำ 는 성조 뒤에 온다. */
const MARKS = [
  ...["", ...VOWELS].flatMap((vowel) => ["", ...TONES].map((tone) => vowel + tone)).filter((marks) => marks !== ""),
  ...["", ...TONES].map((tone) => `${tone}\u0e33`),
];

/** `marks` 의 차례대로 칸이 있다. 빈 칸은 바꾸지 않는 묶음이고, 자음이 그대로면 그 자리를 점선 동그라미로 적는다. */
export interface ThaiMarkTable {
  marks: string[];
  rows: Record<string, string[]>;
}

interface Glyph {
  advance: number;
  bearing: number;
  outline: Uint8Array;
}

interface Placed {
  glyph: number;
  dx: number;
  dy: number;
  advance: number;
}

/** 이 단계가 고치는 표만 풀어 둔 글꼴이다. */
interface OpenFont {
  tables: Map<string, Uint8Array>;
  glyphs: Glyph[];
  /** 글자 번호에서 글리프 번호로 간다. */
  cmap: Map<number, number>;
}

const viewOf = (bytes: Uint8Array): DataView => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function readFont(bytes: Uint8Array): OpenFont {
  const view = viewOf(bytes);
  const tables = new Map<string, Uint8Array>();
  for (let i = 0; i < view.getUint16(4); i += 1) {
    const at = 12 + i * 16;
    const offset = view.getUint32(at + 8);
    tables.set(String.fromCharCode(...bytes.subarray(at, at + 4)), bytes.slice(offset, offset + view.getUint32(at + 12)));
  }
  const table = (tag: string): Uint8Array => {
    const found = tables.get(tag);
    if (found === undefined) throw new Error(`글꼴에 ${tag} 표가 없다`);
    return found;
  };
  const count = viewOf(table("maxp")).getUint16(4);
  if (viewOf(table("hhea")).getUint16(34) !== count) throw new Error("너비를 줄여 적은 글꼴은 다루지 않는다");
  const long = viewOf(table("head")).getInt16(50) === 1;
  const loca = viewOf(table("loca"));
  const offsetOf = (glyph: number): number => (long ? loca.getUint32(glyph * 4) : loca.getUint16(glyph * 2) * 2);
  const hmtx = viewOf(table("hmtx"));
  const glyphs = Array.from({ length: count }, (_, glyph) => ({
    advance: hmtx.getUint16(glyph * 4),
    bearing: hmtx.getInt16(glyph * 4 + 2),
    outline: table("glyf").slice(offsetOf(glyph), offsetOf(glyph + 1)),
  }));
  return { tables, glyphs, cmap: readCmap(viewOf(table("cmap"))) };
}

function readCmap(view: DataView): Map<number, number> {
  const at = Array.from({ length: view.getUint16(2) }, (_, i) => view.getUint32(8 + i * 8)).find((offset) => view.getUint16(offset) === 4);
  if (at === undefined) throw new Error("cmap 꼴 4 표가 없다");
  const segments = view.getUint16(at + 6) / 2;
  const cmap = new Map<number, number>();
  for (let i = 0; i < segments; i += 1) {
    const [end, start, delta] = [at + 14 + i * 2, at + 16 + (segments + i) * 2, at + 16 + (segments * 2 + i) * 2].map((place) => view.getUint16(place)) as [number, number, number];
    const rangeAt = at + 16 + (segments * 3 + i) * 2;
    const range = view.getUint16(rangeAt);
    for (let code = start; code <= end && code !== 0xffff; code += 1) {
      const found = range === 0 ? code : view.getUint16(rangeAt + range + (code - start) * 2);
      const glyph = range !== 0 && found === 0 ? 0 : (found + delta) & 0xffff;
      if (glyph !== 0) cmap.set(code, glyph);
    }
  }
  return cmap;
}

/** 앞서 더한 글리프를 떼어 낸다. 몇 번을 돌려도 같은 파일이 나온다. */
function withoutMarks(font: OpenFont): OpenFont {
  const added = [...font.cmap].filter(([code]) => code >= PRIVATE_START && code <= PRIVATE_END);
  if (added.length === 0) return font;
  const first = Math.min(...added.map(([, glyph]) => glyph));
  if (first + added.length !== font.glyphs.length) throw new Error("개인 영역 글자가 글꼴 끝에 모여 있지 않다");
  return { ...font, glyphs: font.glyphs.slice(0, first), cmap: new Map([...font.cmap].filter(([, glyph]) => glyph < first)) };
}

function concat(parts: readonly Uint8Array[]): Uint8Array {
  const bytes = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    bytes.set(part, at);
    at += part.length;
  }
  return bytes;
}

const pad = (bytes: Uint8Array, unit: number): Uint8Array => concat([bytes, new Uint8Array((unit - (bytes.length % unit)) % unit)]);
const u16s = (values: readonly number[]): Uint8Array => new Uint8Array(values.flatMap((value) => [(value >> 8) & 0xff, value & 0xff]));
const u32s = (values: readonly number[]): Uint8Array => u16s(values.flatMap((value) => [value >>> 16, value & 0xffff]));

function writeCmap(cmap: ReadonlyMap<number, number>): Uint8Array {
  // 글자와 글리프가 나란히 느는 구간마다 한 줄이다. 마지막 줄은 표의 끝 표시다.
  const segments: { start: number; end: number; delta: number }[] = [];
  for (const [code, glyph] of [...cmap].sort(([a], [b]) => a - b)) {
    const last = segments.at(-1);
    if (last !== undefined && last.end + 1 === code && code + last.delta === glyph) last.end = code;
    else segments.push({ start: code, end: code, delta: glyph - code });
  }
  segments.push({ start: 0xffff, end: 0xffff, delta: 1 });
  const power = Math.floor(Math.log2(segments.length));
  const body = [
    segments.length * 2,
    2 ** power * 2,
    power,
    (segments.length - 2 ** power) * 2,
    ...segments.map(({ end }) => end),
    0,
    ...segments.map(({ start }) => start),
    ...segments.map(({ delta }) => delta),
    ...segments.map(() => 0),
  ];
  // 유니코드와 윈도 두 항목이 같은 표를 가리킨다.
  return concat([u16s([0, 2, 0, 3]), u32s([20]), u16s([3, 1]), u32s([20]), u16s([4, body.length * 2 + 6, 0, ...body])]);
}

function checksum(bytes: Uint8Array): number {
  const view = viewOf(pad(bytes, 4));
  let sum = 0;
  for (let at = 0; at < view.byteLength; at += 4) sum = (sum + view.getUint32(at)) >>> 0;
  return sum;
}

function writeFont({ tables: original, glyphs, cmap }: OpenFont): Uint8Array {
  const tables = new Map<string, Uint8Array>([...original].map(([tag, bytes]) => [tag, bytes.slice()]));
  const view = (tag: string): DataView => viewOf(tables.get(tag)!);
  const outlines = glyphs.map(({ outline }) => pad(outline, 2));
  const offsets = [0];
  for (const outline of outlines) offsets.push(offsets.at(-1)! + outline.length);
  if (offsets.at(-1)! > 0x1fffe) throw new Error("글리프가 짧은 loca 표에 담기지 않는다");
  tables.set("glyf", concat(outlines));
  tables.set("loca", u16s(offsets.map((offset) => offset / 2)));
  tables.set("hmtx", u16s(glyphs.flatMap(({ advance, bearing }) => [advance, bearing])));
  tables.set("cmap", writeCmap(cmap));
  view("head").setInt16(50, 0);
  view("head").setUint32(8, 0);
  view("hhea").setUint16(34, glyphs.length);
  view("maxp").setUint16(4, glyphs.length);
  view("OS/2").setUint16(66, Math.max(...cmap.keys()));

  const tags = [...tables.keys()].sort();
  const power = Math.floor(Math.log2(tags.length));
  let at = 12 + tags.length * 16;
  const records = tags.map((tag) => {
    const bytes = tables.get(tag)!;
    const record = concat([new TextEncoder().encode(tag), u32s([checksum(bytes), at, bytes.length])]);
    at += pad(bytes, 4).length;
    return record;
  });
  const header = concat([u32s([0x00010000]), u16s([tags.length, 2 ** power * 16, power, (tags.length - 2 ** power) * 16]), ...records]);
  const font = concat([header, ...tags.map((tag) => pad(tables.get(tag)!, 4))]);
  const headAt = viewOf(font).getUint32(12 + tags.indexOf("head") * 16 + 8);
  viewOf(font).setUint32(headAt + 8, (0xb1b0afba - checksum(font)) >>> 0);
  return font;
}

/** HarfBuzz 가 글마다 놓은 글리프다. 자리는 앞 글리프가 끝난 곳에서 잰다. */
function shape(font: Uint8Array, texts: readonly string[]): Placed[][] {
  const folder = mkdtempSync(path.join(tmpdir(), "thai-marks-"));
  try {
    const [fontFile, textFile] = [path.join(folder, "font.ttf"), path.join(folder, "texts.txt")];
    writeFileSync(fontFile, font);
    writeFileSync(textFile, `${texts.join("\n")}\n`);
    const out = execFileSync("hb-shape", ["--no-glyph-names", "--output-format=json", `--font-file=${fontFile}`, `--text-file=${textFile}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const lines = out.trim().split("\n");
    if (lines.length !== texts.length) throw new Error("hb-shape 의 줄 수가 글의 수와 다르다");
    return lines.map((line) => (JSON.parse(line) as { g: number; dx: number; dy: number; ax: number }[]).map(({ g, dx, dy, ax }) => ({ glyph: g, dx, dy, advance: ax })));
  } finally {
    rmSync(folder, { recursive: true });
  }
}

/** 원래 글리프를 (dx, dy) 만큼 옮긴 합성 글리프다. */
function moved(source: Glyph, { glyph, dx, dy, advance }: Placed): Glyph {
  const box = viewOf(source.outline);
  const [left, bottom, right, top] = [2, 4, 6, 8].map((at) => box.getInt16(at)) as [number, number, number, number];
  // 0x0003 은 옮길 거리를 두 바이트로 적는다는 표시다.
  return { advance, bearing: left + dx, outline: u16s([-1, left + dx, bottom + dy, right + dx, top + dy, 0x0003, glyph, dx, dy]) };
}

export function placeThaiMarks(bytes: Uint8Array): { font: Uint8Array; table: ThaiMarkTable } {
  const font = withoutMarks(readFont(bytes));
  const glyphs = [...font.glyphs];
  const cmap = new Map(font.cmap);
  const plain = writeFont(font);
  const codes = new Map<string, string>();

  /** 그 글리프를 그 자리에 그리는 글자다. 원래 글자로 되면 원래 글자를 쓴다. */
  const charOf = (placed: Placed, usual: readonly string[]): string => {
    const { glyph, dx, dy, advance } = placed;
    const same = usual.find((char) => dx === 0 && dy === 0 && font.cmap.get(char.charCodeAt(0)) === glyph && font.glyphs[glyph]!.advance === advance);
    if (same !== undefined) return same;
    const key = [glyph, dx, dy, advance].join();
    const known = codes.get(key);
    if (known !== undefined) return known;
    const code = PRIVATE_START + codes.size;
    if (code > PRIVATE_END) throw new Error("개인 영역이 모자란다");
    cmap.set(code, glyphs.length);
    glyphs.push(moved(font.glyphs[glyph]!, placed));
    codes.set(key, String.fromCharCode(code));
    return String.fromCharCode(code);
  };

  const shaped = shape(plain, CONSONANTS.flatMap((consonant) => MARKS.map((marks) => consonant + marks)));
  const rows = new Map<string, string[]>();
  CONSONANTS.forEach((consonant, row) => {
    const cells = MARKS.map((marks, column) => {
      const usual = [consonant, ...marks, SARA_AA];
      const text = shaped[row * MARKS.length + column]!.map((placed) => charOf(placed, usual)).join("");
      return text === consonant + marks ? "" : text.replace(consonant, BASE);
    });
    // 자음을 빼고 칸이 모두 같은 줄은 하나로 묶는다.
    const same = [...rows].find(([, others]) => others.every((cell, i) => cell === cells[i]))?.[0];
    if (same !== undefined) rows.delete(same);
    rows.set((same ?? "") + consonant, cells);
  });

  // 합성 글리프는 조각 하나로 되어 있어 점과 윤곽의 최댓값은 원래 글꼴의 가장 큰 글리프를 넘지 않는다.
  const maxp = font.tables.get("maxp")!.slice();
  const limits = viewOf(maxp);
  limits.setUint16(10, Math.max(limits.getUint16(6), limits.getUint16(10)));
  limits.setUint16(12, Math.max(limits.getUint16(8), limits.getUint16(12)));
  limits.setUint16(30, Math.max(2, limits.getUint16(30)));
  return {
    font: writeFont({ tables: new Map(font.tables).set("maxp", maxp), glyphs, cmap }),
    table: { marks: MARKS, rows: Object.fromEntries(rows) },
  };
}

/** 개인 영역 글자는 눈에 보이지 않아 번호로 적는다. */
export function tableFile({ marks, rows }: ThaiMarkTable): string {
  const line = (value: unknown): string => JSON.stringify(value).replace(/[\ue000-\uf8ff]/g, (char) => `\\u${char.charCodeAt(0).toString(16)}`);
  const body = Object.entries(rows).map(([consonants, cells]) => `    ${line(consonants)}: ${line(cells)}`);
  return `{\n  "marks": ${line(marks)},\n  "rows": {\n${body.join(",\n")}\n  }\n}\n`;
}
