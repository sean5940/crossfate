// @vitest-environment node
/**
 * 표지 쓰기 인수 시험이다(TC-001·002).
 * 결과 행을 쓰는 호출부가 맞는 토큰을 받으면 결과와 표지를 한 batch 로 쓰고,
 * 토큰이 없거나 틀리거나 시크릿이 없으면 지금과 같은 SQL 을 내는지 본다.
 * 도움 모듈이 모듈 대체와 모듈 캐시 비우기를 직접 하므로 이 파일은 server-only·next·@/lib/db 를 대체하지 않는다.
 */
import { inspect } from "node:util";

import { describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { SMOKE_MARKER_MIN_SECRET_LENGTH, SMOKE_RUN_HEADER } from "@/server/smoke-marker/marker";
import { RESULT_ROW_WRITERS } from "@/server/smoke-marker/result-row-writers";
import { createD1ResultCreatedSource } from "@/server/metrics/result-created-source";
import { countingD1 } from "@/test-support/smoke-marker";

import { RUN_A, SHORT_SECRET, TEST_SECRET, markerHeaders, observeRequest } from "./support/shared";

vi.setConfig({ testTimeout: 60_000 });

const freshDb = () => countingD1(sqliteD1());

/** console 로 나간 글을 모은다. 끝에서 반드시 되돌린다. */
async function collectLogs(run: () => Promise<void>): Promise<string[]> {
  const logs: string[] = [];
  const spies = (["log", "warn", "error"] as const).map((method) =>
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      logs.push(args.map((arg) => (typeof arg === "string" ? arg : inspect(arg))).join(" "));
    }),
  );
  try {
    await run();
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
  return logs;
}

describe("표지 쓰기", () => {
  it("TC-scripts-smoke-mjs-db-001 맞는 토큰 요청은 개인 결과 행 하나와 표지 행 하나를 한 batch 호출로 쓴다", async () => {
    expect(RESULT_ROW_WRITERS.length, "결과 행을 쓰는 호출부 목록이 비어 있다").toBeGreaterThan(0);

    for (const writer of RESULT_ROW_WRITERS) {
      const db = freshDb();
      const observed = await observeRequest(db, {
        secret: TEST_SECRET,
        headers: markerHeaders(TEST_SECRET, RUN_A),
        writer,
      });

      expect(observed.resultId, `${writer}: 결과 아이디`).not.toBeNull();
      expect(observed.readingsAdded, `${writer}: 늘어난 결과 행 수`).toBe(1);
      const stored = await db.prepare("select id from readings where id = ?").bind(observed.resultId).first<{ id: string }>();
      expect(stored?.id, `${writer}: 그 아이디의 결과 행`).toBe(observed.resultId);
      expect(observed.markersAdded, `${writer}: 늘어난 표지 행 수`).toBe(1);

      const marker = observed.markerRows[0];
      expect(marker?.result_id, `${writer}: 표지 행의 결과 아이디`).toBe(observed.resultId);
      expect(marker?.run_id, `${writer}: 표지 행의 실행 아이디`).toBe(RUN_A);
      const created = (await createD1ResultCreatedSource(db).listResultsCreated()).find((row) => row.id === observed.resultId);
      expect(new Date(marker?.marked_at ?? "").getTime(), `${writer}: 표지 시각과 결과 만든 시각`).toBe(created?.createdAt.getTime());
      expect(observed.batchAdded, `${writer}: 결과 insert 와 표지 insert 가 한 batch 인지`).toBe(1);
    }

    // 대조: 표지 표가 없으면 표지 insert 가 실패하고 같은 batch 의 결과 insert 도 되돌려져야 한다.
    const contrast = freshDb();
    await contrast.prepare("drop table smoke_markers").run();
    const failed = await observeRequest(contrast, {
      secret: TEST_SECRET,
      headers: markerHeaders(TEST_SECRET, RUN_A),
      writer: RESULT_ROW_WRITERS[0],
    });
    expect(failed.readingsAdded, "표지 표 없는 대조에서 결과 행이 남음: ADR-0031 2.1 의 같은 batch 결정 위반").toBe(0);
    // 결과 행 0 이 표지 insert 실패 때문인지 가르려고 결과 아이디도 본다. 쓰기가 실패했으면 결과 아이디를 돌려주지 않는다.
    expect(failed.resultId, "표지 표 없는 대조의 결과 아이디").toBeNull();
  });

  it("TC-scripts-smoke-mjs-db-002 토큰이 없거나 틀리거나 시크릿이 없으면 결과는 생기고 표지 행은 0 이며 응답과 SQL 이 헤더 없는 요청과 같다", async () => {
    expect(SMOKE_MARKER_MIN_SECRET_LENGTH).toBe(32);
    expect(TEST_SECRET.length).toBeGreaterThanOrEqual(32);
    expect(SHORT_SECRET.length).toBeLessThan(32);

    const writer = RESULT_ROW_WRITERS[0];
    const wrongToken = TEST_SECRET.slice(0, -1) + "0";
    const request = (secret: string | null, headers: Record<string, string>) => observeRequest(freshDb(), { secret, headers, writer });

    const logs = await collectLogs(async () => {
      const baseline = await request(TEST_SECRET, {});
      const cases = {
        "(가) 실행 아이디만 있다": await request(TEST_SECRET, { [SMOKE_RUN_HEADER]: RUN_A }),
        "(나) 토큰 마지막 글자가 다르다": await request(TEST_SECRET, markerHeaders(wrongToken, RUN_A)),
        "(다) 시크릿이 없다": await request(null, markerHeaders(TEST_SECRET, RUN_A)),
        "(라) 시크릿이 32자보다 짧다": await request(SHORT_SECRET, markerHeaders(SHORT_SECRET, RUN_A)),
      };

      for (const [name, observed] of Object.entries(cases)) {
        expect(observed.status, `${name}: 응답 상태`).toBe(baseline.status);
        expect(observed.resultId, `${name}: 결과 아이디`).not.toBeNull();
        expect(observed.readingsAdded, `${name}: 늘어난 결과 행 수`).toBe(1);
        expect(observed.markersAdded, `${name}: 늘어난 표지 행 수`).toBe(0);
        expect(observed.batchAdded, `${name}: batch 호출 수`).toBe(baseline.batchAdded);
        expect(observed.runAdded, `${name}: run 호출 수`).toBe(baseline.runAdded);
      }
    });
    for (const secretText of [TEST_SECRET, SHORT_SECRET, wrongToken]) {
      expect(
        logs.some((line) => line.includes(secretText)),
        `서버 로그에 비밀 값이 남았다: ${secretText.length}자`,
      ).toBe(false);
    }

    // 양성 대조: 표가 있고 호출부가 표지를 넘기면 표지 행이 생긴다. 이 대조가 없으면 위 단언은 표지를 아예 안 쓰는 구현도 통과한다.
    const positive = await request(TEST_SECRET, markerHeaders(TEST_SECRET, RUN_A));
    expect(positive.markersAdded, "(+) 맞는 토큰의 표지 행 수").toBe(1);
  });
});
