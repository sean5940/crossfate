/** 소원 글이 적힌 큰 소원지 그림이다. 브라우저에서만 쓴다. 저장하는 그림과 미리 굽는 공유 그림(`scripts/bell-art/bake-wishes.mjs`)이 함께 쓴다. */
import { KR_TOKENS } from "@/lib/design/kr-tokens";

import { visibleLetters } from "./own-wish";
import { SECRET_WISH, wishPaper } from "./wish";
import { drawPaperGlow, drawRope, drawStrawTail, drawWishPaper } from "./wish-paint";

const COLORS = KR_TOKENS.dark;

/** 글을 폭에 맞춰 낱말 사이에서 나눈다. 뒤돌아보는 정규식은 iOS 16.4 보다 낮은 Safari 가 읽지 못해 쓰지 않는다. */
function wrap(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const rows: string[] = [];
  let row = "";
  for (const word of text.split(" ")) {
    const next = row === "" ? word : `${row} ${word}`;
    if (row !== "" && g.measureText(next).width > width) {
      rows.push(row);
      row = word;
    } else row = next;
  }
  return [...rows, row];
}

/** 줄 수는 늘리지 않으면서 폭을 줄여 줄마다 길이를 고르게 한다. 마지막 줄에 한 낱말만 남지 않는다. */
function balance(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  let rows = wrap(g, text, width);
  for (let narrow = width * 0.96; narrow > width * 0.5; narrow *= 0.96) {
    const next = wrap(g, text, narrow);
    if (next.length > rows.length || next.some((row) => g.measureText(row).width > width)) break;
    rows = next;
  }
  return rows;
}

/** 직접 쓴 글을 적는 줄 수와 가장 작은 글자다. 빈칸 없는 예순 글자도 이 안에 든다. */
const OWN_ROWS = 4;
const OWN_SMALLEST = 0.4;
/** 줄 첫머리에 두지 않는 글자다. 닫는 부호와 일본어의 작은 가나·긴소리표다. */
const NOT_FIRST = /^[\p{Pe}\p{Pf}.,!?:;~\u2026\u3001\u3002\uff01\uff0c\uff0e\uff1a\uff1b\uff1f\u30fc\u3005\u3041\u3043\u3045\u3047\u3049\u3063\u3083\u3085\u3087\u30a1\u30a3\u30a5\u30a7\u30a9\u30c3\u30e3\u30e5\u30e7]/u;

/** 태국어는 구절 사이만 띄어 쓴다. 폭보다 긴 구절은 낱말에서 나누고, 앞말에 붙는 부호(\u0e46, \u0e2f)는 떼지 않는다. 나눌 수 없으면 글자로 나눈다. */
function splitLong(word: string, fits: (text: string) => boolean): string[] {
  if (!/[\u0e01-\u0e4e]/.test(word) || typeof Intl.Segmenter !== "function") return visibleLetters(word);
  const parts: string[] = [];
  for (const { segment } of new Intl.Segmenter("th", { granularity: "word" }).segment(word)) {
    if (parts.length > 0 && (/^[\u0e46\u0e2f]/.test(segment) || NOT_FIRST.test(segment))) parts.push((parts.pop() ?? "") + segment);
    else parts.push(segment);
  }
  return parts.flatMap((part) => (fits(part) ? [part] : visibleLetters(part)));
}

/** 직접 쓴 글을 낱말 사이에서 나눈다. 한 낱말이 폭보다 길면 글자에서 나눈다. */
function wrapOwn(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const fits = (row: string) => g.measureText(row).width <= width;
  const rows: string[] = [];
  let row = "";
  for (const word of text.split(" ")) {
    const next = row === "" ? word : `${row} ${word}`;
    if (fits(next)) {
      row = next;
      continue;
    }
    if (row !== "") rows.push(row);
    row = "";
    for (const letter of splitLong(word, fits)) {
      if (row === "" || fits(row + letter)) row += letter;
      else {
        const letters = visibleLetters(row);
        const carried = NOT_FIRST.test(letter) && letters.length > 1 ? (letters.pop() ?? "") : "";
        rows.push(letters.join(""));
        row = carried + letter;
      }
    }
  }
  return [...rows, row];
}

/** 직접 쓴 글이 네 줄 안에 드는 가장 큰 글자를 고른다. 그래도 넘치는 글은 네 줄로 나누고 그릴 때 폭에 맞춰 좁힌다. */
export function fitOwn(g: CanvasRenderingContext2D, text: string, width: number, size: number, fontFamily: string): { lines: string[]; scale: number } {
  for (let scale = 1; scale >= OWN_SMALLEST; scale -= 0.04) {
    g.font = `700 ${Math.round(size * scale)}px ${fontFamily}`;
    let lines = wrapOwn(g, text, width);
    if (lines.length > OWN_ROWS) continue;
    // 줄 수를 늘리지 않으면서 폭을 줄여 끝 줄에 한두 글자만 남지 않게 한다. 한 줄에 들던 낱말을 쪼갤 만큼은 줄이지 않는다.
    const longest = Math.max(...text.split(" ").map((word) => g.measureText(word).width).filter((wide) => wide <= width), width * 0.5);
    for (let narrow = width * 0.96; narrow > longest; narrow *= 0.96) {
      const next = wrapOwn(g, text, narrow);
      if (next.length > lines.length) break;
      lines = next;
    }
    return { lines, scale };
  }
  const letters = visibleLetters(text), each = Math.ceil(letters.length / OWN_ROWS);
  return { lines: Array.from({ length: OWN_ROWS }, (_, i) => letters.slice(i * each, (i + 1) * each).join("")), scale: OWN_SMALLEST };
}

/** 소원의 글. `rows` 는 글쓴이가 줄을 미리 나눠 둔 것이다. */
export interface WishText {
  text: string;
  rows?: readonly string[];
  /** 직접 쓴 글이다. 말로 못 할 소원의 번호로 걸리지만 그림에서는 종이를 펼쳐 적는다. */
  own?: boolean;
}

/** 매듭에 닿지 않게 세 줄 안에 드는 가장 큰 글자를 고른다. */
function fitText(g: CanvasRenderingContext2D, { text, rows }: WishText, width: number, size: number, fontFamily: string) {
  for (let scale = 1; ; scale -= 0.04) {
    g.font = `700 ${Math.round(size * scale)}px ${fontFamily}`;
    const lines = rows ?? balance(g, text, width);
    if (scale < 0.7 || (lines.length <= 3 && lines.every((line) => g.measureText(line).width <= width))) return { lines, scale };
  }
}

export interface WishScene {
  width: number;
  height: number;
  /** 새끼줄의 높이와 굵기 */
  ropeY: number;
  rope: number;
  /** 글을 얹는 자락의 폭과 길이, 매듭의 폭 */
  paper: { width: number; length: number; knot: number };
  text: { size: number; line: number; y: number };
  /** 두 장을 나란히 걸 때 종이 사이 */
  gap?: number;
}

/** 종이 가운데에 소원 글을 적는다. 폭을 넘으면 글자를 줄인다. */
export function drawLetter(g: CanvasRenderingContext2D, letter: WishText, at: { x: number; y: number; width: number; size: number; line: number }, fontFamily: string): void {
  g.textAlign = "center";
  g.fillStyle = COLORS["kr-ottchil"];
  const width = at.width - at.size * 1.6;
  const { lines, scale } = letter.own ? fitOwn(g, letter.text, width, at.size, fontFamily) : fitText(g, letter, width, at.size, fontFamily);
  lines.forEach((row, i) => g.fillText(row, at.x, at.y + (i - (lines.length - 1) / 2) * at.line * scale, letter.own ? width : undefined));
}

/** 두 장이 나란히 걸리면 뒷자락이 바깥으로 비어져 나와 옆 종이의 글을 가리지 않는다. */
export function outward(i: number, count: number): 1 | -1 | undefined {
  return count === 2 ? (i === 0 ? 1 : -1) : undefined;
}

/** 그림에 거는 한 장이다. */
export interface WishSheet {
  wish: number;
  letter: WishText;
}

/** 새끼줄에 걸린 소원지 한 장과 그 위의 글을 그린다. 말로 못 할 소원은 직접 쓴 글이 있을 때만 펼친다. */
export function paintWishScene(g: CanvasRenderingContext2D, scene: WishScene, wish: number, letter: WishText, fontFamily: string): void {
  paintSheets(g, scene, [{ wish, letter }], fontFamily);
}

/** 여러 장이면 `scene.gap` 만큼 띄워 나란히 건다. */
function paintSheets(g: CanvasRenderingContext2D, scene: WishScene, sheets: readonly WishSheet[], fontFamily: string): void {
  const { width, height, rope, paper, text } = scene;
  g.fillStyle = COLORS["kr-ottchil"];
  g.fillRect(0, 0, width, height);
  const at = (x: number) => scene.ropeY + rope * (1 - ((x / width) * 2 - 1) ** 2);
  const strawAt = sheets.length > 1 ? ([[0.5, 1]] as const) : ([[0.14, 1], [0.84, 2]] as const);
  for (const [u, seed] of strawAt) drawStrawTail(g, u * width, at(u * width) + rope * 0.26, rope * 5, seed);
  drawRope(g, { from: -rope, to: width + rope, at, thick: rope, seed: 9 });
  const center = (i: number) => width / 2 + (i - (sheets.length - 1) / 2) * (paper.width + (scene.gap ?? 0));
  // 뒤에 번지는 빛을 먼저 다 깔아야 옆 종이를 덮지 않는다.
  sheets.forEach((_, i) => {
    g.save();
    g.translate(center(i), at(center(i)));
    drawPaperGlow(g, paper.width, paper.length, 0.8);
    g.restore();
  });
  sheets.forEach(({ wish, letter }, i) => {
    const x = center(i);
    const folded = wish === SECRET_WISH && letter.own !== true;
    g.save();
    g.translate(x, at(x));
    drawWishPaper(g, { width: paper.knot, length: paper.length, rope, token: wishPaper(wish), folded, seed: wish, strip: paper.width / paper.knot, lean: outward(i, sheets.length) });
    g.restore();
    if (!folded) drawLetter(g, letter, { x, y: text.y, width: paper.width, size: text.size, line: text.line }, fontFamily);
  });
}

const SAVED: WishScene = {
  width: 1080,
  height: 1350,
  ropeY: 150,
  rope: 46,
  paper: { width: 470, length: 800, knot: 300 },
  text: { size: 50, line: 74, y: 710 },
};
/** 친구의 소원지와 나란히 건 그림이다. */
const SAVED_PAIR: WishScene = {
  width: 1080,
  height: 1350,
  ropeY: 170,
  rope: 46,
  paper: { width: 400, length: 740, knot: 256 },
  text: { size: 44, line: 66, y: 690 },
  gap: 44,
};

/** 그림에 적는 주소다. 그림은 아는 사람 밖으로도 퍼지므로 여럿이 치는 종의 아이디를 뗀다. */
export function bellAddress(address: string): string {
  return address.replace(/\/bell\/.*$/, "/bell");
}

export async function drawWishPicture({
  sheets,
  place,
  address,
  fontFamily,
}: {
  /** 한 장이나 나란히 걸린 두 장 */
  sheets: readonly WishSheet[];
  /** 그림 아래의 글. 걸린 자리나 줄의 이름이다. */
  place: string;
  address: string;
  fontFamily: string;
}): Promise<Blob | null> {
  try {
    // 화면에 한 번도 쓰지 않은 굵기와 글자는 글꼴 조각이 아직 없다.
    await Promise.all([
      document.fonts?.load(`700 44px ${fontFamily}`, sheets.map(({ letter }) => letter.text).join("") + place),
      document.fonts?.load(`500 32px ${fontFamily}`, bellAddress(address)),
    ]).catch(() => {});
    const scene = sheets.length > 1 ? SAVED_PAIR : SAVED;
    const { width, height } = scene;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    paintSheets(g, scene, sheets, fontFamily);
    g.textAlign = "center";
    g.fillStyle = COLORS["kr-mosi"];
    g.font = `700 44px ${fontFamily}`;
    g.fillText(place, width / 2, 1210, width - 120);
    g.fillStyle = COLORS["kr-mosi-muted"];
    g.font = `500 32px ${fontFamily}`;
    g.fillText(bellAddress(address), width / 2, 1276, width - 120);
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}
