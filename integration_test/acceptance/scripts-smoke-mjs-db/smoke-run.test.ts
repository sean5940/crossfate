// @vitest-environment node
/**
 * 연기 테스트 인수 시험이다(TC-003·004).
 * 결과 하나가 표지 없이 남으면 실행 요약을 내고 0 이 아닌 코드로 끝나는지,
 * 표지 토큰 없이 원격 주소를 대상으로 하면 요청 없이 멈추는지 본다.
 * 연기 테스트 라이브러리는 저장소 뿌리 파일을 그대로 import 하고 CLI 는 브라우저를 띄우기 전에 멈추는 경우만 띄운다.
 */
import { spawnSync } from "node:child_process";

import { describe, expect, it, vi } from "vitest";

import { SMOKE_RUN_HEADER, SMOKE_RUN_ID_PATTERN, SMOKE_TOKEN_HEADER } from "@/server/smoke-marker/marker";

import {
  finishSmokeRun,
  formatSmokeRunSummary,
  guardSmokeTarget,
  isLocalDevTarget,
  newSmokeRunId,
  resultIdFromUrl,
  smokeBrowserContextOptions,
  smokeMarkerHeaders,
} from "../../../scripts/smoke-lib.mjs";

import { type CheckAnswer, markerCheckDouble, rejectingFetch } from "./support/marker-check-double";
import { TEST_SECRET, repoRoot, tryJson } from "./support/shared";

vi.setConfig({ testTimeout: 180_000 });

const BASE_URL = "https://smoke-target.test";
// 모듈 최상위에서 부르면 구현이 던질 때 두 TC 가 수집 오류로 함께 사라진다. 그래서 시험 안에서 부른다.
const smokeRunId = () => newSmokeRunId(new Date("2026-11-14T21:00:00+09:00"), "a1b2c3");
const URL_1 = `${BASE_URL}/result/r-smoke-1`;
const URL_2 = `${BASE_URL}/en/result/r-smoke-2?from=birth#top`;
const ALL_IDS = ["r-smoke-1", "r-smoke-2"];

describe("연기 테스트", () => {
  it("TC-scripts-smoke-mjs-db-003 결과 하나가 표지 없이 남으면 연기 테스트가 실행 요약을 내고 0 이 아닌 코드로 끝난다", async () => {
    expect([URL_1, URL_2, `${BASE_URL}/birth`].map(resultIdFromUrl)).toEqual(["r-smoke-1", "r-smoke-2", null]);
    const RUN_ID = smokeRunId();
    expect(RUN_ID).toBe("smoke-20261114T120000Z-a1b2c3");
    expect(SMOKE_RUN_ID_PATTERN.test(RUN_ID)).toBe(true);
    const expectedHeaders = { [SMOKE_TOKEN_HEADER]: TEST_SECRET, [SMOKE_RUN_HEADER]: RUN_ID };
    // epic-20261115-2(ADR-0034 2.4)가 문맥 헤더에 착지 제외 표지 `x-crossfate-smoke: 1` 을 더했다. 표지 헤더 두 값의 뜻은 그대로다.
    expect(smokeBrowserContextOptions(TEST_SECRET, RUN_ID).extraHTTPHeaders).toEqual({ "x-crossfate-smoke": "1", ...expectedHeaders });
    expect(smokeMarkerHeaders(TEST_SECRET, RUN_ID)).toEqual(expectedHeaders);
    expect(smokeBrowserContextOptions(null, RUN_ID).extraHTTPHeaders).toEqual({ "x-crossfate-smoke": "1" });

    const finish = async (answer: CheckAnswer, stepsExitCode: 0 | 1) => {
      const double = markerCheckDouble({ baseUrl: BASE_URL, answer });
      const logs: string[] = [];
      const result = await finishSmokeRun({
        baseUrl: BASE_URL,
        token: TEST_SECRET,
        runId: RUN_ID,
        resultIds: ALL_IDS,
        stepsExitCode,
        fetch: double.fetch,
        log: (line) => logs.push(line),
      });
      return { result, double, logs, lastLine: tryJson(logs.at(-1)) };
    };
    const summaryOf = (unmarkedResultIds: string[] | null, markerCheck: string) => ({
      kind: "smoke_run_summary",
      runId: RUN_ID,
      baseUrl: BASE_URL,
      resultIds: ALL_IDS,
      unmarkedResultIds,
      markerCheck,
    });

    // (가) 표지 없는 결과가 하나 남았다.
    const a = await finish({ kind: "ok", unmarked: ["r-smoke-2"] }, 0);
    expect(a.result.exitCode, "(가) 종료 코드").not.toBe(0);
    expect(a.lastLine, "(가) 마지막 로그 줄").toEqual(summaryOf(["r-smoke-2"], "ok"));
    expect(a.result.summary, "(가) 반환한 요약").toEqual(summaryOf(["r-smoke-2"], "ok"));
    expect(a.logs.at(-1), "(가) 마지막 줄과 요약 글자").toBe(formatSmokeRunSummary(a.result.summary));
    expect(
      a.double.requests.map((request) => ({
        method: request.method,
        url: request.url,
        token: request.headers[SMOKE_TOKEN_HEADER],
        run: request.headers[SMOKE_RUN_HEADER],
        resultIds: (request.body as { resultIds?: unknown } | null)?.resultIds,
      })),
      "(가) 표지 확인 요청",
    ).toEqual([
      { method: "POST", url: `${BASE_URL}/api/smoke-markers/check`, token: TEST_SECRET, run: RUN_ID, resultIds: ALL_IDS },
    ]);
    expect(a.result.requests, "(가) 반환한 요청 수").toBe(1);
    expect(
      a.double.attempted.filter((url) => url.includes("google-analytics.com") || url.includes("googletagmanager.com")),
      "(가) GA4 수집 주소로 간 요청",
    ).toEqual([]);

    // (나) 대조: 표지 없는 결과가 없으면 0 으로 끝난다.
    const b = await finish({ kind: "ok", unmarked: [] }, 0);
    expect(b.result.exitCode, "(나) 종료 코드").toBe(0);
    expect(b.result.summary.unmarkedResultIds, "(나) 표지 없는 아이디").toEqual([]);
    expect(b.result.summary.markerCheck, "(나) 표지 확인 결과").toBe("ok");

    // (다) 대조: 확인 경로가 404 면 확인 실패로 끝난다.
    const c = await finish({ kind: "not-found" }, 0);
    expect(c.result.exitCode, "(다) 종료 코드").not.toBe(0);
    expect(c.result.summary.markerCheck, "(다) 표지 확인 결과").toBe("failed");

    // (라) 대조: 기존 단계가 하나 실패해도 요약은 나온다.
    const d = await finish({ kind: "ok", unmarked: [] }, 1);
    expect(d.result.exitCode, "(라) 종료 코드").not.toBe(0);
    expect(d.lastLine, "(라) 마지막 로그 줄").toMatchObject({ kind: "smoke_run_summary", markerCheck: "ok" });
  });

  it("TC-scripts-smoke-mjs-db-004 표지 토큰 없이 원격 주소를 대상으로 하면 요청 0건으로 멈춘다", async () => {
    const remotes = [BASE_URL, "http://192.168.0.10:3000", "https://crossfate-preview.example.workers.dev"];

    for (const baseUrl of remotes) {
      for (const token of [null, ""]) {
        expect(guardSmokeTarget({ baseUrl, token }), `${baseUrl} 토큰 ${JSON.stringify(token)} 의 대상 확인`).toEqual({
          ok: false,
          exitCode: 2,
          line: `smoke_marker_token_missing base_url=${new URL(baseUrl).origin}`,
        });
      }
    }

    const commands = [
      ["scripts/smoke.mjs", BASE_URL],
      ["scripts/smoke.mjs", "--eu-uk", "--base-url", BASE_URL],
    ];
    const withoutToken = { ...process.env };
    delete withoutToken.SMOKE_MARKER_TOKEN;
    const environments = [withoutToken, { ...withoutToken, SMOKE_MARKER_TOKEN: "" }];
    for (const args of commands) {
      for (const env of environments) {
        const label = `CLI ${args.slice(1).join(" ")} 토큰 ${env.SMOKE_MARKER_TOKEN === undefined ? "없음" : "빈 값"}`;
        const run = spawnSync(process.execPath, args, { cwd: repoRoot(), env, timeout: 30_000, encoding: "utf8" });

        expect(run.error, `${label}: 프로세스 오류`).toBeUndefined();
        expect(run.status, `${label}: 종료 코드`).toBe(2);
        expect(run.stderr, `${label}: 표준 오류`).toContain(`smoke_marker_token_missing base_url=${BASE_URL}`);
        expect(run.stdout, `${label}: 첫 단계 줄`).not.toContain("[1] 랜딩");
        for (const usageError of ["--base-url 이 필요합니다", "모드 플래그", "알 수 없는 인자"]) {
          expect(run.stdout + run.stderr, `${label}: 인자 오류 줄 ${usageError}`).not.toContain(usageError);
        }
      }
    }

    // 대조: 로컬 개발 주소는 토큰이 없어도 막지 않고 요청도 보내지 않는다.
    const RUN_ID = smokeRunId();
    for (const baseUrl of ["http://localhost:3000", "http://127.0.0.1:3000"]) {
      expect(guardSmokeTarget({ baseUrl, token: null }), `${baseUrl} 대상 확인`).toEqual({ ok: true });
      const rejecting = rejectingFetch();
      const finished = await finishSmokeRun({
        baseUrl,
        token: null,
        runId: RUN_ID,
        resultIds: ["r-local-1"],
        stepsExitCode: 0,
        fetch: rejecting.fetch,
        log: () => undefined,
      });
      expect(
        {
          exitCode: finished.exitCode,
          requests: finished.requests,
          fetchCalls: rejecting.count(),
          unmarked: finished.summary.unmarkedResultIds,
          markerCheck: finished.summary.markerCheck,
        },
        `${baseUrl} 실행 마무리`,
      ).toEqual({ exitCode: 0, requests: 0, fetchCalls: 0, unmarked: null, markerCheck: "skipped" });
    }

    expect(
      [
        "http://localhost:8787",
        "http://127.0.0.1:3000",
        "http://localhost.evil.test",
        "https://127.0.0.1.nip.io",
        BASE_URL,
      ].map(isLocalDevTarget),
    ).toEqual([true, true, false, false, false]);
  });
});
