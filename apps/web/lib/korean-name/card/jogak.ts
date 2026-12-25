/** 밝은 카드의 바탕인 모시 조각보다. 짙은 조각 하나가 이 이름이 채워 주는 오행이다. */
import type { Element } from "@crossfate/engines/korean-name";

import type { KrColorToken } from "@/lib/design/kr-tokens";

import { ELEMENT_PAINT, motif } from "./motif";
import { CARD, fill, glyphAt, group, line, loop, stroke, weave, type Point } from "./paint";
import { seal } from "./seal";

type Piece = readonly [KrColorToken, readonly Point[]];

/** 손으로 마른 조각이라 솔기가 조금씩 기운다. 이웃은 같은 점을 나눠 쓴다. */
const PIECES: readonly Piece[] = [
  ["kr-yeonssuk", [[0, 0], [212, 0], [204, 206], [0, 198]]],
  ["kr-yeonchija", [[212, 0], [470, 0], [474, 96], [208, 90]]],
  ["kr-changho", [[208, 90], [474, 96], [478, 214], [204, 206]]],
  ["kr-yeonjjok", [[470, 0], [742, 0], [736, 220], [478, 214]]],
  ["kr-chija-mid", [[742, 0], [1080, 0], [739, 122]]],
  ["kr-yeonchija", [[1080, 0], [1080, 130], [739, 122]]],
  ["kr-changho", [[739, 122], [1080, 130], [1080, 230], [736, 220]]],
  ["kr-chija-mid", [[0, 198], [92, 202], [88, 402], [0, 396]]],
  ["kr-yeonjjok", [[0, 396], [88, 402], [0, 676]]],
  ["kr-saemosi", [[88, 402], [85, 670], [0, 676]]],
  ["kr-yeonssuk", [[0, 676], [85, 670], [82, 818], [0, 816]]],
  ["kr-saemosi", [[92, 202], [204, 206], [478, 214], [736, 220], [1080, 230], [1080, 826], [716, 823], [82, 818], [85, 670], [88, 402]]],
  ["kr-saemosi", [[0, 816], [82, 818], [716, 823], [709, 1226], [0, 1218]]],
  ["kr-yeonchija", [[712, 1096], [896, 1100], [892, 1229], [709, 1226]]],
  ["kr-yeonjjok", [[896, 1100], [1080, 1104], [1080, 1232], [892, 1229]]],
  ["kr-changho", [[0, 1218], [709, 1226], [892, 1229], [888, 1350], [0, 1350]]],
  ["kr-yeonssuk", [[892, 1229], [1080, 1232], [1080, 1350], [888, 1350]]],
];

const BOLD: readonly Point[] = [[716, 823], [1080, 826], [1080, 1104], [712, 1096]];

/** 색이 빠진 자투리 자리다. 카드 바깥으로 이어지는 모서리에는 솔기를 두지 않는다. */
function seams(): string {
  const { width, height } = CARD;
  const outside = ([ax, ay]: Point, [bx, by]: Point): boolean =>
    (ax === bx && (ax === 0 || ax === width)) || (ay === by && (ay === 0 || ay === height));
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const points of [...PIECES.map(([, points]) => points), BOLD]) {
    points.forEach((from, i) => {
      const to = points[(i + 1) % points.length] ?? from;
      if (outside(from, to)) return;
      const key = [from, to].map((point) => point.join()).sort().join();
      if (seen.has(key)) return;
      seen.add(key);
      parts.push(line([from, to]));
    });
  }
  return parts.join("");
}

const HANGUL_SIZE = 428;

export function jogak({ id, element, hangul, hanja, seed }: { id: string; element: Element; hangul: readonly string[]; hanja: readonly string[]; seed: number }): string {
  const paint = ELEMENT_PAINT[element];
  const joined = seams();
  const all = loop([[0, 0], [CARD.width, 0], [CARD.width, CARD.height], [0, CARD.height]]);
  return (
    PIECES.map(([color, points]) => fill(loop(points), color)).join("") +
    fill(loop(BOLD), paint.patch) +
    group("translate(800 868) scale(1.02)", motif(element)) +
    weave(`${id}-weave`, "kr-seam-day", 0.2, all) +
    // 홑겹 모시를 볕에 비추면 겹친 시접만 짙다. 솔기 양쪽 띠, 박은 줄, 감친 땀 차례다.
    stroke(joined, "kr-seam-day", 26, 'opacity="0.2"') +
    stroke(joined, "kr-seam-day", 4) +
    stroke(joined, "kr-saemosi", 13, 'stroke-dasharray="2.6 13"') +
    hangul.map((d, i) => group(glyphAt(86 + i * 412, 304, HANGUL_SIZE), fill(d, "kr-ottchil"))).join("") +
    seal({ x: 932, y: 556, width: 104, strokes: hanja, seed, ground: "kr-saemosi" })
  );
}
