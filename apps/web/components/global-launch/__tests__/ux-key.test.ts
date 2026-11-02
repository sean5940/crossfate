import { describe, expect, it } from "vitest";

import { offerScreenOf, uxKeyGL } from "../ux-key";

describe("글로벌 출시 화면 Key", () => {
  it("화면 번호와 요소 이름을 주면 ux.global_launch 로 시작하는 Key 가 나온다", () => {
    expect(uxKeyGL("02", "unconfirmed_notice")).toBe("ux.global_launch.02.unconfirmed_notice");
    expect(uxKeyGL("06", "not_found")).toBe("ux.global_launch.06.not_found");
  });

  it("운세 상품은 02 화면, 궁합 상품은 03 화면으로 나온다", () => {
    expect(offerScreenOf("luck-deep")).toBe("02");
    expect(offerScreenOf("match-deep")).toBe("03");
  });
});
