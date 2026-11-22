import { describe, expect, it } from "vitest";

import { WATCH_MIN_ERRORS, WATCH_PATHS, watchProduction } from "../watch.ts";

const ORIGIN = "https://crossfate.example";

/** 시각을 sleep 으로만 옮기는 시계와, 경로·순번 규칙대로 답하는 probe 를 한 벌로 만든다. */
function world(rule: (path: string, index: number) => number | null) {
  let t = Date.UTC(2026, 10, 21, 0, 0, 0);
  const counts = new Map<string, number>();
  return {
    origin: ORIGIN,
    clock: { now: () => new Date(t) },
    sleep: async (ms: number) => {
      t += ms;
    },
    probe: {
      get: async (url: string) => {
        const path = url.slice(ORIGIN.length);
        const index = counts.get(path) ?? 0;
        counts.set(path, index + 1);
        return rule(path, index);
      },
    },
  };
}

describe("watchProduction transient errors", () => {
  it("오류 하나는 창 초반(요청 여섯 건째)이어도 넘지 않는다", async () => {
    // 둘째 바퀴의 홈 요청 하나만 500: 6건 중 1건은 16% 라 비율만 보면 넘는다.
    const result = await watchProduction(world((path, index) => (path === "/" && index === 1 ? 500 : 200)));

    expect(result.breached).toBe(false);
    expect(result.serverErrors).toBe(1);
  });

  it("응답이 한 번 없는 것도 오류 하나로 세고 넘지 않는다", async () => {
    const result = await watchProduction(world((path, index) => (path === "/guides" && index === 3 ? null : 200)));

    expect(result.breached).toBe(false);
    expect(result.serverErrors).toBe(1);
  });

  it("오류가 둘 쌓이고 비율이 상한을 넘으면 그 바퀴에서 넘는다", async () => {
    // 홈이 둘째·셋째 바퀴에서 연달아 500 이면 셋째 바퀴 끝(9건 중 2건)에 넘는다.
    const result = await watchProduction(world((path, index) => (path === "/" && (index === 1 || index === 2) ? 500 : 200)));

    expect(result.breached).toBe(true);
    expect(result.serverErrors).toBe(WATCH_MIN_ERRORS);
    expect(result.requests).toBe(3 * WATCH_PATHS.length);
  });

  it("경로 하나가 늘 500 이면 둘째 바퀴 안에 넘는다", async () => {
    const result = await watchProduction(world((path) => (path === "/" ? 500 : 200)));

    expect(result.breached).toBe(true);
    expect(result.requests).toBeLessThanOrEqual(2 * WATCH_PATHS.length);
  });
});
