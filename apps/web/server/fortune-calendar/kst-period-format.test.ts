import { describe, expect, it } from "vitest";
import {
  formatMonthDayKo,
  formatMonthDayWeekdayKo,
  formatWeekRangeKo,
  formatYearMonthDayKo,
  weekdayKo,
} from "./kst-period";

describe("한국어 날짜 틀", () => {
  it("월요일 키로 주 범위를 월요일부터 일요일까지 적는다", () => {
    expect(formatWeekRangeKo("2026-10-12")).toBe("10월 12일(월) ~ 10월 18일(일)");
  });

  it("해를 넘는 주의 범위도 월과 일만 적는다", () => {
    expect(formatWeekRangeKo("2026-12-28")).toBe("12월 28일(월) ~ 1월 3일(일)");
  });

  it("한 자리 월·일은 앞에 0 을 붙이지 않는다", () => {
    expect(formatMonthDayKo("2027-01-04")).toBe("1월 4일");
  });

  it("월요일 날짜는 월일 뒤에 요일을 괄호로 붙인다", () => {
    expect(formatMonthDayWeekdayKo("2026-10-12")).toBe("10월 12일(월)");
  });

  it("UTC 날짜가 같은 14일 03시(UTC)는 KST 14일로 적는다", () => {
    expect(formatYearMonthDayKo(new Date("2026-10-14T03:00:00Z"))).toBe("2026년 10월 14일");
  });

  it("14일 15시(UTC)는 KST 15일이라 15일로 적는다", () => {
    expect(formatYearMonthDayKo(new Date("2026-10-14T15:00:00Z"))).toBe("2026년 10월 15일");
  });

  it("2026-10-12 부터 일곱 날의 요일 이름은 월요일부터 일요일 순이다", () => {
    const names = ["12", "13", "14", "15", "16", "17", "18"].map((day) => weekdayKo(`2026-10-${day}`));

    expect(names).toEqual(["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"]);
  });
});
