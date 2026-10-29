import { describe, expect, it } from "vitest";

import { checkoutScreenOf, deepScreenOf, fcKey, fcKeyAttr, openNoticeElement } from "../ux-key";

describe("운세 달력 UX Key", () => {
  it("화면 번호와 요소 이름을 받으면 ux.fortune_calendar.<번호>.<요소> 문자열이 나온다", () => {
    expect(fcKey("01", "open_button")).toBe("ux.fortune_calendar.01.open_button");
    expect(fcKey("07", "anyone_opens_notice")).toBe("ux.fortune_calendar.07.anyone_opens_notice");
  });

  it("속성 객체는 data-ux-key 하나에 같은 Key 를 담는다", () => {
    expect(fcKeyAttr("03", "toc_item")).toEqual({ "data-ux-key": "ux.fortune_calendar.03.toc_item" });
  });

  it("상품마다 상세 화면과 결제 화면 번호가 정해진 대로 나온다", () => {
    expect(deepScreenOf("week-deep")).toBe("01");
    expect(deepScreenOf("year-deep")).toBe("03");
    expect(deepScreenOf("group-deep")).toBe("07");
    expect(checkoutScreenOf("week-deep")).toBe("02");
    expect(checkoutScreenOf("year-deep")).toBe("04");
    expect(checkoutScreenOf("group-deep")).toBe("08");
  });

  it("고지 요소 이름은 그룹 상세만 open_notice 이고 나머지는 anyone_opens_notice 다", () => {
    expect(openNoticeElement("group-deep")).toBe("open_notice");
    expect(openNoticeElement("week-deep")).toBe("anyone_opens_notice");
    expect(openNoticeElement("year-deep")).toBe("anyone_opens_notice");
  });
});
