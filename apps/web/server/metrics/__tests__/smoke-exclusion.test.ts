// @vitest-environment node
import { describe, expect, it } from "vitest";

import { computeConversion, formatConversion } from "../conversion";
import type { LuckDeepPurchaseRow, PersonalResultRow } from "../conversion-source";
import { parsePeriod } from "../period";
import { formatYearlyRevisit } from "../revisit";
import {
  computeConversionExcludingMarked,
  computeYearlyRevisitExcludingMarked,
  excludeSmokeMarked,
  formatMarkedConversion,
  formatMarkedYearlyRevisit,
} from "../smoke-exclusion";
import type { WeeklyViewRow } from "../weekly-views";

const PERIOD = parsePeriod("2026-11-02T00:00:00+09:00", "2026-11-09T00:00:00+09:00");
const INSIDE = new Date("2026-11-03T12:00:00+09:00");
const RAN_AT = new Date("2026-11-15T21:00:00+09:00");

const result = (id: string, createdAt: Date = INSIDE): PersonalResultRow => ({ id, createdAt });

const purchase = (targetId: string): LuckDeepPurchaseRow => ({
  id: `p-${targetId}`,
  targetId,
  settled: true,
  refundedAt: null,
  amount: 5000,
  currency: "KRW",
});

const viewed = (targetId: string, week: string): WeeklyViewRow => ({
  kind: "result",
  targetId,
  week,
  firstViewedAt: new Date("2027-01-05T10:00:00+09:00"),
});

describe("excludeSmokeMarked", () => {
  it("표지가 있는 것과 없는 것으로 나누고 각각 입력 순서를 지킨다", () => {
    const rows = ["d", "a", "c", "b"].map((id) => ({ id }));

    const { kept, excluded } = excludeSmokeMarked(rows, new Set(["c", "a"]));

    expect(kept.map((row) => row.id)).toEqual(["d", "b"]);
    expect(excluded.map((row) => row.id)).toEqual(["a", "c"]);
  });
});

describe("computeConversionExcludingMarked", () => {
  it("기간 끝 정각에 만든 표지 결과는 뺀 수에 세지 않고 시작 정각에 만든 것은 센다", () => {
    const results = [
      result("at-start", new Date("2026-11-02T00:00:00+09:00")),
      result("at-end", new Date("2026-11-09T00:00:00+09:00")),
      result("plain"),
    ];

    const counted = computeConversionExcludingMarked(results, [], PERIOD, new Set(["at-start", "at-end"]));

    expect(counted.excludedMarked).toBe(1);
    expect(counted.conversion.results).toBe(1);
  });

  it("표지 결과에 딸린 결제 확인 구매는 분자에 들지 않고 결과 없는 결제도 늘리지 않는다", () => {
    const results = [result("m1"), result("c1"), result("c2")];
    const purchases = [purchase("m1"), purchase("c1")];

    const counted = computeConversionExcludingMarked(results, purchases, PERIOD, new Set(["m1"]));

    expect(counted.conversion).toMatchObject({ results: 2, convertedResults: 1, orphanPaid: 0 });
  });

  it("처음부터 결과에 없는 결제는 표지와 무관하게 결과 없는 결제로 센다", () => {
    const counted = computeConversionExcludingMarked([result("c1")], [purchase("ghost")], PERIOD, new Set());

    expect(counted.conversion.orphanPaid).toBe(1);
  });

  it("결과 목록에 없는 표지 아이디는 뺀 수에 세지 않는다", () => {
    const counted = computeConversionExcludingMarked([result("c1")], [], PERIOD, new Set(["deleted"]));

    expect(counted.excludedMarked).toBe(0);
  });

  it("기간 밖에 만든 표지 결과는 뺀 수에 세지 않는다", () => {
    const outside = result("m1", new Date("2026-10-31T12:00:00+09:00"));

    const counted = computeConversionExcludingMarked([outside, result("c1")], [], PERIOD, new Set(["m1"]));

    expect(counted.excludedMarked).toBe(0);
  });

  it("표지 표가 비면 computeConversion 과 같은 값이고 뺀 수는 0 이다", () => {
    const results = [result("c1"), result("c2")];
    const purchases = [purchase("c1"), purchase("ghost")];

    const counted = computeConversionExcludingMarked(results, purchases, PERIOD, new Set());

    expect(counted.conversion).toEqual(computeConversion(results, purchases, PERIOD));
    expect(counted.excludedMarked).toBe(0);
  });
});

describe("computeYearlyRevisitExcludingMarked", () => {
  it("KST 2027 로 넘어간 시각에 만든 표지 결과는 뺀 수에 세지 않는다", () => {
    const results = [
      { id: "new-year", createdAt: new Date("2026-12-31T15:00:00Z") },
      { id: "last-sec", createdAt: new Date("2026-12-31T14:59:59Z") },
    ];

    const counted = computeYearlyRevisitExcludingMarked(results, [], new Set(["new-year", "last-sec"]));

    expect(counted.excludedMarked).toBe(1);
  });

  it("표지 결과의 열람 기록은 분자에 들지 않는다", () => {
    const results = [
      { id: "m1", createdAt: INSIDE },
      { id: "c1", createdAt: INSIDE },
    ];
    const rows = [viewed("m1", "2027-01-04"), viewed("c1", "2027-01-04")];

    const counted = computeYearlyRevisitExcludingMarked(results, rows, new Set(["m1"]));

    expect(counted.revisit).toMatchObject({ denominator: 1, numerator: 1 });
    expect(counted.excludedMarked).toBe(1);
  });
});

describe("표지 결과 수 출력", () => {
  it("전환 출력은 JSON 줄 바로 앞에 뺀 수 줄을 한 줄 끼우고 앞 줄은 기존 출력 그대로다", () => {
    const counted = computeConversionExcludingMarked([result("m1"), result("c1")], [], PERIOD, new Set(["m1"]));
    const base = formatConversion(counted.conversion);

    const lines = formatMarkedConversion(counted);

    expect(lines).toHaveLength(base.length + 1);
    expect(lines.slice(0, -2)).toEqual(base.slice(0, -1));
    expect(lines.at(-2)).toBe("뺀 표지 결과 수: 1");
    expect(JSON.parse(lines.at(-1) as string)).toEqual({ ...JSON.parse(base.at(-1) as string), excludedMarked: 1 });
  });

  it("해 단위 출력도 JSON 줄 바로 앞에 뺀 수 줄을 한 줄 끼우고 앞 줄은 기존 출력 그대로다", () => {
    const counted = computeYearlyRevisitExcludingMarked([{ id: "m1", createdAt: INSIDE }], [], new Set(["m1"]));
    const base = formatYearlyRevisit(counted.revisit, RAN_AT);

    const lines = formatMarkedYearlyRevisit(counted, RAN_AT);

    expect(lines.slice(0, -2)).toEqual(base.slice(0, -1));
    expect(lines.at(-2)).toBe("뺀 표지 결과 수: 1");
    expect(JSON.parse(lines.at(-1) as string)).toEqual({ ...JSON.parse(base.at(-1) as string), excludedMarked: 1 });
  });
});
