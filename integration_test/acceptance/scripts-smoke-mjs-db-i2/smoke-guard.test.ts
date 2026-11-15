// @vitest-environment node
/**
 * 연기 테스트 가드 인수 시험이다(TC-003).
 * 결과를 하나 만든 뒤 둘째 결과 만들기가 500 을 받으면 가드가 그 아이디와 중단 표시로 요약을 내고 1 로 끝나는지,
 * 흐름이 끝까지 간 대조 실행에는 중단 표시가 붙지 않는지 본다.
 * 실제 브라우저 흐름은 돌리지 않는다. 시험 `body` 가 결과 만들기 대역에 요청을 보낸다.
 */
import { describe, expect, it, vi } from "vitest";

import {
  type SmokeRunRecorder,
  formatSmokeRunStart,
  formatSmokeRunSummary,
  newSmokeRunId,
  runGuardedSmoke,
} from "../../../scripts/smoke-lib.mjs";

import { type CheckAnswer, markerCheckDouble } from "../scripts-smoke-mjs-db/support/marker-check-double";
import { tryJson } from "../scripts-smoke-mjs-db/support/shared";
import { TEST_SECRET } from "./support/shared";

vi.mock("server-only", () => ({}));

const BASE_URL = "https://smoke-target.test";
const NOW = new Date("2026-11-15T21:00:00+09:00");
const RUN_ID = newSmokeRunId(NOW, "a1b2c3");
const STARTED_AT = "2026-11-15T12:00:00.000Z";
const SMOKE_ID = "r-smoke-1";

type JsonLine = Record<string, unknown> | null;
type CreateDouble = ReturnType<typeof resultCreateDouble>;
type Body = (recorder: SmokeRunRecorder, create: CreateDouble) => Promise<0 | 1>;

/** 결과 만들기 대역이다. 첫 요청은 200 과 아이디를 답하고 둘째부터 500 을 답한다. */
function resultCreateDouble() {
  let requests = 0;
  return {
    async send(): Promise<{ status: number; id?: string }> {
      requests += 1;
      return requests === 1 ? { status: 200, id: SMOKE_ID } : { status: 500 };
    },
    count: () => requests,
  };
}

/** 결과를 만들고 응답의 아이디를 기록기에 넣는다. 500 이면 아이디 없이 상태만 돌려준다. */
async function createAndRecord(recorder: SmokeRunRecorder, create: CreateDouble): Promise<number> {
  const answer = await create.send();
  if (answer.id !== undefined) recorder.addResultId(answer.id);
  return answer.status;
}

/** 결과를 둘 만들려 하고 둘째 500 을 던져서 알리는 흐름이다. */
const throwingFlow: Body = async (recorder, create) => {
  await createAndRecord(recorder, create);
  if ((await createAndRecord(recorder, create)) !== 200) throw new Error("result create 500");
  return 0;
};

/** 결과를 둘 만들려 하고 둘째 500 을 실패로 기록한 채 1 을 돌려주는 흐름이다. */
const recordingFlow: Body = async (recorder, create) => {
  await createAndRecord(recorder, create);
  return (await createAndRecord(recorder, create)) === 200 ? 0 : 1;
};

/** 결과를 하나 만들고 0 으로 끝나는 흐름이다. */
const passingFlow: Body = async (recorder, create) => {
  await createAndRecord(recorder, create);
  return 0;
};

/** 결과 만들기 요청을 보내기 전에 던지는 흐름이다. */
const landingFailFlow: Body = async () => {
  throw new Error("landing failed");
};

async function runCase(answer: CheckAnswer, body: Body) {
  const create = resultCreateDouble();
  const check = markerCheckDouble({ baseUrl: BASE_URL, answer });
  const log: string[] = [];
  const logError: string[] = [];
  const res = await runGuardedSmoke({
    baseUrl: BASE_URL,
    token: TEST_SECRET,
    runId: RUN_ID,
    now: () => NOW,
    fetch: check.fetch,
    log: (line) => log.push(line),
    logError: (line) => logError.push(line),
    body: (recorder) => body(recorder, create),
  });
  return { res, log, logError, create, check };
}

type Case = Awaited<ReturnType<typeof runCase>>;

const summaryRecord = (c: Case): JsonLine => tryJson(c.log.at(-1)) as JsonLine;

/** 모든 경우가 같은 로그 틀을 지키는지 본다. 시작 줄과 요약 줄을 먼저 본다. */
function expectLogEnvelope(c: Case): void {
  const start = tryJson(c.log[0]) as JsonLine;
  expect(start?.kind, "log 첫 줄의 kind").toBe("smoke_run_start");
  expect(c.log[0], "log 첫 줄").toBe(formatSmokeRunStart({ runId: RUN_ID, baseUrl: BASE_URL, startedAt: NOW }));
  expect(start, "log 첫 줄의 JSON").toMatchObject({ runId: RUN_ID, baseUrl: BASE_URL, startedAt: STARTED_AT });
  const summary = summaryRecord(c);
  expect(summary?.kind, "log 마지막 줄의 kind").toBe("smoke_run_summary");
  expect(c.log.at(-1), "log 마지막 줄").toBe(formatSmokeRunSummary(c.res.summary));
  expect(summary?.runId, "log 마지막 줄의 실행 아이디").toBe(RUN_ID);
}

describe("연기 테스트 가드", () => {
  it("TC-scripts-smoke-mjs-db-i2-003 결과 하나를 만든 뒤 둘째 결과 만들기가 500 이면 연기 테스트 가드가 그 아이디와 중단 표시로 요약을 내고 1 로 끝난다", async () => {
    const abortedKeys = ["kind", "runId", "baseUrl", "resultIds", "unmarkedResultIds", "markerCheck", "aborted"];
    const completedKeys = ["kind", "runId", "baseUrl", "resultIds", "unmarkedResultIds", "markerCheck"];

    // (i)·(ii) 둘째 500 을 던지는 흐름과 실패로 기록하는 흐름은 같은 중단 요약을 낸다.
    const thrown = await runCase({ kind: "ok", unmarked: [] }, throwingFlow);
    expectLogEnvelope(thrown);
    const recorded = await runCase({ kind: "ok", unmarked: [] }, recordingFlow);
    expectLogEnvelope(recorded);
    for (const [c, reason] of [
      [thrown, "smoke_run_aborted reason=error error=Error: result create 500"],
      [recorded, "smoke_run_aborted reason=step_failed"],
    ] as const) {
      expect(c.res.exitCode, "중단 실행의 종료 코드").toBe(1);
      expect(c.res.aborted, "중단 실행의 반환 aborted").toBe(true);
      expect(c.res.summary, "중단 실행의 요약").toMatchObject({
        resultIds: [SMOKE_ID],
        aborted: true,
        markerCheck: "ok",
        unmarkedResultIds: [],
      });
      expect(Object.keys(summaryRecord(c) ?? {}), "중단 요약 줄의 키 순서").toEqual(abortedKeys);
      expect(c.check.requests, "확인 경로 요청 수").toHaveLength(1);
      expect(c.check.requests[0]?.body, "확인 요청의 본문").toMatchObject({ resultIds: [SMOKE_ID] });
      expect(c.res.requests, "반환 requests").toBe(1);
      expect(c.create.count(), "결과 만들기 대역이 받은 요청 수").toBe(2);
      expect(c.logError, "표준 오류 줄").toEqual([reason]);
    }
    expect(summaryRecord(thrown), "던진 흐름과 실패 기록 흐름의 요약 줄").toEqual(summaryRecord(recorded));

    // (iii) 흐름은 통과했고 확인 경로가 404 이면 중단 표시가 붙는다.
    const notFound = await runCase({ kind: "not-found" }, passingFlow);
    expectLogEnvelope(notFound);
    expect(notFound.res.exitCode, "(iii) 종료 코드").toBe(1);
    expect(notFound.res.aborted, "(iii) 반환 aborted").toBe(true);
    expect(notFound.res.summary.markerCheck, "(iii) 요약의 확인 결과").toBe("failed");
    expect(summaryRecord(notFound)?.aborted, "(iii) 요약 줄의 중단 표시").toBe(true);
    expect(notFound.logError, "(iii) 표준 오류 줄").toEqual(["smoke_run_aborted reason=marker_check_failed"]);

    // (iv) 흐름과 확인이 끝까지 갔고 표지 없는 아이디가 있으면 1 이지만 중단 표시는 없다.
    const leaked = await runCase({ kind: "ok", unmarked: [SMOKE_ID] }, passingFlow);
    expectLogEnvelope(leaked);
    expect(leaked.res.exitCode, "(iv) 종료 코드").toBe(1);
    expect(leaked.res.aborted, "(iv) 반환 aborted").toBe(false);
    expect("aborted" in leaked.res.summary, "(iv) 요약의 aborted 칸").toBe(false);
    expect(leaked.res.summary, "(iv) 요약").toMatchObject({ unmarkedResultIds: [SMOKE_ID], markerCheck: "ok" });
    expect(leaked.logError, "(iv) 표준 오류 줄").toEqual([]);

    // (v) 흐름과 확인이 끝까지 갔고 누락이 없으면 0 이고 요약은 1증분 꼴 여섯 칸이다.
    const clean = await runCase({ kind: "ok", unmarked: [] }, passingFlow);
    expectLogEnvelope(clean);
    expect(clean.res.exitCode, "(v) 종료 코드").toBe(0);
    expect(clean.res.aborted, "(v) 반환 aborted").toBe(false);
    expect(Object.keys(summaryRecord(clean) ?? {}), "(v) 요약 줄의 키").toEqual(completedKeys);
    expect(clean.logError, "(v) 표준 오류 줄").toEqual([]);

    // (vi) 결과 만들기 전에 던지면 아이디 없는 중단 요약을 내고 확인 요청은 나가지 않는다.
    const early = await runCase({ kind: "ok", unmarked: [] }, landingFailFlow);
    expectLogEnvelope(early);
    expect(early.res.exitCode, "(vi) 종료 코드").toBe(1);
    expect(early.res.aborted, "(vi) 반환 aborted").toBe(true);
    expect(early.res.summary, "(vi) 요약").toMatchObject({ resultIds: [], markerCheck: "skipped", aborted: true });
    expect(early.check.requests, "(vi) 확인 경로 요청").toHaveLength(0);
    expect(early.res.requests, "(vi) 반환 requests").toBe(0);
    expect(early.logError, "(vi) 표준 오류 줄").toEqual(["smoke_run_aborted reason=error error=Error: landing failed"]);
  });
});
