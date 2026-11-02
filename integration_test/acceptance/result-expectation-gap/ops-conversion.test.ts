// @vitest-environment node
/**
 * TC-result-expectation-gap-020: 전환 대조 쿼리가 결제 확인된 luck-deep 구매만 센다.
 * TC-result-expectation-gap-021: 한 결과에 결제 확인 구매가 둘이어도 결과 하나로 센다.
 *
 * 020 은 `sqliteD1()` 에 픽스처(ops-conversion-rows.ts)를 넣고, 021 은 행을 바로 만들어 순수 함수에 넘긴다.
 * 020 의 선행 단언은 "테스트 결제 기준값(`TEST_PAYMENT_MAX_AMOUNT.KRW`)이 999 이고 실판매가가 그보다 크다" 다.
 * 실판매가 1000 은 실구매로, 999 이하 원화 구매는 테스트 결제로 가린다.
 */

import { expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { computeConversion, formatConversion } from "@/server/metrics/conversion";
import { createD1ConversionSource } from "@/server/metrics/conversion-source";
import type { LuckDeepPurchaseRow, PersonalResultRow } from "@/server/metrics/conversion-source";
import { parsePeriod } from "@/server/metrics/period";
import { isTestPayment, TEST_PAYMENT_MAX_AMOUNT } from "@/server/metrics/test-payment";

import { settle } from "../open-to-unlock/support/assert-helpers";

import { LUCK_DEEP_AMOUNT, PERIOD_FROM, PERIOD_TO, seedConversionFixture } from "./ops-conversion-rows";

vi.setConfig({ testTimeout: 60_000 });

it("TC-result-expectation-gap-020 전환 대조 쿼리가 결제 확인된 luck-deep 구매만 센다", async () => {
  expect(TEST_PAYMENT_MAX_AMOUNT.KRW, "테스트 결제 기준값(원화)").toBe(999);
  expect(LUCK_DEEP_AMOUNT, "luck-deep 실판매가는 테스트 결제 기준값보다 크다").toBeGreaterThan(TEST_PAYMENT_MAX_AMOUNT.KRW ?? 999);

  const db = sqliteD1();
  await seedConversionFixture(db, 0);
  const source = createD1ConversionSource(db);
  const results = await source.listPersonalResults();
  const purchases = await source.listLuckDeepPurchases();

  const conversion = computeConversion(results, purchases, parsePeriod(PERIOD_FROM, PERIOD_TO));
  expect(
    { results: conversion.results, convertedResults: conversion.convertedResults, ratePercent: conversion.ratePercent, orphanPaid: conversion.orphanPaid },
    "전환 대조 값",
  ).toEqual({ results: 10, convertedResults: 2, ratePercent: 20, orphanPaid: 0 });

  const lines = formatConversion(conversion);
  expect(lines.length, "출력 줄 수").toBeGreaterThan(0);
  const parsed = await settle(async () => JSON.parse(lines[lines.length - 1] ?? "") as unknown);
  expect(parsed.ok, "마지막 줄이 JSON").toBe(true);
  expect(parsed.ok && parsed.value, "마지막 줄 JSON 값").toMatchObject({ results: 10, convertedResults: 2, ratePercent: 20, orphanPaid: 0 });

  expect(
    [
      isTestPayment({ amount: 999, currency: "KRW" }),
      isTestPayment({ amount: 1000, currency: "KRW" }),
      isTestPayment({ amount: LUCK_DEEP_AMOUNT, currency: "KRW" }),
      isTestPayment({ amount: 100, currency: "USD" }),
    ],
    "isTestPayment 네 호출",
  ).toEqual([true, false, false, false]);

  const targets = purchases.map((purchase) => purchase.targetId);
  expect(targets, "거르기는 함수 안에서 일어나므로 c03·c04·c05 행도 읽힌다").toEqual(expect.arrayContaining(["c03", "c04", "c05"]));
});

it("TC-result-expectation-gap-021 한 결과에 결제 확인 구매가 둘이어도 결과 하나로 센다", () => {
  const period = parsePeriod(PERIOD_FROM, PERIOD_TO);
  const row: PersonalResultRow = { id: "c01", createdAt: new Date("2026-11-03T12:00:00+09:00") };
  const purchase = (id: string): LuckDeepPurchaseRow => ({
    id,
    targetId: "c01",
    settled: true,
    refundedAt: null,
    amount: LUCK_DEEP_AMOUNT,
    currency: "KRW",
  });
  const pair = [purchase("p1"), purchase("p2")];

  const withResult = computeConversion([row], pair, period);
  expect(
    { results: withResult.results, convertedResults: withResult.convertedResults, ratePercent: withResult.ratePercent },
    "결과 행이 있을 때",
  ).toEqual({ results: 1, convertedResults: 1, ratePercent: 100 });

  const withoutResult = computeConversion([], pair, period);
  expect(
    { results: withoutResult.results, ratePercent: withoutResult.ratePercent, orphanPaid: withoutResult.orphanPaid },
    "결과 행이 없을 때",
  ).toEqual({ results: 0, ratePercent: null, orphanPaid: 2 });
});
