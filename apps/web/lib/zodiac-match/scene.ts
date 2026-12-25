/**
 * 두 띠 사이의 실을 어디에 어떻게 긋는지 정한다. 화면의 SVG 와 저장하는 그림과 미리보기 그림이 이 목록 하나를 함께 읽는다.
 * 왼쪽 띠의 실은 청실, 오른쪽 띠의 실은 홍실이다. 끊어진 실은 이별로, 귀가 없는 매듭은 장례 매듭으로 읽혀 그리지 않는다.
 */
import { thirdOf, threadOf, type ThreadBase, type ThreadMark } from "@crossfate/engines/zodiac-match";

import type { KrColorToken } from "@/lib/design/kr-tokens";

export const SCENE_WIDTH = 358;
export const SCENE_HEIGHT = 184;
/** 벽과 바닥이 만나는 높이다. */
export const SCENE_FLOOR = 132;

export interface ScenePath {
  d: string;
  stroke?: KrColorToken;
  fill?: KrColorToken;
  width?: number;
  dash?: readonly number[];
}

/** 인형 하나의 자리다. 정사각 그림의 왼쪽 위와 한 변이고 `turn` 이면 오른쪽을 보게 뒤집는다. */
export interface SceneFigure {
  branch: number;
  x: number;
  y: number;
  size: number;
  turn: boolean;
}

const INK = "kr-ottchil";
const BLUE = "kr-jjok";
const RED = "kr-somok";

/** 실 한 가닥은 두 번 긋는다. 옻칠 선이 2px 더 굵게 밑에 깔려 바탕색이 무엇이든 실이 또렷하다. */
const cord = (d: string, stroke: KrColorToken, width = 4.5): ScenePath[] => [
  { d, stroke: INK, width: width + 2 },
  { d, stroke, width },
];
const line = (d: string, width: number, stroke: KrColorToken = INK): ScenePath => ({ d, stroke, width });

/** 매듭 한가운데의 바둑판이다. 45도 돌린 네모 아홉을 청홍으로 번갈아 놓는다. */
function knotHeart(): ScenePath[] {
  const [cx, cy] = [179, 97];
  const turned = (u: number, v: number) => `${(cx + (u - v) * Math.SQRT1_2).toFixed(2)} ${(cy + (u + v) * Math.SQRT1_2).toFixed(2)}`;
  const tile = (u: number, v: number, half: number) => `M${turned(u - half, v - half)}L${turned(u + half, v - half)}L${turned(u + half, v + half)}L${turned(u - half, v + half)}Z`;
  const steps = [-8.5, 0, 8.5];
  const tiles = (odd: number) => steps.flatMap((u, i) => steps.flatMap((v, j) => ((i + j) % 2 === odd ? [tile(u, v, 3.6)] : []))).join("");
  return [
    { d: tile(0, 0, 13), fill: INK },
    { d: tiles(0), fill: BLUE },
    { d: tiles(1), fill: RED },
  ];
}

const BASES: Readonly<Record<ThreadBase, readonly ScenePath[]>> = {
  knot: [
    ...cord("M113 146C130 146 134 118 160 110", BLUE),
    ...cord("M245 146C228 146 224 118 198 110", RED),
    ...cord("M168 96C140 70 120 84 124 98S146 118 168 100", BLUE),
    ...cord("M190 96C218 70 238 84 234 98S212 118 190 100", RED),
    ...cord("M172 86C158 78 156 62 165 60S180 72 176 86", BLUE, 3.5),
    ...cord("M186 86C200 78 202 62 193 60S178 72 182 86", RED, 3.5),
    ...cord("M172 108C158 116 156 132 165 134S180 122 176 108", RED, 3.5),
    ...cord("M186 108C200 116 202 132 193 134S178 122 182 108", BLUE, 3.5),
    ...knotHeart(),
  ],
  braid: [
    ...cord("M113 146C126 146 130 128 142 122", BLUE),
    ...cord("M245 146C232 146 228 128 216 122", RED),
    ...cord("M142 122C152 112 158 112 167 122S182 132 191 122S206 112 216 122", BLUE),
    ...cord("M142 122C152 132 158 132 167 122S182 112 191 122S206 132 216 122", RED),
    // 청실이 위로 가는 두 마디를 한 번 더 덮어 꼬임을 낸다.
    ...cord("M142 122C152 112 158 112 167 122", BLUE),
    ...cord("M191 122C200 132 206 132 216 122", RED),
    // 셋째 띠의 실은 아직 닿지 않았다.
    ...cord("M179 64C179 78 170 84 176 96", "kr-chija", 4),
    { d: "M172 101a5 5 0 1 0 10 0a5 5 0 1 0 -10 0", stroke: INK, width: 1.5, dash: [2, 3] },
  ],
  parallel: [
    ...cord("M113 140C140 118 160 118 179 130S224 146 245 134", BLUE),
    ...cord("M113 152C140 130 160 130 179 142S224 158 245 146", RED),
  ],
  taut: [
    ...cord("M113 128H179", BLUE, 4),
    ...cord("M179 128H245", RED, 4),
    line("M179 120V136", 3),
    line("M150 116V110M208 116V110M150 140V146M208 140V146", 2, "kr-ink-muted"),
  ],
  tangle: [
    ...cord("M113 146C140 146 150 84 178 84S206 118 180 122S150 96 172 92S214 100 196 126S150 128 160 104", BLUE, 3.5),
    ...cord("M245 146C218 146 214 78 184 78S146 104 166 122S208 122 206 100S170 74 162 96S186 134 200 112", RED, 3.5),
  ],
  meet: [
    ...cord("M113 140C138 140 150 104 179 116S224 158 245 152", BLUE),
    ...cord("M245 140C220 140 208 104 179 116S134 158 113 152", RED),
  ],
  slack: [
    ...cord("M113 146C128 172 158 170 176 158S196 150 204 160", BLUE),
    ...cord("M245 146C230 176 206 174 186 164S164 146 152 156", RED),
  ],
  spool: [
    ...cord("M113 146C130 146 140 120 164 116", BLUE),
    ...cord("M245 146C228 146 218 120 194 116", BLUE),
    { d: "M158 84H200V92H158ZM158 128H200V136H158Z", fill: "kr-chija-mid", stroke: INK, width: 2 },
    { d: "M164 92H194V128H164Z", fill: BLUE, stroke: INK, width: 2 },
    line("M164 100L194 96M164 109L194 105M164 118L194 114M164 127L194 123", 1.5),
  ],
};

const MARKS: Readonly<Record<ThreadMark, readonly ScenePath[]>> = {
  fuzz: [line("M134 128L128 120M140 122L136 113M147 116L145 107M211 116L213 107M218 122L222 113M224 128L230 120", 2)],
  loose: [...cord("M214 122C220 108 232 110 230 122S216 132 222 140", RED, 2.5), ...cord("M216 124C226 118 238 122 234 132", RED, 2.5)],
  // 곧은 사선은 금지 표시로 읽혀 굽은 실로 둔다.
  cross: cord("M204 0C206 34 164 58 186 92S196 142 160 184", "kr-chija-mid", 4),
  curl: [...cord("M128 142C120 124 138 116 142 128S132 144 124 134", BLUE, 3.5), ...cord("M230 142C238 124 220 116 216 128S226 144 234 134", BLUE, 3.5)],
};

/** 곧은 실에서는 굽은 실의 보풀이 공중에 뜬다. 실에 붙여 다시 놓는다. */
const TAUT_FUZZ: readonly ScenePath[] = [line("M126 125L120 117M134 125L130 116M142 125L140 115M216 125L218 115M224 125L228 116M232 125L238 117", 2)];

/** 그림 한 장의 실이다. 뒤의 것이 앞에 놓인다. */
export function threadPaths(a: number, b: number): readonly ScenePath[] {
  const { base, marks } = threadOf(a, b);
  return [...BASES[base], ...marks.flatMap((mark) => (base === "taut" && mark === "fuzz" ? TAUT_FUZZ : MARKS[mark]))];
}

const FIGURE = 116;
const THIRD = 52;
const seat = (branch: number, center: number, size: number, bottom: number, turn: boolean): SceneFigure => ({ branch, x: center - size / 2, y: SCENE_HEIGHT - bottom - size, size, turn });

/** 앉는 인형들이다. 그림은 모두 왼쪽을 봐서 왼쪽 인형만 뒤집는다. 삼합은 셋째 띠가 위에 앉는다. */
export function sceneFigures(a: number, b: number): readonly SceneFigure[] {
  const third = thirdOf(a, b);
  return [
    seat(a, 64, FIGURE, 14, true),
    seat(b, 294, FIGURE, 14, false),
    ...(third === null ? [] : [seat(third, SCENE_WIDTH / 2, THIRD, 120, false)]),
  ];
}
