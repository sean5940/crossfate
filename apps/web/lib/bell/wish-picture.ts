/** 소원 글이 적힌 큰 소원지 그림이다. 브라우저에서만 쓴다. 저장하는 그림과 미리 굽는 공유 그림(`scripts/bell-art/bake-wishes.mjs`)이 함께 쓴다. */
import { KR_TOKENS } from "@/lib/design/kr-tokens";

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

/** 소원의 글. `rows` 는 글쓴이가 줄을 미리 나눠 둔 것이다. */
export interface WishText {
  text: string;
  rows?: readonly string[];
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
}

/** 새끼줄에 걸린 소원지 한 장과 그 위의 글을 그린다. 말로 못 할 소원은 접힌 종이만 그린다. */
export function paintWishScene(g: CanvasRenderingContext2D, scene: WishScene, wish: number, letter: WishText, fontFamily: string): void {
  const { width, height, rope, paper } = scene;
  g.fillStyle = COLORS["kr-ottchil"];
  g.fillRect(0, 0, width, height);
  const at = (x: number) => scene.ropeY + rope * (1 - ((x / width) * 2 - 1) ** 2);
  for (const [u, seed] of [[0.14, 1], [0.84, 2]] as const) drawStrawTail(g, u * width, at(u * width) + rope * 0.26, rope * 5, seed);
  drawRope(g, { from: -rope, to: width + rope, at, thick: rope, seed: 9 });
  const folded = wish === SECRET_WISH;
  g.save();
  g.translate(width / 2, at(width / 2));
  drawPaperGlow(g, paper.width, paper.length, 0.8);
  drawWishPaper(g, { width: paper.knot, length: paper.length, rope, token: wishPaper(wish), folded, seed: wish, strip: paper.width / paper.knot });
  g.restore();
  if (folded) return;
  g.textAlign = "center";
  g.fillStyle = COLORS["kr-ottchil"];
  const { lines, scale } = fitText(g, letter, paper.width - scene.text.size * 1.6, scene.text.size, fontFamily);
  lines.forEach((row, i) => g.fillText(row, width / 2, scene.text.y + (i - (lines.length - 1) / 2) * scene.text.line * scale));
}

const SAVED: WishScene = {
  width: 1080,
  height: 1350,
  ropeY: 150,
  rope: 46,
  paper: { width: 470, length: 800, knot: 300 },
  text: { size: 50, line: 74, y: 710 },
};

export async function drawWishPicture({
  wish,
  letter,
  place,
  address,
  fontFamily,
}: {
  wish: number;
  letter: WishText;
  /** 걸린 자리. 줄에 걸지 못했으면 줄의 이름이다. */
  place: string;
  address: string;
  fontFamily: string;
}): Promise<Blob | null> {
  try {
    const { width, height } = SAVED;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    paintWishScene(g, SAVED, wish, letter, fontFamily);
    g.textAlign = "center";
    g.fillStyle = COLORS["kr-mosi"];
    g.font = `700 44px ${fontFamily}`;
    g.fillText(place, width / 2, 1210, width - 120);
    g.fillStyle = COLORS["kr-mosi-muted"];
    g.font = `500 32px ${fontFamily}`;
    g.fillText(address, width / 2, 1276, width - 120);
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}
