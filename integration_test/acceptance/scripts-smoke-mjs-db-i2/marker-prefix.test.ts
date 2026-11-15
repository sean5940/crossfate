// @vitest-environment node
/**
 * 연기 테스트 표지의 실행 아이디 접두 보호 인수 시험이다(TC-010).
 * 표지 빼기가 실행 아이디 접두로 과거분 표지를 가르므로, 연기 테스트 요청이
 * `backfill-` 로 시작하는 실행 아이디로 표지를 남기지 못하는지 본다.
 */
import { describe, expect, it, vi } from "vitest";

import { BACKFILL_RUN_ID_PREFIX as BACKFILL_PREFIX_IN_BACKFILL } from "@/server/metrics/smoke-backfill";
import {
  BACKFILL_RUN_ID_PREFIX,
  SMOKE_RUN_HEADER,
  SMOKE_TOKEN_HEADER,
  resolveSmokeMarker,
} from "@/server/smoke-marker/marker";

import { RUN_A, TEST_SECRET, collectLogs } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

async function resolveWithLogs(runId: string) {
  let marker = null as Awaited<ReturnType<typeof resolveSmokeMarker>>;
  const logs = await collectLogs(async () => {
    marker = await resolveSmokeMarker(
      new Headers({ [SMOKE_TOKEN_HEADER]: TEST_SECRET, [SMOKE_RUN_HEADER]: runId }),
      TEST_SECRET,
    );
  });
  return { marker, logs };
}

describe("연기 테스트 표지의 실행 아이디", () => {
  it("TC-scripts-smoke-mjs-db-i2-010 연기 테스트 표지는 backfill- 로 시작하는 실행 아이디를 받지 않는다", async () => {
    expect(BACKFILL_RUN_ID_PREFIX, "표지 판정 모듈의 과거분 접두").toBe("backfill-");

    const a = await resolveWithLogs("backfill-20261115T130000Z");
    const b = await resolveWithLogs("backfill-x");
    const c = await resolveWithLogs(RUN_A);
    const d = await resolveWithLogs("Backfill-20261115T130000Z");

    expect(a.marker, "(가) backfill- 로 시작하는 실행 아이디의 표지").toBeNull();
    expect(b.marker, "(나) backfill-x 의 표지").toBeNull();
    for (const [name, observed] of [
      ["(가)", a],
      ["(나)", b],
    ] as const) {
      const rejected = observed.logs.filter((line) => line.includes("smoke_marker_rejected"));
      expect(rejected, `${name} 거부 로그 줄`).toHaveLength(1);
      expect(rejected[0], `${name} 거부 이유`).toContain("reason=run_id");
    }
    expect(c.marker, "(다) 대조: 연기 테스트가 만드는 실행 아이디의 표지").toEqual({ runId: RUN_A });
    expect(d.marker, "(라) 대조: 대문자로 시작하는 실행 아이디의 표지").toEqual({ runId: "Backfill-20261115T130000Z" });

    for (const observed of [a, b, c, d]) {
      expect(
        observed.logs.some((line) => line.includes(TEST_SECRET)),
        "로그에 시험 시크릿이 있다",
      ).toBe(false);
    }
    expect(BACKFILL_PREFIX_IN_BACKFILL, "과거분 모듈이 다시 내보낸 접두").toBe(BACKFILL_RUN_ID_PREFIX);
  });
});
