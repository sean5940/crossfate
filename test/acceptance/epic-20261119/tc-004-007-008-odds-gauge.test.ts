// @vitest-environment node
/**
 * 확률표와 흔들기 문턱 인수 시험이다. TC-epic-20261119-004·007·008 을 다룬다(oracle: integration).
 * 004 는 흔들기 문턱이 앞 값의 2배이고 게이지가 그 문턱에서 100 인지 본다.
 * 007 은 정수 가중치 표와 roll 구간이 PRD 표와 같은지 본다.
 * 008 은 서버 발급 함수를 십만 번 돌려 비율이 표와 1%p 안인지 본다.
 *
 * 관측 항목 (1)(2)(3)… 은 TC 마다 `it` 하나 안에서 `runSteps` 로 차례로 돈다.
 * 앞 항목이 실패해도 뒤 항목이 돌고 하나라도 실패하면 AssertionError 로 끝난다.
 * 스텁이 던질 수 있는 호출은 `attempt` 로 감싸 기대값과 견준다. 기대값은 `support/constants.ts` 의 독립 상수다.
 */

import { describe, expect, it, vi } from "vitest";

import {
  HOLD_DURATION_MS,
  INITIAL_SHAKE,
  SHAKE_NOISE_FLOOR,
  SHAKE_TARGET,
  SHAKE_TARGET_BASE,
  SHAKE_TARGET_FACTOR,
  holdGauge,
  shakeStep,
} from "@/components/omikuji/gauge";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import {
  HYUNG_GRADES,
  OMIKUJI_GRADE_PERCENT,
  OMIKUJI_GRADE_WEIGHTS,
  OMIKUJI_WEIGHT_TOTAL,
  gradeForRoll,
  validateGradeWeights,
} from "@/server/omikuji/grades";
import { drawOutcome, uniformInt } from "@/server/omikuji/random";
import { createSeededRandom } from "@/test-support/seeded-random";
import { verseFor } from "@/server/omikuji/verses";

import { runSteps } from "../omikuji-draw-i5/support/helpers";
import {
  EXPECT_PERCENT,
  EXPECT_UNITS,
  GRADES,
  HYUNG,
  NON_HYUNG,
  ROLL_BOUNDARIES,
  ROLL_RANGES,
  expectedGauge,
  shakeAmps,
  type Grade,
} from "./support/constants";
import { randomForRoll, rollFor } from "./support/roll";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type Attempt<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** 던질 수 있는 호출을 값이나 예외로 받는다. 스텁이 던져도 단언 실패로 끝나게 한다. */
function attempt<T>(call: () => T): Attempt<T> {
  try {
    return { ok: true, value: call() };
  } catch (error) {
    return { ok: false, error };
  }
}

/** 값을 내면 그 값을 던지면 `threw:<이름>` 문자열을 낸다. */
function describeAttempt<T>(result: Attempt<T>): T | string {
  return result.ok ? result.value : `threw:${result.error instanceof Error ? result.error.name : String(result.error)}`;
}

function sum(grades: readonly Grade[], table: Readonly<Record<Grade, number>>): number {
  return grades.reduce((total, grade) => total + table[grade], 0);
}

// ---- TC-epic-20261119-004 ----

/** 표본 열을 `shakeStep` 에 접어 쌓은 값과 게이지를 낸다. */
function foldShake(total: number): { total: number; gauge: number } {
  const state = shakeAmps(total, SHAKE_NOISE_FLOOR).reduce((acc, sample) => shakeStep(acc, sample), INITIAL_SHAKE);
  return { total: state.total, gauge: state.gauge };
}

describe("epic-20261119 흔들기 문턱", () => {
  it("TC-epic-20261119-004 흔들기 문턱이 앞 값의 2배이고 게이지는 문턱을 채우면 100 이며 문턱 직전에는 99 다", async () => {
    const base = SHAKE_TARGET_BASE;
    const totals: ReadonlyArray<readonly [string, number]> = [
      ["BASE", base],
      ["2×BASE−1", 2 * base - 1],
      ["2×BASE", 2 * base],
      ["3×BASE", 3 * base],
      ["0", 0],
    ];

    await runSteps([
      [
        "(0) 전제: BASE 는 1 이상의 정수이고 바닥은 0 이상의 정수이며 표본 열이 정확히 total 을 쌓는다",
        () => {
          expect(Number.isInteger(base) && base >= 1, `SHAKE_TARGET_BASE=${base}`).toBe(true);
          expect(Number.isInteger(SHAKE_NOISE_FLOOR) && SHAKE_NOISE_FLOOR >= 0, `SHAKE_NOISE_FLOOR=${SHAKE_NOISE_FLOOR}`).toBe(true);
          expect(
            [0, 1, 7, base].map((total) => foldShake(total).total),
            "표본 열이 쌓은 값",
          ).toEqual([0, 1, 7, base]);
        },
      ],
      [
        "(1) FACTOR 가 2 이고 SHAKE_TARGET 이 BASE×2 다",
        () => {
          expect(SHAKE_TARGET_FACTOR, "SHAKE_TARGET_FACTOR").toBe(2);
          expect(SHAKE_TARGET, "SHAKE_TARGET").toBe(base * 2);
        },
      ],
      ...totals.map(
        ([label, total]) =>
          [
            `(2) total=${label}(${total}) 의 게이지가 expectedGauge(total, 2×BASE) 와 같다`,
            () => {
              expect(foldShake(total).gauge, `total=${total} 게이지`).toBe(expectedGauge(total, 2 * base));
            },
          ] as const,
      ),
      [
        "(2) 앞 문턱(BASE)에 닿은 흔들림이 게이지 100 이 아니다",
        () => {
          expect(expectedGauge(base, 2 * base), "독립 식이 낸 BASE 의 기대 게이지").toBe(50);
          expect(foldShake(base).gauge, "BASE 의 게이지").not.toBe(100);
        },
      ],
      [
        "(3) holdGauge 는 0 에서 0 이고 전부에서 100 이며 HOLD_DURATION_MS 는 1500 이다",
        () => {
          expect(HOLD_DURATION_MS, "HOLD_DURATION_MS").toBe(1500);
          expect(holdGauge(0), "holdGauge(0)").toBe(0);
          expect(holdGauge(HOLD_DURATION_MS / 2), "holdGauge(절반)").toBe(50);
          expect(holdGauge(HOLD_DURATION_MS), "holdGauge(전부)").toBe(100);
        },
      ],
    ]);
  });
});

// ---- TC-epic-20261119-007 ----

/** 위반이 한 줄 이상이어야 하는 틀린 표 둘이다. 합은 100000 으로 둬 합 검사 하나에 기대지 못하게 한다. */
const WRONG_TABLE_HYUNG_71000 = { ...EXPECT_UNITS, sohyung: 43000, botong: 10250 };
const WRONG_TABLE_DECIMAL = { ...EXPECT_UNITS, jungun: 5625.5, soun: 9374.5 };

describe("epic-20261119 확률표", () => {
  it("TC-epic-20261119-007 정수 가중치가 PRD 표와 같고 흉 계열 합이 70% 이며 roll 구간이 누적 확률표와 같다", async () => {
    await runSteps([
      [
        "(0) 전제: 독립 표가 PRD 표와 맞고 HYUNG_GRADES 가 이름에 hyung 이 든 단계와 같다",
        () => {
          expect(
            GRADES.map((grade) => EXPECT_UNITS[grade]),
            "독립 가중치",
          ).toEqual([3750, 5625, 9375, 11250, 42000, 21000, 7000]);
          expect([...HYUNG_GRADES].sort(), "HYUNG_GRADES").toEqual(GRADES.filter((grade) => grade.includes("hyung")).sort());
        },
      ],
      [
        "(1) 일곱 가중치가 표와 단계별로 같고 합 100000 흉 70000 나머지 30000 이다",
        () => {
          expect(OMIKUJI_WEIGHT_TOTAL, "OMIKUJI_WEIGHT_TOTAL").toBe(100000);
          expect(
            GRADES.map((grade) => OMIKUJI_GRADE_WEIGHTS[grade]),
            "단계 일곱 가중치",
          ).toEqual(GRADES.map((grade) => EXPECT_UNITS[grade]));
          expect(sum(GRADES, OMIKUJI_GRADE_WEIGHTS), "가중치 합").toBe(100000);
          expect(sum(GRADES.filter((grade) => grade.includes("hyung")), OMIKUJI_GRADE_WEIGHTS), "이름에 hyung 이 든 셋의 합").toBe(70000);
          expect(sum(GRADES.filter((grade) => !grade.includes("hyung")), OMIKUJI_GRADE_WEIGHTS), "나머지 넷의 합").toBe(30000);
        },
      ],
      [
        "(2) 백분율 일곱 값이 표와 정확히 같다",
        () => {
          expect(
            GRADES.map((grade) => OMIKUJI_GRADE_PERCENT[grade]),
            "단계 일곱 백분율",
          ).toEqual(GRADES.map((grade) => EXPECT_PERCENT[grade]));
        },
      ],
      [
        "(3) validateGradeWeights 는 인자 없이 부르면 빈 배열이다",
        () => {
          expect(describeAttempt(attempt(() => validateGradeWeights())), "인자 없는 호출").toEqual([]);
        },
      ],
      ...(
        [
          ["(3) 흉 합이 71000 인 표는 위반이 한 줄 이상이다", WRONG_TABLE_HYUNG_71000],
          ["(3) 값 하나가 소수인 표는 위반이 한 줄 이상이다", WRONG_TABLE_DECIMAL],
        ] as const
      ).map(
        ([label, table]) =>
          [
            label,
            () => {
              const lines = describeAttempt(attempt(() => validateGradeWeights(table)));
              expect(Array.isArray(lines) && lines.length >= 1 && lines.every((line) => typeof line === "string" && line.length > 0), `위반 줄: ${JSON.stringify(lines)}`).toBe(true);
            },
          ] as const,
      ),
      [
        "(4) gradeForRoll 의 경계 열네 값이 구간대로 단계를 낸다",
        () => {
          const actual = ROLL_BOUNDARIES.map(([roll]) => describeAttempt(attempt(() => gradeForRoll(roll))));
          expect(actual, `roll ${ROLL_BOUNDARIES.map(([roll]) => roll).join("·")} 의 단계`).toEqual(ROLL_BOUNDARIES.map(([, grade]) => grade));
        },
      ],
      [
        "(5) 범위 밖 -1·100000·1.5 는 RangeError 를 던진다",
        () => {
          const actual = [-1, 100000, 1.5].map((roll) => {
            const result = attempt(() => gradeForRoll(roll));
            return result.ok ? `returned:${String(result.value)}` : result.error instanceof RangeError ? "RangeError" : `threw:${String(result.error)}`;
          });
          expect(actual, "roll -1·100000·1.5 의 결과").toEqual(["RangeError", "RangeError", "RangeError"]);
        },
      ],
    ]);
  });
});

// ---- TC-epic-20261119-008 ----

const DRAWS = 100000;
const SEED = 20261119;

function countGrades(random: () => number, times: number): Record<Grade, number> {
  const counts = Object.fromEntries(GRADES.map((grade) => [grade, 0])) as Record<Grade, number>;
  for (let index = 0; index < times; index++) counts[drawOutcome(random).grade as Grade] += 1;
  return counts;
}

function firstGrades(times: number): string[] {
  const random = createSeededRandom(SEED);
  return Array.from({ length: times }, () => drawOutcome(random).grade);
}

describe("epic-20261119 발급 비율", () => {
  it("TC-epic-20261119-008 발급 함수를 십만 번 돌리면 단계별 비율이 표와 1%p 안이고 같은 난수는 같은 결과이며 새 표로만 단계를 고른다", async () => {
    const counts = countGrades(createSeededRandom(SEED), DRAWS);

    await runSteps([
      [
        "(0) 전제: randomForRoll 이 roll 을 그대로 내고 모든 단계에 뽑을 수 있는 풀이가 있다",
        () => {
          const rolls = [0, 3749, 50000, 99999, ...GRADES.map((grade) => rollFor(grade))];
          expect(
            rolls.map((roll) => uniformInt(randomForRoll(roll), 100000)),
            "uniformInt(randomForRoll(r), 100000)",
          ).toEqual(rolls);
          const second = randomForRoll(123, 7);
          second();
          expect(second(), "randomForRoll 의 둘째 호출").toBe(7);
          expect(
            GRADES.filter((grade) => OMIKUJI_VERSES_KO[grade].every((verse) => verse.retired === true)),
            "뽑을 수 있는 풀이가 없는 단계",
          ).toEqual([]);
        },
      ],
      [
        "(1) 일곱 단계 비율이 표와 1%p 이하로 차이 나고 개수 합이 100000 이다",
        () => {
          const gaps = GRADES.filter((grade) => Math.abs((counts[grade] / DRAWS) * 100 - EXPECT_PERCENT[grade]) > 1);
          expect(
            gaps.map((grade) => `${grade} ${((counts[grade] / DRAWS) * 100).toFixed(3)}% (표 ${EXPECT_PERCENT[grade]}%)`),
            "표와 1%p 넘게 어긋난 단계",
          ).toEqual([]);
          expect(sum(GRADES, counts), "개수 합").toBe(DRAWS);
        },
      ],
      [
        "(2) 같은 시드의 처음 50번을 두 번 만들면 결과 열이 같다",
        () => {
          expect(firstGrades(50), "두 번째 열").toEqual(firstGrades(50));
        },
      ],
      [
        "(3) drawOutcome(randomForRoll(rollFor(g))) 이 g 를 내고 시조가 그 단계 풀 안에 있다",
        () => {
          const actual = GRADES.map((grade) => {
            const outcome = attempt(() => drawOutcome(randomForRoll(rollFor(grade))));
            if (!outcome.ok) return `${grade}->threw`;
            const verse = verseFor(grade, outcome.value.verseNo);
            const inPool = verse !== null && verse.retired !== true;
            return `${grade}->${outcome.value.grade}${inPool ? "" : "(풀 밖 시조)"}`;
          });
          expect(actual, "단계별 발급 결과").toEqual(GRADES.map((grade) => `${grade}->${grade}`));
        },
      ],
      [
        "(4) rollFor(g) 가 g 구간 안의 값이다",
        () => {
          const outside = GRADES.filter((grade) => {
            const roll = rollFor(grade);
            const [low, high] = ROLL_RANGES[grade];
            return !(Number.isInteger(roll) && roll >= low && roll < high);
          });
          expect(outside, "구간 밖 rollFor 값을 낸 단계").toEqual([]);
        },
      ],
      [
        "(5) 흉 세 단계 개수 합이 70000±1000 이고 나머지 넷이 30000±1000 이다",
        () => {
          expect(Math.abs(sum(HYUNG, counts) - 70000), `흉 개수 합 ${sum(HYUNG, counts)}`).toBeLessThanOrEqual(1000);
          expect(Math.abs(sum(NON_HYUNG, counts) - 30000), `나머지 개수 합 ${sum(NON_HYUNG, counts)}`).toBeLessThanOrEqual(1000);
        },
      ],
    ]);
  });
});
