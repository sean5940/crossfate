/** 윷판 스물아홉 밭의 이름과 자리, 길 넷이다. 이름은 한국민속대백과사전 「윷판」 을 따른다. 자리는 0~30 의 칸 좌표다. */
export interface Field {
  name: string;
  x: number;
  y: number;
}

const SIDE = 30;
const OUTER = [
  ["도", "개", "걸", "윷", "모"],
  ["뒷도", "뒷개", "뒷걸", "뒷윷", "뒷모"],
  ["찌도", "찌개", "찌걸", "찌윷", "찌모"],
  ["날도", "날개", "날걸", "날윷", "참먹이"],
] as const;

/** 오른쪽 아래 참먹이에서 떠나 시계 반대 방향으로 돈다. */
function outerAt(side: number, step: number): { x: number; y: number } {
  const along = (step * SIDE) / 5;
  if (side === 0) return { x: SIDE, y: SIDE - along };
  if (side === 1) return { x: SIDE - along, y: 0 };
  if (side === 2) return { x: 0, y: along };
  return { x: along, y: SIDE };
}

export const FIELDS: readonly Field[] = [
  ...OUTER.flatMap((names, side) => names.map((name, index) => ({ name, ...outerAt(side, index + 1) }))),
  { name: "앞모도", x: 25, y: 5 },
  { name: "앞모개", x: 20, y: 10 },
  { name: "방", x: 15, y: 15 },
  { name: "속윷", x: 10, y: 20 },
  { name: "속모", x: 5, y: 25 },
  { name: "뒷모도", x: 5, y: 5 },
  { name: "뒷모개", x: 10, y: 10 },
  { name: "사려", x: 20, y: 20 },
  { name: "안찌", x: 25, y: 25 },
];

/** 모서리 넷과 방이다. 겹동그라미로 그린다. */
export const TURNING: ReadonlySet<string> = new Set(["모", "뒷모", "찌모", "참먹이", "방"]);

const [FRONT, BACK, LEFT, HOME] = OUTER;

/** 참먹이를 떠나 참먹이에 닿을 때까지 밟는 밭이다. */
export const ROUTES: readonly { id: string; fields: readonly string[] }[] = [
  { id: "both", fields: [...FRONT, "앞모도", "앞모개", "방", "사려", "안찌", "참먹이"] },
  { id: "front", fields: [...FRONT, "앞모도", "앞모개", "방", "속윷", "속모", "찌모", ...HOME] },
  { id: "back", fields: [...FRONT, ...BACK, "뒷모도", "뒷모개", "방", "사려", "안찌", "참먹이"] },
  { id: "around", fields: [...FRONT, ...BACK, ...LEFT, ...HOME] },
];

export function fieldOf(name: string): Field {
  const found = FIELDS.find((field) => field.name === name);
  if (found === undefined) throw new Error(`윷판에 ${name} 밭이 없습니다`);
  return found;
}
