// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  MissingSubAxisError,
  SubAxisRangeError,
  overallWorkScore,
  subAxisPercent,
  workAxisValue,
} from "../work-axes";
import type { WorkAxisDef, WorkAxisScore } from "../work-axes";

const THREE: WorkAxisDef = { id: "pace", label: "시험 축 셋", subAxes: ["t1", "t2", "t3"] };
const TWO: WorkAxisDef = { id: "pace", label: "시험 축 둘", subAxes: ["t1", "t2"] };

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("소축 원값 옮기기", () => {
  it("원값 -2·0·2·0.5·-1.25 를 옮기면 0·50·100·62.5·18.75 가 반올림 없이 나온다", () => {
    expect([-2, 0, 2, 0.5, -1.25].map((raw) => subAxisPercent("s", raw))).toEqual([0, 50, 100, 62.5, 18.75]);
  });

  it("원값 -2.01·2.01·NaN·Infinity 는 소축 id 와 넣은 값을 밝혀 SubAxisRangeError 로 던진다", () => {
    for (const raw of [-2.01, 2.01, Number.NaN, Number.POSITIVE_INFINITY]) {
      const error = catchError(() => subAxisPercent("s", raw)) as SubAxisRangeError;
      expect(error, `${raw} 의 오류 종류`).toBeInstanceOf(SubAxisRangeError);
      expect(error.subAxis).toBe("s");
      expect(Object.is(error.value, raw), `${raw} 를 자르지 않고 담음`).toBe(true);
    }
  });
});

describe("축 값과 종합 점수", () => {
  it("소축 원값 0.016·0.016·0.056 이면 평균 50.73 을 한 번만 반올림해 51 이 나온다", () => {
    expect(workAxisValue({ t1: 0.016, t2: 0.016, t3: 0.056 }, THREE)).toBe(51);
  });

  it("묶인 소축이 값에 없으면 그 소축 id 를 밝혀 MissingSubAxisError 로 던진다", () => {
    const error = catchError(() => workAxisValue({ t1: 0 }, TWO)) as MissingSubAxisError;
    expect(error).toBeInstanceOf(MissingSubAxisError);
    expect(error.subAxis).toBe("t2");
  });

  it("묶인 소축 하나가 2.5 이면 그 소축 id 를 밝혀 SubAxisRangeError 로 던진다", () => {
    const error = catchError(() => workAxisValue({ t1: 0, t2: 2.5 }, TWO)) as SubAxisRangeError;
    expect(error).toBeInstanceOf(SubAxisRangeError);
    expect(error.subAxis).toBe("t2");
  });

  it("축 점수 75·45·100·91 의 종합은 평균 77.75 를 반올림한 78 이다", () => {
    const scores = [75, 45, 100, 91].map((score) => ({ score }) as WorkAxisScore);
    expect(overallWorkScore(scores)).toBe(78);
  });
});
