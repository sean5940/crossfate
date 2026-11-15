// @vitest-environment node
/**
 * 과거분 인수 시험이다(TC-006·007·008).
 * 후보가 배포 창 안이고 결제 확인 구매가 없으며 표지가 없는 결과만 담고 아무것도 쓰지 않는지,
 * 적용이 목록의 아이디에만 과거분 표지 행을 더하는지, 빼기가 과거분 표지 하나만 지우는지 본다.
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
  formatBackfillRemove,
  formatCandidateList,
  parseCandidateList,
  parseDeployTimes,
  removeBackfill,
  selectBackfillCandidates,
} from "@/server/metrics/smoke-backfill";
import { createD1SmokeMarkerStore } from "@/server/smoke-marker/smoke-marker-store";
import { countingD1 } from "@/test-support/smoke-marker";

import { LUCK_DEEP_AMOUNT } from "../result-expectation-gap/ops-conversion-rows";
import { insertReading, snapshot, tryJson } from "../scripts-smoke-mjs-db/support/shared";
import { callsWith, recordDbCalls } from "./support/db-calls";
import { RUN_A } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const T1 = "2026-11-05T10:00:00+09:00";
const T2 = "2026-11-06T15:00:00+09:00";
const PERIOD_START = "2026-11-01T00:00:00+09:00";
const PERIOD_END = "2026-11-10T00:00:00+09:00";
const MINUTE_MS = 60 * 1000;
const DEPLOY_TEXT = `# 운영 배포\n\n${T1}\n${T2}\n`;
const APPLY_NOW = new Date("2026-11-15T22:00:00+09:00");
const APPLY_RUN_ID = "backfill-20261115T130000Z";
const CANDIDATE_LIST = "# 과거분 후보\nw1\nw2\n";
const REMOVE_LIST = "# 뺄 표지\n\nw1\nm1\no1\nw1\n";

type JsonLine = Record<string, unknown> | null;

const at = (iso: string, plusMs: number) => new Date(new Date(iso).getTime() + plusMs);

/**
 * 결과 여섯과 결제 확인 구매 하나(w3)를 넣고 m1 에만 연기 테스트 표지를 단다.
 * w1·w2 는 배포 창 안, o1 은 창 끝 정각, o2 는 창 시작 1분 전이다.
 */
async function seedBackfillStore(db: ReturnType<typeof countingD1>): Promise<void> {
  await insertReading(db, "w1", at(T1, 5 * MINUTE_MS));
  await insertReading(db, "w2", at(T2, 29 * MINUTE_MS + 59_000));
  await insertReading(db, "w3", at(T1, 10 * MINUTE_MS));
  await insertReading(db, "o1", at(T1, 30 * MINUTE_MS));
  await insertReading(db, "o2", at(T1, -1 * MINUTE_MS));
  await insertReading(db, "m1", at(T2, 3 * MINUTE_MS));
  await createD1SmokeMarkerStore(db).addMarkers(["m1"], RUN_A, at(T2, 3 * MINUTE_MS));
  await d1Store(db).recordPurchase("luck-deep", "w3", "tx-w3", true, { amount: LUCK_DEEP_AMOUNT, paymentId: "pay-w3" });
}

describe("과거분", () => {
  it("TC-scripts-smoke-mjs-db-i2-006 과거분 후보는 배포 창 안이고 구매 없는 표지 없는 결과만 담고 수는 표지 뺀 결과로 세며 아무것도 쓰지 않는다", async () => {
    expect(DEPLOY_WINDOW_MS, "배포 창 길이").toBe(1_800_000);
    const db = countingD1(sqliteD1());
    await seedBackfillStore(db);
    const before = {
      readings: await snapshot(db, "readings"),
      purchases: await snapshot(db, "purchases"),
      markers: await snapshot(db, "smoke_markers"),
      writes: db.writeCalls(),
    };

    const deploys = parseDeployTimes(DEPLOY_TEXT);
    const c = selectBackfillCandidates(
      await createD1ResultCreatedSource(db).listResultsCreated(),
      await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(),
      await createD1SmokeMarkerStore(db).listMarkedResultIds(),
      deploys,
      parsePeriod(PERIOD_START, PERIOD_END),
    );
    expect(c.resultIds, "후보 아이디(만든 시각 순)").toEqual(["w1", "w2"]);
    expect(c.deployCount, "읽은 배포 시각 수").toBe(2);
    expect(c.unmarked, "표지 없는 결과와 배포 창 안팎(만든 시각 순)").toEqual([
      { resultId: "o2", window: "out" },
      { resultId: "w1", window: "in" },
      { resultId: "w3", window: "in" },
      { resultId: "o1", window: "out" },
      { resultId: "w2", window: "in" },
    ]);
    expect(c.unmarkedResults, "표지 없는 결과 수").toBe(5);
    expect(c.unmarkedInWindow, "표지 없는 결과 가운데 창 안의 수").toBe(3);
    expect(c.windowSharePercent, "창 안 비율").toBe(ratePercent(3, 5));

    const lines = formatBackfillCandidates(c);
    const jsonLines = lines.map((line) => tryJson(line) as JsonLine);
    expect(
      jsonLines.filter((line) => line?.record === "unmarked_result"),
      "결과마다 낸 unmarked_result 줄(m1 줄은 없다)",
    ).toEqual([
      { record: "unmarked_result", resultId: "o2", window: "out" },
      { record: "unmarked_result", resultId: "w1", window: "in" },
      { record: "unmarked_result", resultId: "w3", window: "in" },
      { record: "unmarked_result", resultId: "o1", window: "out" },
      { record: "unmarked_result", resultId: "w2", window: "in" },
    ]);
    expect(
      jsonLines.filter((line) => line?.record === "unmarked_result_summary"),
      "unmarked_result_summary 줄",
    ).toHaveLength(1);
    expect(jsonLines.at(-1), "마지막 줄").toMatchObject({
      record: "unmarked_result_summary",
      candidates: 2,
      unmarkedResults: 5,
      unmarkedInWindow: 3,
    });
    expect(parseCandidateList(formatCandidateList(c)), "후보 목록 글을 다시 읽은 아이디").toEqual(["w1", "w2"]);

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

  it("TC-scripts-smoke-mjs-db-i2-007 과거분 적용은 목록의 두 아이디에만 과거분 표지 행을 더하고 결과 표를 바꾸지 않는다", async () => {
    expect(BACKFILL_RUN_ID_PREFIX, "과거분 실행 아이디 접두").toBe("backfill-");
    const db = countingD1(sqliteD1());
    await seedBackfillStore(db);
    const before = {
      readings: await snapshot(db, "readings"),
      purchases: await snapshot(db, "purchases"),
      markers: await snapshot(db, "smoke_markers"),
    };

    const spy = recordDbCalls(db);
    const deps = { results: createD1ResultCreatedSource(spy.db), markers: createD1SmokeMarkerStore(spy.db) };
    spy.reset();
    const r1 = await applyBackfill(CANDIDATE_LIST, deps, APPLY_NOW);
    expect(
      { runId: r1.runId, listed: r1.listed, skippedMissing: r1.skippedMissing, added: r1.added },
      "적용 결과",
    ).toEqual({ runId: APPLY_RUN_ID, listed: 2, skippedMissing: 0, added: 2 });
    expect(backfillRunId(APPLY_NOW), "적용 시각으로 만든 과거분 실행 아이디").toBe(APPLY_RUN_ID);
    expect(r1.appliedAt.getTime(), "적용 시각").toBe(APPLY_NOW.getTime());
    expect(callsWith(spy.calls, "batch", "insert"), "insert 를 담은 batch 호출").toHaveLength(1);
    expect(callsWith(spy.calls, "run", "insert"), "insert 를 담은 run 호출").toHaveLength(0);
    expect(callsWith(spy.calls, "first", "insert"), "insert 를 담은 first 호출").toHaveLength(0);

    const after = await snapshot(db, "smoke_markers");
    const beforeIds = new Set(before.markers.map((row) => row.result_id));
    expect(after.length - before.markers.length, "표지 행이 늘어난 수").toBe(2);
    expect(
      after
        .filter((row) => !beforeIds.has(row.result_id))
        .map((row) => ({ resultId: row.result_id, runId: row.run_id, markedAt: new Date(String(row.marked_at)).getTime() })),
      "늘어난 표지 행",
    ).toEqual([
      { resultId: "w1", runId: APPLY_RUN_ID, markedAt: APPLY_NOW.getTime() },
      { resultId: "w2", runId: APPLY_RUN_ID, markedAt: APPLY_NOW.getTime() },
    ]);
    expect(
      after.find((row) => row.result_id === "m1"),
      "적용 전부터 있던 m1 표지 행",
    ).toEqual(before.markers.find((row) => row.result_id === "m1"));
    expect(
      { readings: await snapshot(db, "readings"), purchases: await snapshot(db, "purchases") },
      "적용 뒤 결과 표와 구매 표",
    ).toEqual({ readings: before.readings, purchases: before.purchases });
    expect((tryJson(formatBackfillApply(r1).at(-1)) as JsonLine)?.added, "적용 출력 마지막 JSON 줄의 added").toBe(2);
  });

  it("TC-scripts-smoke-mjs-db-i2-008 표지 빼기는 과거분 표지 하나만 지우고 연기 테스트 표지와 표지 없는 아이디는 건너뛴다", async () => {
    const db = countingD1(sqliteD1());
    await seedBackfillStore(db);
    const store = createD1SmokeMarkerStore(db);
    await applyBackfill(CANDIDATE_LIST, { results: createD1ResultCreatedSource(db), markers: store }, APPLY_NOW);
    const before = {
      readings: await snapshot(db, "readings"),
      purchases: await snapshot(db, "purchases"),
      markers: await snapshot(db, "smoke_markers"),
    };

    const spy = recordDbCalls(db);
    spy.reset();
    const x = await removeBackfill(REMOVE_LIST, createD1SmokeMarkerStore(spy.db));
    const out = formatBackfillRemove(x);
    expect(x, "빼기 결과").toEqual({
      listed: 3,
      removed: 1,
      removedResultIds: ["w1"],
      skippedSmokeRun: ["m1"],
      skippedUnmarked: ["o1"],
    });
    expect(callsWith(spy.calls, "batch", "delete"), "delete 를 담은 batch 호출").toHaveLength(1);
    expect(callsWith(spy.calls, "run", "delete"), "delete 를 담은 run 호출").toHaveLength(0);
    for (const verb of ["insert", "update"]) {
      for (const kind of ["batch", "run", "first"] as const) {
        expect(callsWith(spy.calls, kind, verb), `${verb} 를 담은 ${kind} 호출`).toHaveLength(0);
      }
    }

    const after = await snapshot(db, "smoke_markers");
    expect(
      after.map((row) => ({ resultId: row.result_id, runId: row.run_id })),
      "빼기 뒤 표지 행",
    ).toEqual([
      { resultId: "m1", runId: RUN_A },
      { resultId: "w2", runId: APPLY_RUN_ID },
    ]);
    expect(after, "남은 표지 행의 값은 빼기 전과 같다").toEqual(before.markers.filter((row) => row.result_id !== "w1"));
    expect(
      { readings: await snapshot(db, "readings"), purchases: await snapshot(db, "purchases") },
      "빼기 뒤 결과 표와 구매 표",
    ).toEqual({ readings: before.readings, purchases: before.purchases });

    const record = tryJson(out.at(-1)) as JsonLine;
    expect(Object.keys(record ?? {}).sort(), "빼기 출력 마지막 줄의 키").toEqual([
      "listed",
      "record",
      "removed",
      "removedResultIds",
      "skippedSmokeRun",
      "skippedUnmarked",
    ]);
    expect(record, "빼기 출력 마지막 줄").toEqual({ record: "smoke_marker_removed", ...x });

    // 따로 부른다. 연기 테스트 표지는 SQL 조건만으로도 지워지지 않는다. 빈 목록은 저장소를 부르지 않는다.
    await expect(store.removeBackfillMarkers(["m1"]), "연기 테스트 표지를 지우라고 부른 결과").resolves.toEqual({
      removed: [],
    });
    expect(
      (await snapshot(db, "smoke_markers")).find((row) => row.result_id === "m1"),
      "m1 행",
    ).toEqual(before.markers.find((row) => row.result_id === "m1"));
    const batch0 = db.batchCalls();
    const run0 = db.runCalls();
    await expect(store.removeBackfillMarkers([]), "빈 목록을 지우라고 부른 결과").resolves.toEqual({ removed: [] });
    expect({ batch: db.batchCalls() - batch0, run: db.runCalls() - run0 }, "빈 목록이 늘린 batch·run 호출 수").toEqual({
      batch: 0,
      run: 0,
    });
    await expect(store.listMarkers(["o1", "w2", "m1"]), "표지 조회(받은 순서와 표지 없는 o1 은 없음)").resolves.toEqual([
      { resultId: "w2", runId: APPLY_RUN_ID },
      { resultId: "m1", runId: RUN_A },
    ]);
  });
});
