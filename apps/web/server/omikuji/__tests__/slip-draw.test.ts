// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_GRADE_WEIGHTS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiSlipPool,
  validateOmikujiSlips,
} from "@/content/omikuji/slips.ko";

import { drawSlipOutcome, OMIKUJI_SLIP_WEIGHT_TOTAL, slipGradeForRoll, STICK_NO_MAX } from "../draw";
import type { RandomSource } from "../random";
import { slipContent } from "../result-view";

/** Web Crypto 로 32비트 정수를 내는 난수다. 운영 소스에 시드 난수 이름을 두지 않으려고 이 파일에서 만든다. */
const cryptoRandom: RandomSource = () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;

/** 풀을 깊게 복사해 한 곳만 고친 판을 만든다. */
const clonePool = (): OmikujiSlipPool => structuredClone(OMIKUJI_SLIP_POOL_KO) as OmikujiSlipPool;

describe("쪽지 문구 풀 검사", () => {
  it("한국어 풀에는 위반이 없다", () => {
    expect(validateOmikujiSlips(OMIKUJI_SLIP_POOL_KO)).toEqual([]);
  });

  it("흉 시조에 겁주는 말을 넣고 건강 문구에 처방을 넣고 길 문구를 두 줄로 줄이면 셋 다 잡는다", () => {
    const pool = clonePool();
    const kyoPoem = pool.poems.kyo[0];
    if (kyoPoem === undefined) throw new Error("흉 시조가 없다");
    (kyoPoem as { chojang: string }).chojang = "불길한 바람이 분다";
    (pool.lines.kichi.health as string[])[0] = "약을 드시고 처방대로 쉬어요";
    (pool.lines.daikichi as unknown as Record<string, string[]>).wish = ["하나", "둘"];

    const problems = validateOmikujiSlips(pool);

    expect([
      problems.some((p) => p.startsWith("kyo#1") && p.includes("불길")),
      problems.some((p) => p.startsWith("kichi.health[0]") && p.includes("처방")),
      problems.some((p) => p.startsWith("daikichi.wish") && p.includes("2줄")),
    ]).toEqual([true, true, true]);
  });
});

describe("쪽지 확률표와 뽑기", () => {
  it("확률표 합은 10000 이고 등급마다 구간 끝이 맞다", () => {
    const sum = OMIKUJI_SLIP_GRADES.reduce((total, grade) => total + OMIKUJI_SLIP_GRADE_WEIGHTS[grade], 0);
    const first = OMIKUJI_SLIP_GRADES[0];
    const last = OMIKUJI_SLIP_GRADES[OMIKUJI_SLIP_GRADES.length - 1];

    expect(sum).toBe(OMIKUJI_SLIP_WEIGHT_TOTAL);
    expect([slipGradeForRoll(0), slipGradeForRoll(OMIKUJI_SLIP_WEIGHT_TOTAL - 1)]).toEqual([first, last]);
    expect(() => slipGradeForRoll(OMIKUJI_SLIP_WEIGHT_TOTAL)).toThrow(RangeError);
  });

  it("1만 번 뽑으면 등급 분포가 확률표에서 카이제곱 기준 안이고 막대 번호는 1~100 이다", () => {
    const runs = 10_000;
    const counts = new Map<string, number>();
    let stickMin = Infinity;
    let stickMax = -Infinity;
    for (let i = 0; i < runs; i++) {
      const outcome = drawSlipOutcome(cryptoRandom);
      counts.set(outcome.grade, (counts.get(outcome.grade) ?? 0) + 1);
      stickMin = Math.min(stickMin, outcome.stickNo);
      stickMax = Math.max(stickMax, outcome.stickNo);
    }
    const chi = OMIKUJI_SLIP_GRADES.reduce((total, grade) => {
      const expected = (runs * OMIKUJI_SLIP_GRADE_WEIGHTS[grade]) / OMIKUJI_SLIP_WEIGHT_TOTAL;
      const seen = counts.get(grade) ?? 0;
      return total + (seen - expected) ** 2 / expected;
    }, 0);

    // 자유도 9 의 유의수준 0.001 임계값은 27.88 이다.
    expect(chi).toBeLessThan(27.88);
    expect(stickMin).toBeGreaterThanOrEqual(1);
    expect(stickMax).toBeLessThanOrEqual(STICK_NO_MAX);
  });

  it("같은 난수 열이면 같은 쪽지이고 번호는 모두 그 등급 풀 안이다", () => {
    const values = [11, 22_222, 3_333_333, 444_444_444, 5, 66, 777, 8_888, 99_999, 1_234_567, 7_654_321, 42, 4_000_000_000];
    const cycling = (): RandomSource => {
      let i = 0;
      return () => values[i++ % values.length] ?? 0;
    };

    const a = drawSlipOutcome(cycling());
    const b = drawSlipOutcome(cycling());

    expect(a).toEqual(b);
    expect(a.poemNo).toBeLessThanOrEqual(OMIKUJI_SLIP_POOL_KO.poems[a.grade].length);
    expect(a.artNo).toBeLessThanOrEqual(OMIKUJI_SLIP_POOL_KO.art[a.grade].length);
    expect(a.itemLines).toHaveLength(OMIKUJI_FORTUNE_ITEMS.length);
  });
});

describe("slipContent", () => {
  it("저장한 번호로 등급 이름·한자·그림·시조 세 줄·항목 여덟을 고르고 풀에 없는 번호면 null 이다", () => {
    const outcome = { grade: "kyo" as const, stickNo: 77, poemNo: 2, artNo: 1, itemLines: [1, 2, 3, 1, 2, 3, 1, 2] };

    const content = slipContent(outcome);
    const missing = slipContent({ ...outcome, poemNo: 99 });

    expect(content?.stickNo).toBe(77);
    expect(content?.art.src).toBe("/omikuji/art/kyo-1.svg");
    expect(content?.poem).toHaveLength(3);
    expect(content?.items.map((item) => item.item)).toEqual([...OMIKUJI_FORTUNE_ITEMS]);
    expect(content?.items.every((item) => item.line.trim() !== "")).toBe(true);
    expect(missing).toBeNull();
  });
});
