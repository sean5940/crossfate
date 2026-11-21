// @vitest-environment node
/**
 * 결과 수 인수 시험이다(TC-001).
 * 결과 수를 세는 스크립트 둘이 표지된 결과를 분모와 분자에서 빼고 뺀 수를 함께 내는지,
 * 표지 표가 비면 이 에픽 전과 같은 수가 나오는지 본다.
 */
import { describe, expect, it, vi } from "vitest";

import { d1Store } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { computeConversion } from "@/server/metrics/conversion";
import { createD1ConversionSource } from "@/server/metrics/conversion-source";
import { parsePeriod, ratePercent } from "@/server/metrics/period";
import { createD1ResultCreatedSource } from "@/server/metrics/result-created-source";
import {
  RESULT_COUNT_SCRIPTS,
  computeConversionExcludingMarked,
  computeYearlyRevisitExcludingMarked,
  formatMarkedConversion,
  formatMarkedYearlyRevisit,
} from "@/server/metrics/smoke-exclusion";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";

import { LUCK_DEEP_AMOUNT } from "../result-expectation-gap/ops-conversion-rows";
import { insertReading, tryJson } from "../scripts-smoke-mjs-db/support/shared";
import { RUN_A } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const PERIOD_START = "2026-11-02T00:00:00+09:00";
const PERIOD_END = "2026-11-09T00:00:00+09:00";
const HOUR_MS = 60 * 60 * 1000;
const MARKED_LINE = "뺀 표지 결과 수: 3";

type JsonLine = Record<string, unknown> | null;

const lastJson = (lines: readonly string[]): JsonLine => tryJson(lines.at(-1)) as JsonLine;

/** 결과 c01~c10 을 한 시간 간격으로 넣고 c08~c10 에 표지, c01·c10 에 결제 확인 luck-deep 구매를 단다. */
async function seedPeriod() {
  const db = sqliteD1();
  const first = new Date("2026-11-03T12:00:00+09:00").getTime();
  for (let n = 1; n <= 10; n += 1) {
    await insertReading(db, `c${String(n).padStart(2, "0")}`, new Date(first + (n - 1) * HOUR_MS));
  }
  const markers = createD1SmokeMarkerStore(db);
  await markers.addMarkers(["c08", "c09", "c10"], RUN_A, new Date("2026-11-03T23:00:00+09:00"));
  const store = d1Store(db);
  for (const targetId of ["c01", "c10"]) {
    await store.recordPurchase("luck-deep", targetId, `tx-${targetId}`, true, {
      amount: LUCK_DEEP_AMOUNT,
      paymentId: `pay-${targetId}`,
    });
  }
  return { db, markers };
}

describe("결과 수", () => {
  it("TC-scripts-smoke-mjs-db-i2-001 결과 수 스크립트 둘이 표지된 결과를 분모와 분자에서 빼고 뺀 수를 함께 낸다", async () => {
    expect(
      [...RESULT_COUNT_SCRIPTS],
      "결과 수 스크립트 목록이 둘이 아니다: 늘었다면 그 스크립트마다 결과 수 7·뺀 표지 결과 수 3 단언을 이 TC 에 더한다",
    ).toEqual(["conversion-rate", "yearly-revisit"]);

    const { db, markers } = await seedPeriod();
    const marked = await markers.listMarkedResultIds();
    expect([...marked].sort(), "표지된 결과 아이디").toEqual(["c08", "c09", "c10"]);

    const period = parsePeriod(PERIOD_START, PERIOD_END);
    const source = createD1ConversionSource(db);
    const personal = await source.listPersonalResults();
    const purchases = await source.listLuckDeepPurchases();
    const m = computeConversionExcludingMarked(personal, purchases, period, marked);
    expect(
      {
        results: m.conversion.results,
        convertedResults: m.conversion.convertedResults,
        ratePercent: m.conversion.ratePercent,
        orphanPaid: m.conversion.orphanPaid,
      },
      "전환 계산: 표지 결과를 뺀 결과 수·전환 수·비율·짝 없는 결제",
    ).toEqual({ results: 7, convertedResults: 1, ratePercent: ratePercent(1, 7), orphanPaid: 0 });
    expect(m.excludedMarked, "전환 계산에서 뺀 표지 결과 수").toBe(3);
    const conversionLines = formatMarkedConversion(m);
    expect(conversionLines.filter((line) => line.includes(MARKED_LINE)), "전환 출력의 뺀 수 줄").toHaveLength(1);
    expect(lastJson(conversionLines), "전환 출력의 마지막 JSON 줄").toMatchObject({
      results: 7,
      convertedResults: 1,
      excludedMarked: 3,
    });

    const results = await createD1ResultCreatedSource(db).listResultsCreated();
    const y = computeYearlyRevisitExcludingMarked(results, [], marked);
    expect(y.revisit.denominator, "해 단위 재열람 분모").toBe(7);
    expect(y.excludedMarked, "해 단위 재열람에서 뺀 표지 결과 수").toBe(3);
    const yearlyLines = formatMarkedYearlyRevisit(y, new Date("2026-11-15T21:00:00+09:00"));
    expect(yearlyLines.filter((line) => line.includes(MARKED_LINE)), "해 단위 출력의 뺀 수 줄").toHaveLength(1);
    expect(lastJson(yearlyLines)?.excludedMarked, "해 단위 출력의 마지막 JSON 줄").toBe(3);

    // 대조: 표지 표가 비면 이 에픽 전과 같은 수가 나온다.
    await db.prepare("delete from smoke_markers").run();
    const emptied = await markers.listMarkedResultIds();
    const all = computeConversionExcludingMarked(personal, purchases, period, emptied);
    expect(
      { results: all.conversion.results, convertedResults: all.conversion.convertedResults, excludedMarked: all.excludedMarked },
      "표지 표가 빈 전환 계산",
    ).toEqual({ results: 10, convertedResults: 2, excludedMarked: 0 });
    expect(all.conversion, "표지 표가 비면 computeConversion 과 같다").toEqual(computeConversion(personal, purchases, period));
    const allYearly = computeYearlyRevisitExcludingMarked(results, [], emptied);
    expect({ denominator: allYearly.revisit.denominator, excludedMarked: allYearly.excludedMarked }, "표지 표가 빈 해 단위").toEqual({
      denominator: 10,
      excludedMarked: 0,
    });
  });
});
