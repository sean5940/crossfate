// @vitest-environment node
import { describe, expect, it } from "vitest";

import { ANALYTICS_EVENT_PARAMS, sanitizeEventParams } from "../events";

describe("calc_start 이벤트", () => {
  it("calc_start params are empty: 허용 매개변수 목록이 비어 있다", () => {
    expect(ANALYTICS_EVENT_PARAMS.calc_start).toEqual([]);
  });

  it("calc_start params are empty: 빈 매개변수는 null 이 아니라 빈 객체로 나온다", () => {
    expect(sanitizeEventParams("calc_start", {})).toEqual({});
  });

  it("calc_start params are empty: 어떤 매개변수를 넣어도 결과에 담기지 않는다", () => {
    const withExtra = { type_key: "x", birth: "1990-01-01", variant: "t01-1" } as never;

    expect(sanitizeEventParams("calc_start", withExtra)).toEqual({});
  });
});
