import { describe, expect, it } from "vitest";
import { isCurrentPeriod, isKoreanLocale, isPeriodProduct, periodKeyOf } from "./products";

describe("periodKeyOf: 주 상품은 월요일 0시(KST)에 키가 바뀐다", () => {
  it("일요일 23시 59분 59초(KST)에는 그 주 월요일을 낸다", () => {
    expect(periodKeyOf("week-deep", new Date("2026-10-18T14:59:59Z"))).toBe("2026-10-12");
  });

  it("월요일 0시 0분 0초(KST)에는 그날을 낸다", () => {
    expect(periodKeyOf("week-deep", new Date("2026-10-18T15:00:00Z"))).toBe("2026-10-19");
  });
});

describe("periodKeyOf: 연 상품은 1월 1일 0시(KST)에 키가 바뀐다", () => {
  it("12월 31일 23시 59분 59초(KST)에는 그해를 낸다", () => {
    expect(periodKeyOf("year-deep", new Date("2026-12-31T14:59:59Z"))).toBe("2026");
  });

  it("1월 1일 0시 0분 0초(KST)에는 다음 해를 낸다", () => {
    expect(periodKeyOf("year-deep", new Date("2026-12-31T15:00:00Z"))).toBe("2027");
  });

  it("그룹 상품도 연 상품과 같은 해 키를 낸다", () => {
    expect(periodKeyOf("group-deep", new Date("2026-12-31T15:00:00Z"))).toBe("2027");
  });
});

describe("isPeriodProduct", () => {
  it("기간 상품 셋은 true 이고 기존 상품은 false 다", () => {
    expect(["week-deep", "year-deep", "group-deep"].map(isPeriodProduct)).toEqual([true, true, true]);
    expect(["luck-deep", "match-deep", ""].map(isPeriodProduct)).toEqual([false, false, false]);
  });
});

describe("isKoreanLocale", () => {
  it("ko 만 true 이고 다른 로캘과 빈 문자열은 false 다", () => {
    expect(["ko", "en", "ko-KR", ""].map(isKoreanLocale)).toEqual([true, false, false, false]);
  });
});

describe("isCurrentPeriod", () => {
  const now = new Date("2026-10-18T15:00:00Z");

  it("지금 주 키는 true 이고 지난 주 키는 false 다", () => {
    expect(isCurrentPeriod("week-deep", "2026-10-19", now)).toBe(true);
    expect(isCurrentPeriod("week-deep", "2026-10-12", now)).toBe(false);
  });

  it("지금 해 키는 true 이고 지난해 키는 false 다", () => {
    expect(isCurrentPeriod("year-deep", "2026", now)).toBe(true);
    expect(isCurrentPeriod("year-deep", "2025", now)).toBe(false);
  });
});
