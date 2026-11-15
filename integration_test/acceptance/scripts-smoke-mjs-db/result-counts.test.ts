// @vitest-environment node
/**
 * 결과 수 인수 시험이다(TC-005·006).
 * 결과 수를 세는 스크립트 둘이 표지된 결과를 빼고 뺀 수를 함께 내는지,
 * 표지 점검이 연기 테스트의 실행 요약에서 표지 없는 결과만 세는지 본다.
 * 연기 테스트가 쓰는 요약 줄(`scripts/smoke-lib.mjs`)을 점검 모듈이 그대로 읽는지도 이 파일이 드러낸다.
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
import {
  type SmokeRunSummary,
  checkSmokeRun,
  formatSmokeRunCheck,
  parseSmokeRunSummary,
} from "@/server/metrics/smoke-run-check";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";

import { formatSmokeRunSummary } from "../../../scripts/smoke-lib.mjs";

import { LUCK_DEEP_AMOUNT } from "../result-expectation-gap/ops-conversion-rows";
import { RUN_A, insertReading, tryJson } from "./support/shared";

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

describe("결과 수와 점검", () => {
  it("TC-scripts-smoke-mjs-db-005 결과 수 스크립트 둘이 표지된 결과를 분모와 분자에서 빼고 뺀 수를 함께 낸다", async () => {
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
      "전환 대조: 표지 결과를 뺀 결과 수·전환 수·비율·짝 없는 결제",
    ).toEqual({ results: 7, convertedResults: 1, ratePercent: ratePercent(1, 7), orphanPaid: 0 });
    expect(m.excludedMarked, "전환 대조에서 뺀 표지 결과 수").toBe(3);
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
    const yearlyLines = formatMarkedYearlyRevisit(y, new Date("2026-11-14T21:00:00+09:00"));
    expect(yearlyLines.filter((line) => line.includes(MARKED_LINE)), "해 단위 출력의 뺀 수 줄").toHaveLength(1);
    expect(lastJson(yearlyLines)?.excludedMarked, "해 단위 출력의 마지막 JSON 줄").toBe(3);

    // 대조: 표지 표가 비면 이 에픽 전과 같은 수가 나온다.
    await db.prepare("delete from smoke_markers").run();
    const emptied = await markers.listMarkedResultIds();
    const all = computeConversionExcludingMarked(personal, purchases, period, emptied);
    expect(
      { results: all.conversion.results, convertedResults: all.conversion.convertedResults, excludedMarked: all.excludedMarked },
      "표지 표가 빈 전환 대조",
    ).toEqual({ results: 10, convertedResults: 2, excludedMarked: 0 });
    expect(all.conversion, "표지 표가 비면 computeConversion 과 같다").toEqual(computeConversion(personal, purchases, period));
    const allYearly = computeYearlyRevisitExcludingMarked(results, [], emptied);
    expect({ denominator: allYearly.revisit.denominator, excludedMarked: allYearly.excludedMarked }, "표지 표가 빈 해 단위").toEqual({
      denominator: 10,
      excludedMarked: 0,
    });
  });

  it("TC-scripts-smoke-mjs-db-006 표지 점검은 실행 요약에서 결과 표에 있고 표지 없는 아이디만 센다", async () => {
    const db = sqliteD1();
    const now = new Date("2026-11-14T21:00:00+09:00");
    await insertReading(db, "r-a", now);
    await insertReading(db, "r-b", now);
    const markers = createD1SmokeMarkerStore(db);
    await markers.addMarkers(["r-a"], RUN_A, now);

    const summaryLine = formatSmokeRunSummary({
      kind: "smoke_run_summary",
      runId: RUN_A,
      baseUrl: "https://smoke-target.test",
      resultIds: ["r-a", "r-b", "r-x"],
      unmarkedResultIds: null,
      markerCheck: "failed",
    });
    const text = ["[1] 랜딩 통과", "[2] 결과 화면 통과", summaryLine].join("\n");

    const existing = new Set((await createD1ResultCreatedSource(db).listResultsCreated()).map((row) => row.id));
    const marked = await markers.listMarkedResultIds();
    const r = checkSmokeRun(parseSmokeRunSummary(text), existing, marked);
    expect(r.unmarked, "표지 없이 남은 결과 수").toBe(1);
    expect(r, "점검 결과").toEqual({
      mode: "summary",
      aborted: false,
      window: null,
      runId: RUN_A,
      checked: 3,
      missingFromResults: 1,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
      leak: "1_2",
    });

    const record = lastJson(formatSmokeRunCheck(r, new Date("2026-11-14T21:30:00+09:00")));
    expect(record, "점검 출력의 마지막 JSON 줄").toEqual({
      record: "smoke_run_checked",
      mode: "summary",
      aborted: false,
      window: null,
      runId: RUN_A,
      checked: 3,
      missingFromResults: 1,
      unmarked: 1,
      unmarkedResultIds: ["r-b"],
      leak: "1_2",
    });
    expect(Object.keys(record ?? {}), "점검 기록의 키 수").toHaveLength(10);

    // 표지 없는 아이디가 0·2·3 개인 합성 요약이 새는 정도 세 칸으로 갈린다.
    const leakOf = (ids: string[], markedIds: string[]) => {
      const summary: SmokeRunSummary = {
        kind: "smoke_run_summary",
        runId: RUN_A,
        baseUrl: "https://smoke-target.test",
        resultIds: ids,
        unmarkedResultIds: null,
        markerCheck: "failed",
      };
      return checkSmokeRun(summary, new Set(ids), new Set(markedIds)).leak;
    };
    expect(
      [leakOf(["x1", "x2"], ["x1", "x2"]), leakOf(["x1", "x2"], []), leakOf(["x1", "x2", "x3"], [])],
      "표지 없는 아이디 0·2·3 개의 새는 정도",
    ).toEqual(["none", "1_2", "3_or_more"]);

    expect(() => parseSmokeRunSummary("[1] 랜딩 통과\n요약 줄 없음"), "요약 줄이 없는 글").toThrow();
    expect(
      () => parseSmokeRunSummary('{"kind":"smoke_run_summary","runId":"x"'),
      "요약 줄의 JSON 이 깨진 글",
    ).toThrow();
  });
});
