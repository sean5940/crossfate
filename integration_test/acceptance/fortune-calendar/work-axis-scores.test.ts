// @vitest-environment node
/**
 * TC-fortune-calendar-032: 그룹 궁합은 연애 6축이 아닌 일하는 방식 축 점수다.
 * 순수 함수만 부른다(Key·문구 상수를 쓰지 않아 먼저 대조하는 단언이 없다).
 * 입력은 그룹 픽스처의 소축 원값(-2~+2)이다. 기대값은 원값에서 `(원값 + 2) × 25` 로 옮긴 축 값(support/groups.ts `axes`)과
 * 그 값에서 `100 - |차이|` 를 손으로 계산한 75·45·100·91(종합 78)이다. B(0.2·1.6·0.4·-0.36)는 55·90·60·41,
 * A(1.2·-0.6·0.4·0)는 80·35·60·50 이다. 구현 함수는 기대값 쪽에 두지 않는다.
 * 새 심볼 넷(`subAxisPercent`·`SubAxisRangeError`·`SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`)은 모듈 전체를 읽어 쓰고,
 * 시험마다 맨 앞에서 존재부터 단언한다. 아직 없으면 거기서 멈춘다.
 */

import { expect, it } from "vitest";

import * as workAxes from "@/server/groups/work-axes";
import {
  MissingSubAxisError,
  ROMANCE_AXIS_LABELS_KO,
  WORK_AXES,
  overallWorkScore,
  workAxisScores,
  workAxisValue,
} from "@/server/groups/work-axes";
import type { WorkAxisDef } from "@/server/groups/work-axes";

import { GROUP_RESULTS, subAxisValuesOf } from "./support/groups";
import { settle } from "./support/observe";

interface RangeErrorLike extends Error {
  subAxis: string;
  value: number;
}
interface NewSymbols {
  subAxisPercent: (subAxis: string, raw: number) => number;
  SubAxisRangeError: new (...args: never[]) => RangeErrorLike;
  SUB_AXIS_RAW_MIN: number;
  SUB_AXIS_RAW_MAX: number;
}

const maybe = workAxes as unknown as Partial<NewSymbols>;

/** 새 심볼 넷이 있는지 먼저 단언하고 꺼낸다. */
function newSymbols(): NewSymbols {
  expect(typeof maybe.subAxisPercent, "subAxisPercent 가 함수로 있음").toBe("function");
  expect(typeof maybe.SubAxisRangeError, "SubAxisRangeError 가 클래스로 있음").toBe("function");
  expect(maybe.SUB_AXIS_RAW_MIN, "SUB_AXIS_RAW_MIN").toBe(-2);
  expect(maybe.SUB_AXIS_RAW_MAX, "SUB_AXIS_RAW_MAX").toBe(2);
  return maybe as NewSymbols;
}

/** 던지면 값 비교로 실패하도록 던진 사실을 값으로 바꾼다. */
async function valueOrThrown<T>(fn: () => T | Promise<T>): Promise<T | string> {
  const result = await settle(fn);
  return result.ok ? result.value : `던짐: ${String((result.thrown as Error | undefined)?.message ?? result.thrown)}`;
}

const viewer = subAxisValuesOf(GROUP_RESULTS.B.subAxisRaw);
const peer = subAxisValuesOf(GROUP_RESULTS.A.subAxisRaw);
const AXIS_IDS = ["pace", "structure", "communication", "decision"];
const AXIS_LABELS = ["일의 속도", "계획과 즉흥", "말하는 방식", "정하는 방식"];

it("TC-fortune-calendar-032 네 사람의 소축 원값에서 축 값이 옮긴 값(A 80·35·60·50, B 55·90·60·41, C 20·50·75·66, D 45 넷)으로 나온다", async () => {
  newSymbols();
  const actual: Record<string, Array<number | string>> = {};
  const expected: Record<string, number[]> = {};
  for (const key of ["A", "B", "C", "D"] as const) {
    const values = subAxisValuesOf(GROUP_RESULTS[key].subAxisRaw);
    actual[key] = [];
    for (const axis of WORK_AXES) actual[key].push(await valueOrThrown(() => workAxisValue(values, axis)));
    expected[key] = WORK_AXES.map((axis) => GROUP_RESULTS[key].axes[axis.id]);
  }
  expect(expected, "기대 축 값 표").toEqual({ A: [80, 35, 60, 50], B: [55, 90, 60, 41], C: [20, 50, 75, 66], D: [45, 45, 45, 45] });
  expect(actual, "원값에서 나온 축 값").toEqual(expected);
});

it("TC-fortune-calendar-032 축 이름이 일하는 방식 넷이고 연애 6축 이름과 겹치지 않으며 묶인 소축도 겹치지 않는다", () => {
  newSymbols();
  expect(WORK_AXES.map((axis) => axis.id), "축 id 차례").toEqual(AXIS_IDS);
  expect(WORK_AXES.map((axis) => axis.label), "축 이름 차례").toEqual(AXIS_LABELS);
  expect(ROMANCE_AXIS_LABELS_KO, "연애 6축 이름 수").toHaveLength(6);
  for (const axis of WORK_AXES) expect(ROMANCE_AXIS_LABELS_KO, `${axis.label} 은 연애 6축 이름이 아님`).not.toContain(axis.label);
  const bound = WORK_AXES.flatMap((axis) => axis.subAxes);
  expect(new Set(bound).size, "축 사이에 겹치는 소축 id 없음").toBe(bound.length);
});

it("TC-fortune-calendar-032 B 가 A 를 보면 축 점수가 75·45·100·91 이고 종합이 78 이다", async () => {
  newSymbols();
  const outcome = await valueOrThrown(() => {
    const scores = workAxisScores(viewer, peer);
    return {
      ids: scores.map((score) => score.id),
      labels: scores.map((score) => score.label),
      scores: scores.map((score) => score.score),
      overall: overallWorkScore(scores),
    };
  });
  expect(outcome, "점수의 축 id·이름·점수·종합").toEqual({ ids: AXIS_IDS, labels: AXIS_LABELS, scores: [75, 45, 100, 91], overall: 78 });
});

it("TC-fortune-calendar-032 보는 사람과 동료를 바꿔 A 가 B 를 봐도 축 점수가 75·45·100·91 이다", async () => {
  newSymbols();
  const outcome = await valueOrThrown(() => workAxisScores(peer, viewer).map((score) => score.score));
  expect(outcome, "A 가 B 를 볼 때 축 점수").toEqual([75, 45, 100, 91]);
});

it("TC-fortune-calendar-032 원값 -2·0·2·0.5·-1.25 는 0·50·100·62.5·18.75 로 옮겨지고 반올림하지 않는다", () => {
  const api = newSymbols();
  expect([-2, 0, 2, 0.5, -1.25].map((raw) => api.subAxisPercent("s", raw))).toEqual([0, 50, 100, 62.5, 18.75]);
});

it("TC-fortune-calendar-032 범위 밖이거나 유한하지 않은 원값(-2.01·2.01·NaN·Infinity)은 소축 's' 와 넣은 값을 밝혀 던진다", async () => {
  const api = newSymbols();
  for (const raw of [-2.01, 2.01, Number.NaN, Number.POSITIVE_INFINITY]) {
    const result = await settle(() => api.subAxisPercent("s", raw));
    expect(result.ok, `${raw} 는 던짐`).toBe(false);
    const thrown = result.ok ? null : (result.thrown as RangeErrorLike);
    expect(thrown, `${raw} 의 오류 종류`).toBeInstanceOf(api.SubAxisRangeError);
    expect(thrown?.subAxis, `${raw} 가 밝힌 소축`).toBe("s");
    expect(Object.is(thrown?.value, raw), `${raw} 가 밝힌 값(자르지 않음)`).toBe(true);
  }
});

it("TC-fortune-calendar-032 소축 원값 0.016·0.016·0.056 인 시험 축의 값은 평균 50.73 을 한 번만 반올림한 51 이다", async () => {
  newSymbols();
  const three: WorkAxisDef = { id: "pace", label: "시험 축 셋", subAxes: ["t1", "t2", "t3"] };
  expect(await valueOrThrown(() => workAxisValue({ t1: 0.016, t2: 0.016, t3: 0.056 }, three)), "소축마다 먼저 반올림하면 50").toBe(51);
});

it("TC-fortune-calendar-032 묶인 소축 하나를 빼면 뺀 소축 id 를 밝혀 MissingSubAxisError 로 던진다", async () => {
  newSymbols();
  const first = WORK_AXES[0] as WorkAxisDef;
  const missingId = first.subAxes[0] ?? "";
  const { [missingId]: _removed, ...withoutOne } = viewer;
  const missing = await settle(() => workAxisValue(withoutOne, first));
  expect(missing.ok, "소축을 뺀 값은 던짐").toBe(false);
  const thrown = missing.ok ? null : missing.thrown;
  expect(thrown, "던진 오류 종류").toBeInstanceOf(MissingSubAxisError);
  expect((thrown as MissingSubAxisError | null)?.subAxis, "던진 오류가 밝힌 소축").toBe(missingId);
});

it("TC-fortune-calendar-032 묶인 소축 하나의 원값을 2.5 로 바꾸면 그 소축 id 를 밝혀 SubAxisRangeError 로 던진다", async () => {
  const api = newSymbols();
  const first = WORK_AXES[0] as WorkAxisDef;
  const outOfRangeId = first.subAxes[0] ?? "";
  const result = await settle(() => workAxisValue({ ...viewer, [outOfRangeId]: 2.5 }, first));
  expect(result.ok, "원값 2.5 는 던짐").toBe(false);
  const thrown = result.ok ? null : (result.thrown as RangeErrorLike);
  expect(thrown, "던진 오류 종류").toBeInstanceOf(api.SubAxisRangeError);
  expect(thrown?.subAxis, "던진 오류가 밝힌 소축").toBe(outOfRangeId);
});
