// @vitest-environment node
import { describe, expect, it } from "vitest";

import { koreanGroupRedirectPath } from "../group-redirect";

describe("koreanGroupRedirectPath", () => {
  it("쿼리가 없으면 한국어 그룹 주소만 낸다", () => {
    expect(koreanGroupRedirectPath("g1", "group")).toBe("/ko/group/g1");
    expect(koreanGroupRedirectPath("g1", "group", {})).toBe("/ko/group/g1");
  });

  it("들어오기 페이지는 한국어 들어오기 주소를 낸다", () => {
    expect(koreanGroupRedirectPath("g1", "join")).toBe("/ko/group/g1/join");
  });

  it("year 쿼리가 있으면 그룹 주소 뒤에 그대로 붙인다", () => {
    expect(koreanGroupRedirectPath("g1", "group", { year: "2026" })).toBe("/ko/group/g1?year=2026");
  });

  it("값이 undefined 이거나 빈 문자열인 쿼리는 빼고 쿼리가 남지 않으면 물음표도 붙이지 않는다", () => {
    expect(koreanGroupRedirectPath("g1", "group", { year: undefined, paid: "" })).toBe("/ko/group/g1");
    expect(koreanGroupRedirectPath("g1", "group", { year: undefined, paid: "week" })).toBe("/ko/group/g1?paid=week");
  });

  it("배열 값은 같은 이름으로 값마다 한 번씩 붙인다", () => {
    expect(koreanGroupRedirectPath("g1", "group", { year: ["2026", "2027"] })).toBe("/ko/group/g1?year=2026&year=2027");
  });
});
