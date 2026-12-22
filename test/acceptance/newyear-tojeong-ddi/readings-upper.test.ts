// @vitest-environment node
/**
 * 상괘 하나의 18괘 글을 보는 인수 시험(TC-newyear-tojeong-ddi-009~016).
 * TC 마다 자기 상괘만 본다. 다른 상괘 파일이 비어 있어도 자기 글만으로 통과해야 한다.
 */
import { describe, expect, it } from "vitest";

import { inspectReadings } from "./support/reading-checks";

function expectUpperReadings(upper: number): void {
  const keys = [1, 2, 3, 4, 5, 6].flatMap((middle) => [1, 2, 3].map((lower) => `${upper}${middle}${lower}`));
  const { pieces, problems } = inspectReadings(keys);
  expect(problems).toEqual([]);
  // 18괘 × (총평 하나 + 달 글 열둘)
  expect(pieces).toHaveLength(234);
}

describe("상괘별 토정비결 글", () => {
  it("TC-newyear-tojeong-ddi-009 상괘 1 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(1);
  });

  it("TC-newyear-tojeong-ddi-010 상괘 2 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(2);
  });

  it("TC-newyear-tojeong-ddi-011 상괘 3 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(3);
  });

  it("TC-newyear-tojeong-ddi-012 상괘 4 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(4);
  });

  it("TC-newyear-tojeong-ddi-013 상괘 5 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(5);
  });

  it("TC-newyear-tojeong-ddi-014 상괘 6 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(6);
  });

  it("TC-newyear-tojeong-ddi-015 상괘 7 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(7);
  });

  it("TC-newyear-tojeong-ddi-016 상괘 8 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다", () => {
    expectUpperReadings(8);
  });
});
