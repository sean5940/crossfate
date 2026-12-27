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
    // 저장소 점검이 둘째·셋째 바퀴에서 연달아 실패하면 셋째 바퀴 끝(15건 중 2건)에 넘는다.
    const result = await watchProduction(world((path, index) => (path === "/api/release-probe" && (index === 1 || index === 2) ? 503 : 200)));

    expect(result.breached).toBe(true);
    expect(result.serverErrors).toBe(WATCH_MIN_ERRORS);
    expect(result.requests).toBe(3 * WATCH_PATHS.length);
  });

  it("화면은 앞단을 지난 답과 뒤가 그린 답을 함께 본다", async () => {
    const seen: string[] = [];
    const deps = world(() => 200);
    await watchProduction({
      ...deps,
      probe: {
        get: async (url, options) => {
          seen.push(`${url.slice(ORIGIN.length)} ${options?.live}`);
          return 200;
        },
      },
    });
    expect(new Set(seen)).toEqual(new Set(["/ true", "/ false", "/guides true", "/guides false", "/api/release-probe true"]));
  });

  it("앞단이 낸 오류로는 넘지 않고 한 번만 알린다", async () => {
    let told = 0;
    const result = await watchProduction({
      ...world(() => 200),
      probe: { get: async (url) => (url.endsWith("/guides") ? { status: 502, frontError: true } : 200) },
      onFrontError: async () => {
        told += 1;
        throw new Error("끄지 못함");
      },
    });
    expect(result.breached).toBe(false);
    expect(result.serverErrors).toBe(0);
    expect(result.frontErrors).toBe(40);
    expect(told).toBe(1);
  });

  it("앞단 오류가 섞여도 뒤가 죽으면 넘는다", async () => {
    const result = await watchProduction({
      ...world(() => 200),
      probe: { get: async (url) => (url.endsWith("/api/release-probe") ? 503 : { status: 502, frontError: true }) },
    });
    expect(result.breached).toBe(true);
  });

  it("경로 하나가 늘 500 이면 둘째 바퀴 안에 넘는다", async () => {
    const result = await watchProduction(world((path) => (path === "/" ? 500 : 200)));

    expect(result.breached).toBe(true);
    expect(result.requests).toBeLessThanOrEqual(2 * WATCH_PATHS.length);
  });
});
