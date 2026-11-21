// @vitest-environment node
/**
 * 과거분 인수 시험이다(TC-007·008).
 * 후보가 배포 창 안이고 결제 확인 구매가 없는 결과만 담으며 아무것도 쓰지 않는지,
 * 적용이 목록의 아이디에만 표지 행을 더하고 결과 표와 구매 표를 바꾸지 않는지 본다.
 */
import { describe, expect, it, vi } from "vitest";

import { d1Store } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { parsePeriod, ratePercent } from "@/server/metrics/period";
import { createD1ResultCreatedSource } from "@/server/metrics/result-created-source";
import {
  BACKFILL_RUN_ID_PREFIX,
  DEPLOY_WINDOW_MS,
  applyBackfill,
  backfillRunId,
  createD1SettledPurchaseTargetSource,
  formatBackfillApply,
  formatBackfillCandidates,
  formatCandidateList,
  parseCandidateList,
  parseDeployTimes,
  selectBackfillCandidates,
} from "@/server/metrics/smoke-backfill";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";
import { countingD1 } from "@/test-support/smoke-marker";

import { LUCK_DEEP_AMOUNT } from "../result-expectation-gap/ops-conversion-rows";
import { insertReading, snapshot, spyWrites, tryJson } from "./support/shared";

vi.setConfig({ testTimeout: 60_000 });

const T1 = "2026-11-05T10:00:00+09:00";
const T2 = "2026-11-06T15:00:00+09:00";
const MINUTE_MS = 60 * 1000;
const DEPLOY_TEXT = `# 운영 배포\n\n${T1}\n${T2}\n`;
const CANDIDATE_LIST = "# 과거분 후보\nw1\nw2\n";

type JsonLine = Record<string, unknown> | null;

const at = (iso: string, plusMs: number) => new Date(new Date(iso).getTime() + plusMs);

/** 결과 다섯과 결제 확인 구매 하나(w3)를 넣는다. 표지는 없다. */
async function seedBackfill(db: ReturnType<typeof countingD1>): Promise<void> {
  await insertReading(db, "w1", at(T1, 5 * MINUTE_MS));
  await insertReading(db, "w2", at(T2, 29 * MINUTE_MS + 59_000));
  await insertReading(db, "w3", at(T1, 10 * MINUTE_MS));
  await insertReading(db, "o1", at(T1, 30 * MINUTE_MS));
  await insertReading(db, "o2", at(T1, -1 * MINUTE_MS));
  await d1Store(db).recordPurchase("luck-deep", "w3", "tx-w3", true, { amount: LUCK_DEEP_AMOUNT, paymentId: "pay-w3" });
}

describe("과거분", () => {
  it("TC-scripts-smoke-mjs-db-007 과거분 후보는 배포 창 안이고 결제 확인 구매가 없는 결과만 담고 아무것도 쓰지 않는다", async () => {
    expect(DEPLOY_WINDOW_MS, "배포 창 길이").toBe(1_800_000);
    const db = countingD1(sqliteD1());
    await seedBackfill(db);
    const before = {
      readings: await snapshot(db, "readings"),
      purchases: await snapshot(db, "purchases"),
      markers: await snapshot(db, "smoke_markers"),
      writes: db.writeCalls(),
    };

    const deploys = parseDeployTimes(DEPLOY_TEXT);
    expect(
      deploys.map((deploy) => deploy.getTime()),
      "배포 파일에서 읽은 시각",
    ).toEqual([new Date(T1).getTime(), new Date(T2).getTime()]);

    const candidates = selectBackfillCandidates(
      await createD1ResultCreatedSource(db).listResultsCreated(),
      await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(),
      await createD1SmokeMarkerStore(db).listMarkedResultIds(),
      deploys,
      parsePeriod("2026-11-01T00:00:00+09:00", "2026-11-10T00:00:00+09:00"),
    );
    expect(candidates.resultIds, "후보 아이디(만든 시각 순)").toEqual(["w1", "w2"]);
    expect(candidates.deployCount, "읽은 배포 시각 수").toBe(2);
    expect(candidates.unmarked, "표지 없는 결과와 배포 창 안팎(만든 시각 순)").toEqual([
      { resultId: "o2", window: "out" },
      { resultId: "w1", window: "in" },
      { resultId: "w3", window: "in" },
      { resultId: "o1", window: "out" },
      { resultId: "w2", window: "in" },
    ]);
    expect(candidates.unmarkedResults, "표지 없는 결과 수").toBe(5);
    expect(candidates.unmarkedInWindow, "표지 없는 결과 가운데 창 안의 수").toBe(3);
    expect(candidates.windowSharePercent, "창 안 비율").toBe(ratePercent(3, 5));

    const jsonLines = formatBackfillCandidates(candidates).map((line) => tryJson(line) as JsonLine);
    expect(
      jsonLines.filter((line) => line?.record === "unmarked_result"),
      "결과마다 낸 unmarked_result 줄",
    ).toEqual(candidates.unmarked.map((entry) => ({ record: "unmarked_result", ...entry })));
    expect(
      jsonLines.filter((line) => line?.record === "unmarked_result_summary").length,
      "unmarked_result_summary 줄 수",
    ).toBe(1);
    expect(jsonLines.at(-1), "마지막 줄").toMatchObject({
      record: "unmarked_result_summary",
      candidates: 2,
      unmarkedResults: 5,
      unmarkedInWindow: 3,
    });
    expect(parseCandidateList(formatCandidateList(candidates)), "후보 목록 글을 다시 읽은 아이디").toEqual(["w1", "w2"]);

    expect(
      {
        readings: await snapshot(db, "readings"),
        purchases: await snapshot(db, "purchases"),
        markers: await snapshot(db, "smoke_markers"),
        writes: db.writeCalls(),
      },
      "후보를 낸 뒤 세 표의 행과 쓰기 호출 수",
    ).toEqual(before);
    expect(() => parseDeployTimes(`# 운영 배포\n\n2026-11-05T10:00:00\n${T2}\n`), "오프셋 없는 배포 시각").toThrow();
  });

  it("TC-scripts-smoke-mjs-db-008 과거분 적용은 목록의 두 아이디에만 표지 행을 더하고 결과 표를 바꾸지 않는다", async () => {
    expect(BACKFILL_RUN_ID_PREFIX, "과거분 실행 아이디 접두").toBe("backfill-");
    const now = new Date("2026-11-14T22:00:00+09:00");
    const runId = backfillRunId(now);
    expect(runId, "과거분 실행 아이디").toBe("backfill-20261114T130000Z");
    expect(runId, "과거분 실행 아이디 꼴").toMatch(/^backfill-\d{8}T\d{6}Z$/);

    const db = countingD1(sqliteD1());
    await seedBackfill(db);
    const spy = spyWrites(db);
    const deps = { results: createD1ResultCreatedSource(spy.db), markers: createD1SmokeMarkerStore(spy.db) };
    const before = { readings: await snapshot(db, "readings"), purchases: await snapshot(db, "purchases") };
    const batch0 = db.batchCalls();

    const r1 = await applyBackfill(CANDIDATE_LIST, deps, now);
    expect(
      { runId: r1.runId, appliedAt: r1.appliedAt.getTime(), listed: r1.listed, skippedMissing: r1.skippedMissing, added: r1.added },
      "첫 적용 결과",
    ).toEqual({ runId, appliedAt: now.getTime(), listed: 2, skippedMissing: 0, added: 2 });
    expect(db.batchCalls() - batch0, "첫 적용의 batch 호출 수").toBe(1);

    const markerRows = (await snapshot(db, "smoke_markers")).map((row) => ({
      resultId: row.result_id,
      runId: row.run_id,
      markedAt: new Date(String(row.marked_at)).getTime(),
    }));
    expect(markerRows, "표지 행(w3·o1·o2 는 없다)").toEqual([
      { resultId: "w1", runId, markedAt: now.getTime() },
      { resultId: "w2", runId, markedAt: now.getTime() },
    ]);
    expect(
      { readings: await snapshot(db, "readings"), purchases: await snapshot(db, "purchases") },
      "적용 뒤 결과 표와 구매 표",
    ).toEqual(before);
    expect(spy.writesTo("readings"), "결과 표에 닿은 쓰기 문장").toEqual([]);
    expect(spy.writesTo("purchases"), "구매 표에 닿은 쓰기 문장").toEqual([]);
    expect((tryJson(formatBackfillApply(r1).at(-1)) as JsonLine)?.added, "적용 출력 마지막 JSON 줄의 added").toBe(2);

    const r2 = await applyBackfill(CANDIDATE_LIST, deps, now);
    expect(r2.added, "같은 목록을 한 번 더 적용한 added").toBe(0);
    expect((await snapshot(db, "smoke_markers")).length, "두 번 적용한 뒤 표지 행 수").toBe(2);

    const fresh = countingD1(sqliteD1());
    await seedBackfill(fresh);
    const withGone = await applyBackfill(
      `${CANDIDATE_LIST}r-gone\n`,
      { results: createD1ResultCreatedSource(fresh), markers: createD1SmokeMarkerStore(fresh) },
      now,
    );
    expect(
      { listed: withGone.listed, skippedMissing: withGone.skippedMissing, added: withGone.added },
      "결과 표에 없는 아이디가 섞인 목록",
    ).toEqual({ listed: 3, skippedMissing: 1, added: 2 });
    expect(
      (await snapshot(fresh, "smoke_markers")).some((row) => row.result_id === "r-gone"),
      "없는 결과의 표지 행",
    ).toBe(false);
  });
});
