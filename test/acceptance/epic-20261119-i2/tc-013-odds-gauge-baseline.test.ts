// @vitest-environment node
/**
 * 확률표·흔들기 문턱 보존 인수 시험이다. TC-epic-20261119-i2-013 을 다룬다(oracle: integration, baseline: green).
 * 앞 증분이 코드에 넣은 흔들기 문턱 2배·확률표(흉 합 70%)·roll 구간 경계를 이 증분이 그대로 두는지 본다.
 *
 * 기대 표와 경계 값은 이 파일 안의 독립 상수다. 구현 상수를 기대값으로 쓰지 않는다.
 * 관측 항목 (1)~(5) 는 `runSteps` 로 차례로 돈다. 던질 수 있는 호출은 `attempt` 로 감싸 단언 실패로만 끝나게 한다.
 */

import { describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET, SHAKE_TARGET_BASE, SHAKE_TARGET_FACTOR } from "@/components/omikuji/gauge";
import { HYUNG_GRADES, OMIKUJI_GRADE_WEIGHTS, OMIKUJI_WEIGHT_TOTAL, gradeForRoll, validateGradeWeights } from "@/server/omikuji/grades";

import { GRADES, HYUNG, NON_HYUNG, type Grade } from "../epic-20261119/support/constants";
import { runSteps } from "../omikuji-draw-i5/support/helpers";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** 단계별 십만분율 가중치다(= 3.75·5.625·9.375·11.25·42·21·7% × 1000). */
const EXPECT_UNITS: Readonly<Record<Grade, number>> = {
  daeun: 3750,
  jungun: 5625,
  soun: 9375,
  botong: 11250,
  sohyung: 42000,
  junghyung: 21000,
  daehyung: 7000,
};

/** 구간 경계 양옆 열네 값과 그 값이 가야 할 단계다. */
const ROLL_BOUNDARIES: ReadonlyArray<readonly [number, Grade]> = [
  [0, "daeun"],
  [3749, "daeun"],
  [3750, "jungun"],
  [9374, "jungun"],
  [9375, "soun"],
  [18749, "soun"],
  [18750, "botong"],
  [29999, "botong"],
  [30000, "sohyung"],
  [71999, "sohyung"],
  [72000, "junghyung"],
  [92999, "junghyung"],
  [93000, "daehyung"],
  [99999, "daehyung"],
];

/** 위반이 한 줄 이상이어야 하는 틀린 표 둘이다. 흉 합 71000 표는 합을 100000 으로 맞춰 합 검사 하나에 기대지 못하게 한다. */
const WRONG_TABLE_HYUNG_71000 = { ...EXPECT_UNITS, sohyung: 43000, botong: 10250 };
const WRONG_TABLE_DECIMAL = { ...EXPECT_UNITS, jungun: 5625.5 };

type Attempt<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** 던질 수 있는 호출을 값이나 예외로 받는다. */
function attempt<T>(call: () => T): Attempt<T> {
  try {
    return { ok: true, value: call() };
  } catch (error) {
    return { ok: false, error };
  }
}

/** 값을 내면 그 값을, 던지면 `threw:<이름>` 문자열을 낸다. */
function describeAttempt<T>(result: Attempt<T>): T | string {
  return result.ok ? result.value : `threw:${result.error instanceof Error ? result.error.name : String(result.error)}`;
}

function sum(grades: readonly Grade[], table: Readonly<Record<Grade, number>>): number {
  return grades.reduce((total, grade) => total + table[grade], 0);
}

describe("TC-epic-20261119-i2-013 확률표·흔들기 문턱 보존", () => {
  it("TC-epic-20261119-i2-013 앞 증분이 정한 흔들기 문턱 2배·확률표(흉 합 70%)·구간 경계가 지금 코드에서도 그대로다", async () => {
    expect(sum(GRADES, EXPECT_UNITS), "머리: 독립 표의 합").toBe(100000);
    expect([...HYUNG], "머리: 흉 단계 셋").toEqual(GRADES.filter((grade) => grade.includes("hyung")));
    expect([...HYUNG_GRADES].sort(), "머리: HYUNG_GRADES 가 이름에 hyung 이 든 단계와 같다").toEqual([...HYUNG].sort());

    await runSteps([
      [
        "(1) 일곱 가중치가 표와 단계별로 같고 합 100000 흉 70000 나머지 30000 이다",
        () => {
          expect(
            GRADES.map((grade) => OMIKUJI_GRADE_WEIGHTS[grade]),
            "(1) 단계 일곱 가중치",
          ).toEqual(GRADES.map((grade) => EXPECT_UNITS[grade]));
          expect(sum(GRADES, OMIKUJI_GRADE_WEIGHTS), "(1) 가중치 합").toBe(100000);
          expect(OMIKUJI_WEIGHT_TOTAL, "(1) OMIKUJI_WEIGHT_TOTAL").toBe(100000);
          expect(sum(HYUNG, OMIKUJI_GRADE_WEIGHTS), "(1) 이름에 hyung 이 든 셋의 합").toBe(70000);
          expect(sum(NON_HYUNG, OMIKUJI_GRADE_WEIGHTS), "(1) 나머지 넷의 합").toBe(30000);
        },
      ],
      [
        "(2) SHAKE_TARGET_BASE 는 1 이상의 정수이고 FACTOR 가 2 이며 SHAKE_TARGET 이 BASE×2 다",
        () => {
          expect(Number.isInteger(SHAKE_TARGET_BASE) && SHAKE_TARGET_BASE >= 1, `(2) SHAKE_TARGET_BASE=${SHAKE_TARGET_BASE}`).toBe(true);
          expect(SHAKE_TARGET_FACTOR, "(2) SHAKE_TARGET_FACTOR").toBe(2);
          expect(SHAKE_TARGET, "(2) SHAKE_TARGET").toBe(SHAKE_TARGET_BASE * 2);
        },
      ],
      [
        "(3) validateGradeWeights 는 인자 없이 빈 배열이다",
        () => {
          expect(describeAttempt(attempt(() => validateGradeWeights())), "(3) 인자 없는 호출").toEqual([]);
        },
      ],
      ...(
        [
          ["(3) 흉 합이 71000 인 표는 위반이 한 줄 이상이다", WRONG_TABLE_HYUNG_71000],
          ["(3) 값 하나가 소수 5625.5 인 표는 위반이 한 줄 이상이다", WRONG_TABLE_DECIMAL],
        ] as const
      ).map(
        ([label, table]) =>
          [
            label,
            () => {
              const lines = describeAttempt(attempt(() => validateGradeWeights(table)));
              expect(
                Array.isArray(lines) && lines.length >= 1 && lines.every((line) => typeof line === "string" && line.length > 0),
                `${label} 위반 줄: ${JSON.stringify(lines)}`,
              ).toBe(true);
            },
          ] as const,
      ),
      [
        "(4) gradeForRoll 의 경계 열네 값이 구간대로 단계를 낸다",
        () => {
          const actual = ROLL_BOUNDARIES.map(([roll]) => describeAttempt(attempt(() => gradeForRoll(roll))));
          expect(actual, `(4) roll ${ROLL_BOUNDARIES.map(([roll]) => roll).join("·")} 의 단계`).toEqual(ROLL_BOUNDARIES.map(([, grade]) => grade));
        },
      ],
      [
        "(5) 범위 밖 -1·100000·1.5 는 RangeError 를 던진다",
        () => {
          const actual = [-1, 100000, 1.5].map((roll) => {
            const result = attempt(() => gradeForRoll(roll));
            return result.ok ? `returned:${String(result.value)}` : result.error instanceof RangeError ? "RangeError" : `threw:${String(result.error)}`;
          });
          expect(actual, "(5) roll -1·100000·1.5 의 결과").toEqual(["RangeError", "RangeError", "RangeError"]);
        },
      ],
    ]);
  });
});
