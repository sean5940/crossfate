// @vitest-environment node
import { describe, expect, expectTypeOf, it } from "vitest";

import {
  formatSmokeRunSummary,
  type SmokeRunSummary as ScriptSmokeRunSummary,
} from "../../../../../scripts/smoke-lib.mjs";
import type { SmokeRunSummary } from "../../metrics/smoke-run-check";

const summary: SmokeRunSummary = {
  kind: "smoke_run_summary",
  runId: "smoke-20261114T120000Z-a1b2c3",
  baseUrl: "https://crossfate-preview.example.workers.dev",
  resultIds: ["r-1", "r-2"],
  unmarkedResultIds: ["r-2"],
  markerCheck: "failed",
};

describe("연기 테스트 실행 요약 줄", () => {
  it("요약을 넣으면 줄바꿈 없는 한 줄이 나오고 그 줄을 JSON 으로 읽으면 넣은 요약과 같다", () => {
    const line = formatSmokeRunSummary(summary);

    expect(line).not.toContain("\n");
    expect(JSON.parse(line)).toEqual(summary);
  });

  it("키 순서가 다른 요약을 넣어도 kind 부터 markerCheck 까지 같은 순서의 같은 글자가 나온다", () => {
    const reordered: SmokeRunSummary = {
      markerCheck: "failed",
      unmarkedResultIds: ["r-2"],
      resultIds: ["r-1", "r-2"],
      baseUrl: "https://crossfate-preview.example.workers.dev",
      runId: "smoke-20261114T120000Z-a1b2c3",
      kind: "smoke_run_summary",
    };

    expect(formatSmokeRunSummary(reordered)).toBe(formatSmokeRunSummary(summary));
    expect(Object.keys(JSON.parse(formatSmokeRunSummary(reordered)))).toEqual([
      "kind",
      "runId",
      "baseUrl",
      "resultIds",
      "unmarkedResultIds",
      "markerCheck",
    ]);
  });

  it("확인하지 못해 표지 없는 결과 목록이 null 이면 줄에도 null 로 남는다", () => {
    const skipped: SmokeRunSummary = { ...summary, unmarkedResultIds: null, markerCheck: "skipped" };

    expect(JSON.parse(formatSmokeRunSummary(skipped)).unmarkedResultIds).toBeNull();
  });

  it("스크립트 쪽 요약 타입과 서버 점검 쪽 요약 타입은 같은 꼴이다", () => {
    // 두 타입이 어긋나면 typecheck 가 이 줄에서 실패한다.
    expectTypeOf<ScriptSmokeRunSummary>().toEqualTypeOf<SmokeRunSummary>();
  });
});
