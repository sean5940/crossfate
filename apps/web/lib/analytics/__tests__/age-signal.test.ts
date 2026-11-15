import { describe, expect, it } from "vitest";

import { ageSignalParamKeys } from "../age-signal";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_PARAM_VALUES } from "../events";

describe("분석 이벤트 매개변수의 나이 키", () => {
  it("analytics params carry no age key", () => {
    expect(ageSignalParamKeys(ANALYTICS_EVENT_PARAMS)).toEqual([]);
    expect(ageSignalParamKeys({ param_values: Object.keys(ANALYTICS_PARAM_VALUES) })).toEqual([]);
  });

  it("나이 낱말이 낱말 단위로 든 키만 「이벤트.키」 로 나오고 page_title·stage 처럼 글자만 겹치는 키는 나오지 않는다", () => {
    expect(ageSignalParamKeys({ x: ["birth_year", "min_age", "age", "page_title", "stage"] })).toEqual([
      "x.birth_year",
      "x.min_age",
      "x.age",
    ]);
  });
});
