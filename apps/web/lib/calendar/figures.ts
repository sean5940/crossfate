/** 달마다 하나씩 놓는 물건 그림이다. 화면과 인쇄본이 같은 모양을 읽고 색 이름만 저마다 풀어 쓴다. 칸은 48×48 이다. */
export type FigureTone = "red" | "blue" | "sky" | "gold" | "green" | "paper";

export interface FigureShape {
  d: string;
  /** 없으면 선만 긋는다. */
  fill?: FigureTone;
  /** 돌려 놓는 각도와 중심이다. */
  turn?: readonly [angle: number, x: number, y: number];
}

const round = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** 납작한 쪽이 아래로 놓인 반달 떡이다. */
const cake = (x: number, y: number): string => `M${x} ${y}c0-11 18-11 18 0c0 3-18 3-18 0z`;

const yut = (x: number, angle: number, marked: boolean): FigureShape[] => {
  const turn = [angle, x + 3.5, 24] as const;
  return [
    { d: `M${x} 10c0-4 7-4 7 0v28c0 4-7 4-7 0z`, fill: marked ? "gold" : "paper", turn },
    ...(marked ? [17, 24, 31].map((y): FigureShape => ({ d: `M${x + 1.8} ${y - 1.7}l3.4 3.4M${x + 5.2} ${y - 1.7}l-3.4 3.4`, turn })) : []),
  ];
};

const petals = (count: number, y: number, d: string, fill: FigureTone): FigureShape[] =>
  Array.from({ length: count }, (_, index) => ({ d, fill, turn: [(360 / count) * index, 24, y] as const }));

const BOWL = "M7 25h34c0 9-6 15-12 16v2h-10v-2c-6-1-12-7-12-16z";

/** 1월부터 12월까지다. 이름은 `copy/<언어>.json` 의 `customs` 차례와 같다. */
export const MONTH_FIGURES: readonly (readonly FigureShape[])[] = [
  // 얼음 뜨기
  [
    { d: "M7 19l17-8 17 8-17 8z", fill: "sky" },
    { d: "M7 19v14l17 8V27z", fill: "paper" },
    { d: "M41 19v14l-17 8V27z", fill: "sky" },
    { d: "M12 27v6M16 29v3M29 32l7-3.5" },
  ],
  // 윷
  [...yut(5, -8, true), ...yut(15.5, 5, false), ...yut(26, -4, true), ...yut(36, 9, true)],
  // 나이떡
  [
    { d: cake(15, 22), fill: "paper" },
    { d: cake(5, 33), fill: "green" },
    { d: cake(25, 33), fill: "paper" },
    { d: "M3 37h42l-4 5H7z", fill: "gold" },
  ],
  // 진달래 화전
  [
    { d: round(24, 24, 19), fill: "paper" },
    ...petals(5, 24, "M24 23c-7-4-5-13 0-13s7 9 0 13z", "red"),
    { d: round(24, 24, 2), fill: "gold" },
  ],
  // 연등
  [
    { d: "M24 3v7" },
    { d: "M18 10h12v3H18z", fill: "gold" },
    { d: "M18 13c-12 3-12 18 0 21h12c12-3 12-18 0-21z", fill: "red" },
    { d: "M20 13c-5 5-5 16 0 21M28 13c5 5 5 16 0 21" },
    { d: "M18 34h12v3H18z", fill: "gold" },
    { d: "M21 37v8M24 37v9M27 37v8" },
  ],
  // 그네
  [
    { d: "M5 6h38" },
    { d: "M9 6L5 44M39 6l4 38" },
    { d: "M19 6l-5 29M29 6l5 29" },
    { d: "M11 34h26v4H11z", fill: "gold" },
    { d: "M19 6c-6 3-6 8-3 11M29 6c6 3 6 8 3 11" },
  ],
  // 국수
  [
    { d: "M9 25c0-9 7-12 15-12s15 3 15 12z", fill: "paper" },
    { d: "M13 24c1-7 7-5 7 0M19 24c0-9 9-9 9 0M27 24c1-6 7-6 8 0" },
    { d: BOWL, fill: "blue" },
    { d: "M33 15L44 4M29 14L39 3" },
  ],
  // 까치 다리와 두 별
  [
    { d: "M10 7l2 5 5 .5-4 3.5 1.3 5-4.3-2.8L5.7 21 7 16 3 12.5l5-.5z", fill: "gold" },
    { d: "M38 7l2 5 5 .5-4 3.5 1.3 5-4.3-2.8-4.3 2.8L35 16l-4-3.5 5-.5z", fill: "gold" },
    { d: "M4 40c8-14 32-14 40 0h-7c-6-7-20-7-26 0z", fill: "blue" },
    { d: "M13 33l3 3M20 30l1.5 3.5M28 30l-1.5 3.5M35 33l-3 3" },
  ],
  // 송편과 보름달
  [
    { d: round(24, 18, 14), fill: "gold" },
    { d: cake(5, 36), fill: "paper" },
    { d: cake(25, 36), fill: "green" },
    { d: "M4 42h40M8 45l4-3M18 45l4-3M28 45l4-3M38 45l4-3" },
  ],
  // 국화
  [
    { d: "M24 28v17M24 40c5-6 10-6 14-4-3 5-9 7-14 4z", fill: "green" },
    ...petals(12, 19, "M24 18c-3.5-3-3-14 0-14s3.5 11 0 14z", "gold"),
    { d: round(24, 19, 3.5), fill: "red" },
  ],
  // 김장독
  [
    { d: "M19 5h10v4H19z", fill: "paper" },
    { d: "M12 9h24l2 5H10z", fill: "green" },
    { d: "M13 14h22c9 8 8 20-1 30H14C5 34 4 22 13 14z", fill: "paper" },
    { d: "M9 22c8 3 22 3 30 0M8 27c8 3 24 3 32 0" },
  ],
  // 동지 팥죽
  [
    { d: "M7 25c0-7 34-7 34 0z", fill: "red" },
    { d: round(17, 22.5, 2.6), fill: "paper" },
    { d: round(25, 21.5, 2.6), fill: "paper" },
    { d: round(32, 23, 2.4), fill: "paper" },
    { d: BOWL, fill: "paper" },
    { d: "M18 14c-3-3 3-4 0-8M26 13c-3-3 3-4 0-8" },
  ],
];
