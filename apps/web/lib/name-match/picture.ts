/**
 * 저장하는 그림(1080×1350)이다. 무엇을 어디에 놓는지는 `namePicture` 가 목록으로 정하고 브라우저가 캔버스에 옮긴다.
 * 이름이 들어가므로 서버에서 만들지 않는다. 판은 화면과 같은 `layBoard` 가 놓는다. 색은 늘 밝은 판이다.
 */
import type { KrColorToken } from "@/lib/design/kr-tokens";
import { balanced, widthOf } from "@/lib/newyear/card-scene";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";

import { CROWDED, layBoard, type BoardCell, type BoardSize, type Box } from "./board";

export const PICTURE_WIDTH = 1080;
export const PICTURE_HEIGHT = 1350;
export const PICTURE_FILE = "crossfate-name-match.png";

const BOARD_X = 60;
const TITLE_Y = 60;
const BOARD_Y = 240;
const BOARD_END = 1020;
const SEAM = 4;
const HEAD = 150;
const LAST = 210;

/** 칸이 적으면 줄이 줄어 판이 낮아진다. 자리가 비어 보이지 않게 그만큼 크게 놓는다. */
const zoomOf = (count: number): number => (count <= 3 ? 1.45 : count === 4 ? 1.3 : count === 5 ? 1.15 : 1);

const pictureBoardSize = (count: number, heroes: number): BoardSize => {
  const zoom = zoomOf(count);
  return {
    width: 960,
    seam: SEAM,
    head: Math.round(HEAD * zoom),
    last: Math.round(LAST * zoom),
    middle: (cells) => Math.round(Math.min(90, Math.floor((420 - SEAM * 2) / (cells - 3))) * zoom),
    // 100 은 세 칸이라 양옆의 글자리가 남게 넓히지 않는다.
    hero: heroes > 2 ? 200 : Math.round(200 * Math.min(zoom, 1.3)),
  };
};

export interface PictureCloth extends Box {
  fill: KrColorToken;
}

export interface PictureText {
  text: string;
  x: number;
  /** 글자의 밑줄 자리다. */
  y: number;
  size: number;
  weight: 500 | 700;
  anchor: "start" | "middle";
}

export interface NamePicture {
  cloths: readonly PictureCloth[];
  texts: readonly PictureText[];
}

export interface PictureContent {
  /** 「김하늘 × 박도윤」. 이름을 가리면 null 이다. */
  title: string | null;
  cells: readonly BoardCell[];
  rows: readonly (readonly number[])[];
  /** 마지막 줄 양옆의 글이다. */
  left: readonly string[];
  right: readonly string[];
  /** 결과의 한 문장이다. */
  line: string;
  /** 첫 두 칸을 더하는 법이다. */
  sum: string;
  play: string;
  address: string;
}

const LONG_TITLE = 14;
const middle = PICTURE_WIDTH / 2;
/** 글자가 칸을 넘으면 넘지 않을 만큼만 줄인다. */
const fitted = (text: string, size: number, width: number) => Math.min(size, Math.floor(width / widthOf(text)));

export function namePicture({ title, cells, rows, left, right, line, sum, play, address }: PictureContent): NamePicture {
  const board = layBoard(cells, rows.slice(1), pictureBoardSize(cells.length, rows.at(-1)?.length ?? 2));
  // 줄이 적은 판은 정한 자리의 가운데에 놓는다. 제목이 없으면 제목 자리까지 쓴다.
  const from = title === null ? TITLE_Y : BOARD_Y;
  const top = from + Math.max(0, Math.round((BOARD_END - from - board.height) / 2));
  const at = (box: Box): Box => ({ ...box, x: box.x + BOARD_X, y: box.y + top });
  const cloths: PictureCloth[] = board.patches.map((patch) => ({ ...at(patch), fill: patch.tone === "ssuk" ? "kr-yeonssuk" : "kr-changho" }));
  const texts: PictureText[] = [];
  const put = (text: string, x: number, y: number, size: number, weight: 500 | 700 = 700, anchor: "start" | "middle" = "middle") =>
    texts.push({ text, x: Math.round(x), y: Math.round(y), size: Math.round(size), weight, anchor });

  const crowded = cells.length >= CROWDED;
  const zoom = zoomOf(cells.length);
  board.rows.forEach((row, index) => {
    row.map(at).forEach((box, spot) => {
      const value = String(row[spot]!.value);
      const x = box.x + box.width / 2;
      if (index === 0) {
        const { side, letter } = cells[spot]!;
        cloths.push({ ...box, fill: side === 0 ? "kr-yeonjjok" : "kr-yeonchija" });
        if (letter === null) return put(value, x, box.y + 94 * zoom, fitted(value, (crowded ? 44 : 54) * zoom, box.width - 8));
        put(letter, x, box.y + 76 * zoom, fitted(letter, (crowded ? 46 : 58) * zoom, box.width - 8));
        return put(value, x, box.y + 122 * zoom, (crowded ? 30 : 34) * zoom, 500);
      }
      if (index < board.rows.length - 1) {
        cloths.push({ ...box, fill: "kr-saemosi" });
        const size = Math.min(46 * zoom, Math.round(box.height * 0.62));
        return put(value, x, box.y + box.height / 2 + size * 0.36, size);
      }
      cloths.push({ ...box, fill: "kr-chija" });
      const scale = box.width / 200;
      const base = box.y + box.height / 2 + 43 * scale;
      put(value, x, base, 120 * scale);
      if (spot === row.length - 1) put("%", x + 42 * scale, base, 40 * scale, 700, "start");
    });
  });

  ([left, right] as const).forEach((lines, side) => {
    const box = at(board.sides[side]!);
    lines.forEach((text, row) => put(text, box.x + box.width / 2, box.y + box.height / 2 + 12 + (row - (lines.length - 1) / 2) * 50, fitted(text, 36, box.width - 24)));
  });

  if (title !== null) put(title, middle, 160, fitted(title, [...title.replace(/\s/g, "")].length > LONG_TITLE ? 44 : 60, 960));
  const two = balanced(line, 960 / 38);
  two.forEach((text, row) => put(text, middle, 1085 + row * 52, 38));
  put(sum, middle, 1215, fitted(sum, 28, 960), 500);
  put(play, middle, 1258, 28, 500);
  put(address, middle, 1305, 28, 500);
  return { cloths, texts };
}

const fontOf = ({ size, weight }: PictureText, family: string) => `${weight} ${size}px ${family}`;

/** 브라우저에서만 쓴다. 글꼴을 받지 못하거나 캔버스가 막히면 null 이다. */
export async function drawNamePicture({ cloths, texts }: NamePicture, fontFamily: string): Promise<Blob | null> {
  try {
    await Promise.all(texts.map((item) => document.fonts.load(fontOf(item, fontFamily), item.text)));
    const canvas = document.createElement("canvas");
    canvas.width = PICTURE_WIDTH;
    canvas.height = PICTURE_HEIGHT;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    g.fillStyle = KR_COLORS["kr-saemosi"];
    g.fillRect(0, 0, PICTURE_WIDTH, PICTURE_HEIGHT);
    g.strokeStyle = KR_COLORS["kr-seam-day"];
    for (const { x, y, width, height, fill } of cloths) {
      g.fillStyle = KR_COLORS[fill];
      g.fillRect(x, y, width, height);
      g.lineWidth = SEAM;
      g.globalAlpha = 1;
      g.strokeRect(x, y, width, height);
      // 겹친 시접이 비치는 띠다.
      g.lineWidth = 7;
      g.globalAlpha = 0.24;
      g.strokeRect(x + 5.5, y + 5.5, width - 11, height - 11);
      g.globalAlpha = 1;
    }
    g.fillStyle = KR_COLORS["kr-ottchil"];
    for (const item of texts) {
      g.font = fontOf(item, fontFamily);
      g.textAlign = item.anchor === "middle" ? "center" : "left";
      g.fillText(item.text, item.x, item.y);
    }
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}
