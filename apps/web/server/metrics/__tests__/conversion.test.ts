import { describe, expect, it } from "vitest";

import { computeConversion, formatConversion } from "@/server/metrics/conversion";
import type { LuckDeepPurchaseRow, PersonalResultRow } from "@/server/metrics/conversion-source";
import { parsePeriod } from "@/server/metrics/period";

const period = parsePeriod("2026-11-02T00:00:00+09:00", "2026-11-09T00:00:00+09:00");
const IN = "2026-11-03T12:00:00+09:00";
const BEFORE = "2026-10-01T12:00:00+09:00";

function result(id: string, createdAt = IN): PersonalResultRow {
  return { id, createdAt: new Date(createdAt) };
}

// 결제 확인되고 환불되지 않은 정가 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(id: string, targetId: string, overrides: Partial<LuckDeepPurchaseRow> = {}): LuckDeepPurchaseRow {
  return { id, targetId, settled: true, refundedAt: null, amount: 5000, currency: "KRW", ...overrides };
}

describe("computeConversion", () => {
  it("한 결과에 결제 확인된 구매가 둘이어도 결제 확인된 결과는 하나로 센다", () => {
    const conversion = computeConversion([result("c1")], [purchase("p1", "c1"), purchase("p2", "c1")], period);
    expect({ results: conversion.results, convertedResults: conversion.convertedResults, ratePercent: conversion.ratePercent }).toEqual({
      results: 1,
      convertedResults: 1,
      ratePercent: 100,
    });
  });

  it("결제 확인 전이거나 환불됐거나 테스트 결제인 구매는 결제 확인된 결과로 세지 않는다", () => {
    const conversion = computeConversion(
      [result("c1"), result("c2"), result("c3"), result("c4")],
      [
        purchase("p1", "c1", { settled: false }),
        purchase("p2", "c2", { refundedAt: new Date(IN) }),
        purchase("p3", "c3", { amount: 1000 }),
        purchase("p4", "c4"),
      ],
      period,
    );
    expect(conversion.convertedResults).toBe(1);
    expect(conversion.ratePercent).toBe(25);
  });

  it("기간 밖에 만든 결과는 결과 수와 결제 확인된 결과 수에 넣지 않는다", () => {
    const conversion = computeConversion([result("c1"), result("old", BEFORE)], [purchase("p1", "old")], period);
    expect({ results: conversion.results, convertedResults: conversion.convertedResults, orphanPaid: conversion.orphanPaid }).toEqual({
      results: 1,
      convertedResults: 0,
      orphanPaid: 0,
    });
  });

  it("전체 결과에 없는 결과를 가리키는 결제 확인 구매는 구매 수만큼 결과가 없는 결제로 센다", () => {
    const conversion = computeConversion([], [purchase("p1", "gone"), purchase("p2", "gone")], period);
    expect({ results: conversion.results, ratePercent: conversion.ratePercent, orphanPaid: conversion.orphanPaid }).toEqual({
      results: 0,
      ratePercent: null,
      orphanPaid: 2,
    });
  });
});

describe("formatConversion", () => {
  it("결과가 없으면 비율 줄에 계산 불가를 쓰고 끝 줄에 JSON 을 쓴다", () => {
    const lines = formatConversion(computeConversion([], [], period));
    expect(lines[0]).toBe("기간 2026-11-02T00:00:00+09:00 ~ 2026-11-09T00:00:00+09:00 (끝 제외)");
    expect(lines).toContain("전환 비율 계산 불가");
    expect(JSON.parse(lines[lines.length - 1] ?? "")).toEqual({
      from: "2026-11-02T00:00:00+09:00",
      to: "2026-11-09T00:00:00+09:00",
      results: 0,
      convertedResults: 0,
      ratePercent: null,
      orphanPaid: 0,
    });
  });
});
