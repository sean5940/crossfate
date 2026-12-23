import { taekilMonthOptions, todayKst } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { monthOptions, todayInKorea } from "../date-tools/today";

// 첫 묶음에 넣으려고 따로 둔 함수라 엔진 값과 갈리지 않는지 본다.
describe("첫 화면이 쓰는 오늘과 달 목록", () => {
  it("한국 자정 앞뒤에서 엔진과 같은 날을 낸다", () => {
    const midnight = Date.UTC(2027, 0, 14, 15);
    expect(todayInKorea(midnight - 1)).toBe("2027-01-14");
    expect(todayInKorea(midnight)).toBe("2027-01-15");
    for (let hour = 0; hour < 24 * 400; hour += 7) {
      const now = midnight + hour * 3_600_000;
      expect(todayInKorea(now)).toBe(todayKst(now));
    }
  });

  it("열두 달 어디서 시작해도 엔진과 같은 열세 달을 낸다", () => {
    for (let month = 1; month <= 12; month += 1) {
      const today = `2027-${String(month).padStart(2, "0")}-28`;
      expect(monthOptions(today)).toEqual(taekilMonthOptions(today));
    }
  });
});
