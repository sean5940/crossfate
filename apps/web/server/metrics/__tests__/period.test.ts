import { describe, expect, it } from "vitest";

import { inPeriod, parsePeriod, ratePercent } from "@/server/metrics/period";

const S = "2026-11-02T00:00:00+09:00";
const E = "2026-11-09T00:00:00+09:00";

describe("parsePeriod", () => {
  it("끝이 시작보다 늦으면 두 시각을 같은 순간으로 읽은 기간을 돌려준다", () => {
    const period = parsePeriod(S, "2026-11-08T15:00:00Z");
    expect(period.from.toISOString()).toBe("2026-11-01T15:00:00.000Z");
    expect(period.to.toISOString()).toBe("2026-11-08T15:00:00.000Z");
  });

  it("끝이 시작과 같은 순간이면 오프셋 표기가 달라도 던진다", () => {
    expect(() => parsePeriod(S, "2026-11-01T15:00:00Z")).toThrow();
  });

  it("끝이 시작보다 앞서면 던진다", () => {
    expect(() => parsePeriod(E, S)).toThrow();
  });

  it("오프셋 없는 시각이면 던진다", () => {
    expect(() => parsePeriod("2026-11-02T00:00:00", E)).toThrow();
  });
});

describe("inPeriod", () => {
  const period = parsePeriod(S, E);

  it("시작과 같은 순간이면 기간 안이다", () => {
    expect(inPeriod(new Date(S), period)).toBe(true);
  });

  it("시작 1밀리초 전이면 기간 밖이다", () => {
    expect(inPeriod(new Date(new Date(S).getTime() - 1), period)).toBe(false);
  });

  it("끝 1밀리초 전이면 기간 안이다", () => {
    expect(inPeriod(new Date(new Date(E).getTime() - 1), period)).toBe(true);
  });

  it("끝과 같은 순간이면 기간 밖이다", () => {
    expect(inPeriod(new Date(E), period)).toBe(false);
  });
});

describe("ratePercent", () => {
  it("3 나누기 19 는 소수 둘째 자리까지 반올림해 15.79 를 돌려준다", () => {
    expect(ratePercent(3, 19)).toBe(15.79);
  });

  it("분모가 0 이면 null 을 돌려준다", () => {
    expect(ratePercent(0, 0)).toBeNull();
  });
});
