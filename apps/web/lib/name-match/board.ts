/**
 * 획수 판의 칸이 어디에 놓이는지 정한다. 화면의 SVG 와 저장하는 그림이 같은 목록을 읽어 둘이 어긋나지 않는다.
 * 첫 줄은 획수가 많은 글자가 넓고, 아랫줄 칸은 위 칸의 한가운데에서 다음 칸의 한가운데까지라 어느 두 수를 더했는지 보인다.
 * 순수 모듈이다. 서버와 브라우저가 같은 글자를 내도록 좌표를 소수 첫째 자리로 고정한다.
 */
import type { Side } from "@crossfate/engines/name-match";

export interface BoardCell {
  side: Side;
  /** 아직 비어 있는 칸이면 null 이다. */
  strokes: number | null;
  /** 이름을 모르는 칸(받은 획수)이나 가린 칸이면 null 이다. */
  letter: string | null;
}

export interface BoardSize {
  width: number;
  /** 바깥 솔기다. */
  seam: number;
  head: number;
  last: number;
  /** 가운데 줄 하나의 높이다. `count` 는 첫 줄의 칸 수다. */
  middle: (count: number) => number;
  /** 마지막 줄의 한 칸이 가지는 폭이다. */
  hero: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BoardPiece extends Box {
  /** 숫자를 모르면 null 이다. */
  value: number | null;
}

export interface BoardPatch extends Box {
  tone: "ssuk" | "changho";
}

export interface Board {
  width: number;
  height: number;
  /** 첫 줄부터 마지막 줄까지다. */
  rows: readonly (readonly BoardPiece[])[];
  /** 역삼각형 뒤에 까는 큰 조각이다. */
  patches: readonly BoardPatch[];
  /** 마지막 줄 양옆의 빈 자리다. 왼쪽에 앞 이름, 오른쪽에 차례를 바꾼 점수를 적는다. */
  sides: readonly [Box, Box];
}

/** 이 칸 수부터 글자와 마지막 줄을 줄인다. */
export const CROWDED = 9;

/** 빈 칸은 이 획수로 보고 폭만 잡는다. */
const BLANK_STROKES = 6;
const PADDING_STROKES = 6;

export const screenBoardSize = (count: number): BoardSize => ({
  width: 358,
  seam: 2,
  head: 56,
  last: count >= CROWDED ? 64 : 80,
  middle: (cells) => Math.min(36, Math.max(24, Math.floor(108 / (cells - 3)))),
  hero: 72,
});

const fixed = (value: number) => Math.round(value * 10) / 10;

/** 위 줄 칸들의 한가운데를 잇는 경계다. */
const middles = (edges: readonly number[]) => edges.slice(1).map((edge, at) => (edges[at]! + edge) / 2);

function pieces(edges: readonly number[], y: number, height: number, values: readonly (number | null)[]): BoardPiece[] {
  return values.map((value, at) => {
    const x = fixed(edges[at]!);
    return { x, y, width: fixed(fixed(edges[at + 1]!) - x), height, value };
  });
}

/**
 * `below` 는 둘째 줄부터의 숫자다. 아직 셀 수 없으면 null 이고 두 칸이 남을 때까지 빈 줄을 놓는다.
 */
export function layBoard(cells: readonly BoardCell[], below: readonly (readonly number[])[] | null, size: BoardSize): Board {
  const { width, seam, head, last, hero } = size;
  const count = cells.length;
  const values: readonly (readonly (number | null)[])[] =
    below ?? Array.from({ length: Math.max(0, count - 2) }, (_, at) => Array.from({ length: count - 1 - at }, () => null));

  const inner = width - seam * 2;
  const weights = cells.map(({ strokes }) => (strokes ?? BLANK_STROKES) + PADDING_STROKES);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let edges = [seam];
  let used = 0;
  for (const weight of weights) {
    used += weight;
    edges.push(seam + (inner * used) / total);
  }

  const rows = [pieces(edges, seam, head, cells.map(({ strokes }) => strokes))];
  let y = seam + head;
  const middle = count > 3 ? size.middle(count) : 0;
  for (const row of values.slice(0, -1)) {
    edges = middles(edges);
    rows.push(pieces(edges, y, middle, row));
    y += middle;
  }

  const final = values.at(-1) ?? [];
  edges = middles(edges);
  const heroWidth = hero * final.length;
  // 한쪽 이름에만 획이 몰려도 양옆의 글이 들어갈 자리를 남긴다.
  const least = Math.min((inner - heroWidth) / 2, inner * 0.24);
  const center = ((edges[0] ?? seam) + (edges.at(-1) ?? width - seam)) / 2;
  const left = fixed(Math.min(Math.max(center - heroWidth / 2, seam + least), width - seam - least - heroWidth));
  rows.push(pieces(final.map((_, at) => left + hero * at).concat(left + heroWidth), y, last, final));
  const right = fixed(left + heroWidth);
  const end = width - seam;
  const height = y + last + seam;

  const top = seam + head;
  const fall = y - top;
  // 왼쪽과 오른쪽의 솔기 높이를 엇갈리게 둔다. 줄이 적으면 한 장으로 잇는다.
  const [leftCut, rightCut] = fall < 60 ? [0, 0] : [Math.round(fall * 0.68), Math.round(fall * 0.4)];
  const box = (x: number, from: number, to: number, w: number): Box => ({ x, y: from, width: fixed(w), height: to - from });
  const half = fixed(width / 2);
  const patches: BoardPatch[] = [
    ...(leftCut > 0 ? [{ ...box(seam, top, top + leftCut, half - seam), tone: "changho" } as const] : []),
    { ...box(seam, top + leftCut, height - seam, half - seam), tone: "ssuk" },
    ...(rightCut > 0 ? [{ ...box(half, top, top + rightCut, end - half), tone: "ssuk" } as const] : []),
    { ...box(half, top + rightCut, height - seam, end - half), tone: "changho" },
  ];
  return { width, height, rows, patches, sides: [box(seam, y, y + last, left - seam), box(right, y, y + last, end - right)] };
}
