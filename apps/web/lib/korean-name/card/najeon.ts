/** 검은 옻칠 위에 자개를 박은 카드다. 글자는 얇은 자개를 두드려 금을 내 붙이는 타찰 기법에서 가져왔다. */
import type { KrColorToken } from "@/lib/design/kr-tokens";

import { CARD, dice, fill, glyphAt, group, INK, loop, stroke, type Point } from "./paint";
import { seal } from "./seal";

const SHELL: readonly KrColorToken[] = ["kr-jagae", "kr-jagae-deep", "kr-jagae-teal", "kr-jagae-pink", "kr-jagae-violet"];
/** 조각마다 빛을 달리 받는다. 옅은 단은 옻칠이 비쳐 깊은 청록과 자줏빛이 된다. 글자는 무늬보다 밝게 둔다. */
const SHINE = [1, 0.82, 0.58] as const;
const LETTER_SHINE = [1, 0.94, 0.78] as const;

type Roll = ReturnType<typeof dice>;

/** 같은 빛의 조각을 한 글로 모은다. */
class Shells {
  private readonly parts: readonly { color: KrColorToken; shine: number; d: string[] }[];
  private readonly roll: Roll;

  constructor(roll: Roll, shines: readonly number[] = SHINE) {
    this.parts = SHELL.flatMap((color) => shines.map((shine) => ({ color, shine, d: [] })));
    this.roll = roll;
  }

  /** `tone` 을 주면 그 빛 둘레에서만 고른다. 꽃 한 송이가 한 빛으로 모인다. */
  add(d: string, tone?: number): void {
    const color = tone === undefined || this.roll(0, 1) < 0.22 ? Math.floor(this.roll(0, SHELL.length)) : tone;
    this.parts[color * SHINE.length + Math.floor(this.roll(0, SHINE.length))]?.d.push(d);
  }

  draw(more = ""): string {
    return this.parts
      .filter(({ d }) => d.length > 0)
      .map(({ color, shine, d }) => fill(d.join(""), color, `${shine === 1 ? "" : `fill-opacity="${shine}" `}${more}`.trim()))
      .join("");
  }
}

/** 두드려 금이 간 자개 한 판이다. 비뚤어진 칸을 세모로 나눈다. */
function crackle(size: number, cell: number, roll: Roll): string {
  const count = Math.ceil(size / cell);
  const nodes = Array.from({ length: count + 1 }, (_, r) =>
    Array.from({ length: count + 1 }, (_, c): Point => [(c + roll(-0.36, 0.36)) * cell, (r + roll(-0.36, 0.36)) * cell]),
  );
  const shells = new Shells(roll, LETTER_SHINE);
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      const [a, b, d, e] = [nodes[r]?.[c], nodes[r]?.[c + 1], nodes[r + 1]?.[c + 1], nodes[r + 1]?.[c]];
      if (!a || !b || !d || !e) continue;
      for (const triangle of roll(0, 1) < 0.5 ? [[a, b, d], [a, d, e]] : [[a, b, e], [b, d, e]]) shells.add(loop(triangle));
    }
  }
  return shells.draw(`stroke="${INK["kr-ottchil"]}" stroke-width="2.6" stroke-linejoin="round"`);
}

const FRAME = 56;

/** 거북 등 무늬(귀갑)다. 육각 조각을 맞물려 띠를 짓고 조각 사이로 옻칠이 드러난다. */
function hexBorder(roll: Roll): string {
  const shells = new Shells(roll);
  const [across, down] = [30, 38];
  const [dx, dy] = [(CARD.width - FRAME * 2) / across, (CARD.height - FRAME * 2) / down];
  const hex = (cx: number, cy: number, flat: boolean): void => {
    const turn = flat ? 0 : Math.PI / 6;
    shells.add(loop(Array.from({ length: 6 }, (_, k): Point => [cx + 17.4 * Math.cos(turn + (k * Math.PI) / 3), cy + 17.4 * Math.sin(turn + (k * Math.PI) / 3)])));
  };
  for (let i = 0; i <= across; i += 1) for (const edge of [FRAME, CARD.height - FRAME]) for (const row of i % 2 === 0 ? [-17, 17] : [0]) hex(FRAME + i * dx, edge + row, true);
  for (let i = 2; i <= down - 2; i += 1) for (const edge of [FRAME, CARD.width - FRAME]) for (const row of i % 2 === 0 ? [-17, 17] : [0]) hex(edge + row, FRAME + i * dy, false);
  return shells.draw();
}

function box(inset: number): string {
  return loop([[inset, inset], [CARD.width - inset, inset], [CARD.width - inset, CARD.height - inset], [inset, CARD.height - inset]]);
}

type Place = (u: number, v: number) => string;

function placeAt(x: number, y: number, angle: number): Place {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return (u, v) => `${Math.round(x + u * c - v * s)} ${Math.round(y + u * s + v * c)}`;
}

/** 잎은 가운데 잎맥에서 둘로 나눠 붙인다. */
function leafHalves(x: number, y: number, length: number, angle: number, plump: number): string[] {
  const at = placeAt(x, y, angle);
  return [-1, 1].map((half) => `M${at(0, half * 1.4)}Q${at(length * 0.4, half * length * plump * 2)} ${at(length, half)}Z`);
}

/** 끝이 살짝 파인 넓은 꽃잎이다. */
function petal(x: number, y: number, radius: number, from: number, angle: number, half: number): string {
  const at = placeAt(x, y, angle);
  const [near, far] = [radius * from, radius];
  const wide = Math.tan(half) * radius * 0.92;
  return `M${at(near, -wide * 0.3)}Q${at(far * 0.72, -wide * 1.25)} ${at(far * 0.97, -wide * 0.62)}Q${at(far * 1.06, -wide * 0.2)} ${at(far * 0.93, 0)}Q${at(far * 1.06, wide * 0.2)} ${at(far * 0.97, wide * 0.62)}Q${at(far * 0.72, wide * 1.25)} ${at(near, wide * 0.3)}Z`;
}

/** 겹꽃 한 송이다. 바깥 여섯, 안쪽 다섯, 꽃술 하나로 오려 붙인다. */
function flower(shells: Shells, cx: number, cy: number, radius: number, turn: number, tone: number): void {
  const ring = (count: number, size: number, from: number, shift: number, color: number): void => {
    for (let i = 0; i < count; i += 1) shells.add(petal(cx, cy, size, from, turn + shift + (i / count) * Math.PI * 2, (Math.PI / count) * 0.84), color);
  };
  ring(6, radius, 0.6, 0, tone);
  ring(5, radius * 0.56, 0.42, 0.4, (tone + 2) % SHELL.length);
  shells.add(loop(Array.from({ length: 6 }, (_, k): Point => [cx + radius * 0.18 * Math.cos((k * Math.PI) / 3), cy + radius * 0.18 * Math.sin((k * Math.PI) / 3)])), 0);
}

/** 두 옆을 타고 오르는 모란 넝쿨이다. 줄기는 자개 실을 끊어 잇는 끊음질이다. 오른쪽은 왼쪽을 뒤집은 자리에 빛만 다르다. */
function vine(side: 1 | -1, roll: Roll): string {
  const middle = side === 1 ? 190 : CARD.width - 190;
  const [bottom, top, turns] = [1196, 150, 4];
  const at = (t: number): Point => [middle + side * Math.sin(t * turns * Math.PI) * 52, bottom + (top - bottom) * t];
  const shells = new Shells(roll);
  const twigs: string[] = [];
  for (let k = 0; k < turns; k += 1) {
    const out = k % 2 === 0 ? 1 : -1;
    const [x, y] = at((k + 0.5) / turns);
    const [cx, cy] = [x - side * out * 66, y - 6];
    const [fx, fy] = at((k + 0.14) / turns);
    twigs.push(`M${Math.round(fx)} ${Math.round(fy)}Q${Math.round(cx)} ${Math.round(fy - 20)} ${Math.round(cx)} ${Math.round(cy + 40)}`);
    flower(shells, cx, cy, k % 2 === 0 ? 66 : 54, 0.3 * k * side, [3, 4, 2, 3][k] ?? 3);
    for (const [step, outward, length] of [[0.06, 1, 52], [0.22, -1, 46], [0.44, 1, 60], [0.62, 1, 46], [0.84, -1, 54]] as const) {
      const [lx, ly] = at((k + step) / turns);
      const [px, py] = at((k + step) / turns + 0.01);
      for (const half of leafHalves(lx, ly, length, Math.atan2(py - ly, px - lx) + side * out * outward * 0.85, 0.24)) shells.add(half, outward === 1 ? 1 : 2);
    }
  }
  const [tipX, tipY] = at(1);
  for (const lean of [-0.6, 0, 0.6]) for (const half of leafHalves(tipX, tipY, lean === 0 ? 52 : 42, -Math.PI / 2 + lean, 0.24)) shells.add(half, 2);
  const stem = `M${Array.from({ length: 57 }, (_, i) => at(i / 56).map(Math.round).join(" ")).join("L")}`;
  return stroke(stem + twigs.join(""), "kr-jagae-deep", 5, 'stroke-dasharray="17 3.4"') + shells.draw();
}

const HANGUL_SIZE = 356;

export function najeon({ id, hangul, hanja, seed }: { id: string; hangul: readonly string[]; hanja: readonly string[]; seed: number }): string {
  const roll = dice(seed + 101);
  return (
    fill(box(0), "kr-ottchil") +
    hexBorder(roll) +
    stroke(box(104), "kr-jagae-deep", 3, 'stroke-dasharray="26 4" opacity="0.8"') +
    vine(1, roll) +
    vine(-1, roll) +
    hangul
      .map((d, i) => {
        const clip = `${id}-letter-${i}`;
        return (
          `<clipPath id="${clip}"><path d="${d}"/></clipPath>` +
          group(glyphAt((CARD.width - HANGUL_SIZE) / 2, 118 + i * 342, HANGUL_SIZE), `<g clip-path="url(#${clip})">${group("translate(-60 -60) scale(2)", crackle(560, 48, roll))}</g>`)
        );
      })
      .join("") +
    seal({ x: 690, y: 704, width: 54, strokes: hanja, seed, color: "kr-hongwha", ground: "kr-saemosi" })
  );
}
