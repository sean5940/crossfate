// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import type { SmokeMarkerStore } from "../../smoke-marker/smoke-marker-store";
import { parsePeriod } from "../period";
import {
  DEPLOY_WINDOW_MS,
  applyBackfill,
  backfillRunId,
  formatBackfillApply,
  formatBackfillCandidates,
  formatBackfillRemove,
  inDeployWindow,
  parseCandidateList,
  parseDeployTimes,
  removeBackfill,
  selectBackfillCandidates,
} from "../smoke-backfill";

const DEPLOY = new Date("2026-11-05T10:00:00+09:00");
const PERIOD = parsePeriod("2026-11-01T00:00:00+09:00", "2026-11-10T00:00:00+09:00");
const NOW = new Date("2026-11-15T22:00:00+09:00");

const after = (base: Date, ms: number) => new Date(base.getTime() + ms);

/** 표지 행(결과 아이디 → 실행 아이디)을 들고 있고 쓰는 두 메서드는 부른 기록만 남기는 저장소 대역이다. */
function fakeMarkerStore(rows: Record<string, string>) {
  const addMarkers = vi.fn<SmokeMarkerStore["addMarkers"]>(async (ids) => ({ added: ids.length }));
  const removeBackfillMarkers = vi.fn<SmokeMarkerStore["removeBackfillMarkers"]>(async (ids) => ({
    removed: [...ids],
  }));
  const store: SmokeMarkerStore = {
    listMarkedResultIds: async () => new Set(Object.keys(rows)),
    findUnmarked: async (ids) => ids.filter((id) => rows[id] === undefined),
    addMarkers,
    listMarkers: async (ids) =>
      ids.flatMap((id) => {
        const runId = rows[id];
        return runId === undefined ? [] : [{ resultId: id, runId }];
      }),
    removeBackfillMarkers,
  };
  return { store, addMarkers, removeBackfillMarkers };
}

const resultsSource = (ids: string[]) => ({
  listResultsCreated: async () => ids.map((id) => ({ id, createdAt: DEPLOY })),
});

describe("배포 창 판정", () => {
  it("배포 시각 정각에 만든 결과는 창 안이고 30분 정각에 만든 결과는 창 밖이다", () => {
    expect(inDeployWindow(DEPLOY, [DEPLOY])).toBe(true);
    expect(inDeployWindow(after(DEPLOY, DEPLOY_WINDOW_MS - 1), [DEPLOY])).toBe(true);
    expect(inDeployWindow(after(DEPLOY, DEPLOY_WINDOW_MS), [DEPLOY])).toBe(false);
    expect(inDeployWindow(after(DEPLOY, -1), [DEPLOY])).toBe(false);
  });
});

describe("selectBackfillCandidates", () => {
  it("기간 끝 정각에 만든 결과는 후보와 표지 없는 수에 들지 않고 시작 정각에 만든 결과는 든다", () => {
    const deploys = [PERIOD.from, PERIOD.to];
    const results = [
      { id: "at-start", createdAt: PERIOD.from },
      { id: "at-end", createdAt: PERIOD.to },
    ];

    const c = selectBackfillCandidates(results, new Set(), new Set(), deploys, PERIOD);

    expect(c.resultIds).toEqual(["at-start"]);
    expect(c.unmarkedResults).toBe(1);
  });

  it("배포 시각 둘의 창이 겹쳐도 그 안에 만든 결과는 한 번만 센다", () => {
    const createdAt = after(DEPLOY, 20 * 60 * 1000);
    const deploys = [DEPLOY, after(DEPLOY, 10 * 60 * 1000)];

    const c = selectBackfillCandidates([{ id: "r1", createdAt }], new Set(), new Set(), deploys, PERIOD);

    expect(c.resultIds).toEqual(["r1"]);
    expect(c.unmarkedInWindow).toBe(1);
    expect(c.unmarked).toEqual([{ resultId: "r1", window: "in" }]);
  });

  it("결제 확인 구매가 딸린 결과는 후보에서 빠지지만 표지 없는 수에는 남는다", () => {
    const results = [
      { id: "paid", createdAt: after(DEPLOY, 60_000) },
      { id: "free", createdAt: after(DEPLOY, 120_000) },
    ];

    const c = selectBackfillCandidates(results, new Set(["paid"]), new Set(), [DEPLOY], PERIOD);

    expect(c.resultIds).toEqual(["free"]);
    expect(c.unmarkedResults).toBe(2);
    expect(c.unmarkedInWindow).toBe(2);
  });

  it("만든 시각이 같은 결과는 아이디 순으로 늘어놓는다", () => {
    const results = [
      { id: "b", createdAt: after(DEPLOY, 60_000) },
      { id: "a", createdAt: after(DEPLOY, 60_000) },
    ];

    const c = selectBackfillCandidates(results, new Set(), new Set(), [DEPLOY], PERIOD);

    expect(c.unmarked.map((row) => row.resultId)).toEqual(["a", "b"]);
  });

  it("기간 안에 표지 없는 결과가 없으면 창 안 비율은 계산 불가로 적는다", () => {
    const c = selectBackfillCandidates([], new Set(), new Set(), [DEPLOY], PERIOD);

    expect(c.windowSharePercent).toBeNull();
    expect(formatBackfillCandidates(c)).toContain("표지 없는 결과 0건 중 배포 창 안 0건 (계산 불가)");
  });
});

describe("parseDeployTimes", () => {
  it("# 줄과 빈 줄은 건너뛰고 오프셋 없는 줄은 줄 번호를 담아 던진다", () => {
    expect(parseDeployTimes("# 운영 배포\n\n 2026-11-05T10:00:00+09:00 \r\n")).toEqual([DEPLOY]);

    expect(() => parseDeployTimes("# 운영 배포\n\n2026-11-05T10:00:00\n")).toThrow(/3번째 줄/);
  });
});

describe("backfillRunId", () => {
  it("오프셋이 붙은 시각을 줘도 UTC 로 만든다", () => {
    expect(backfillRunId(new Date("2026-11-16T07:05:09+09:00"))).toBe("backfill-20261115T220509Z");
  });
});

describe("parseCandidateList", () => {
  it("# 줄과 빈 줄을 건너뛰고 줄 앞뒤 공백을 뗀 아이디를 낸다", () => {
    expect(parseCandidateList("# 머리\n\n w1 \r\nw2\n")).toEqual(["w1", "w2"]);
  });
});

describe("applyBackfill", () => {
  it("결과 표에 없는 아이디는 건너뛰고 있는 아이디만 과거분 실행 아이디로 표지한다", async () => {
    const { store, addMarkers } = fakeMarkerStore({});

    const applied = await applyBackfill("w1\nghost\nw1\n", { results: resultsSource(["w1"]), markers: store }, NOW);

    expect({ listed: applied.listed, skippedMissing: applied.skippedMissing, added: applied.added }).toEqual({
      listed: 2,
      skippedMissing: 1,
      added: 1,
    });
    expect(addMarkers).toHaveBeenCalledOnce();
    expect(addMarkers).toHaveBeenCalledWith(["w1"], "backfill-20261115T130000Z", NOW);
  });

  it("목록의 아이디가 모두 결과 표에 없으면 표지를 쓰지 않는다", async () => {
    const { store, addMarkers } = fakeMarkerStore({});

    const applied = await applyBackfill("ghost\n", { results: resultsSource(["w1"]), markers: store }, NOW);

    expect(applied).toMatchObject({ listed: 1, skippedMissing: 1, added: 0 });
    expect(addMarkers).not.toHaveBeenCalled();
  });

  it("적용 출력 마지막 줄은 더한 수를 담은 JSON 한 줄이다", () => {
    const lines = formatBackfillApply({
      runId: "backfill-20261115T130000Z",
      appliedAt: NOW,
      listed: 2,
      skippedMissing: 1,
      added: 1,
    });

    expect(JSON.parse(lines.at(-1) as string)).toEqual({
      record: "smoke_marker_backfill_applied",
      runId: "backfill-20261115T130000Z",
      appliedAt: "2026-11-15T22:00:00+09:00",
      listed: 2,
      skippedMissing: 1,
      added: 1,
    });
  });
});

describe("removeBackfill", () => {
  it("표지 행이 하나도 backfill- 로 시작하지 않으면 지우는 메서드를 부르지 않는다", async () => {
    const { store, removeBackfillMarkers } = fakeMarkerStore({ m1: "smoke-20261114T120000Z-a1b2c3" });

    const removed = await removeBackfill("m1\no1\n", store);

    expect(removed).toEqual({
      listed: 2,
      removed: 0,
      removedResultIds: [],
      skippedSmokeRun: ["m1"],
      skippedUnmarked: ["o1"],
    });
    expect(removeBackfillMarkers).not.toHaveBeenCalled();
  });

  it("지우는 메서드가 돌려주지 않은 아이디는 지운 수에도 건너뛴 두 갈래에도 넣지 않는다", async () => {
    const { store, removeBackfillMarkers } = fakeMarkerStore({
      w1: "backfill-20261115T130000Z",
      w2: "backfill-20261115T130000Z",
    });
    removeBackfillMarkers.mockResolvedValueOnce({ removed: ["w1"] });

    const removed = await removeBackfill("w1\nw2\n", store);

    expect(removed).toEqual({ listed: 2, removed: 1, removedResultIds: ["w1"], skippedSmokeRun: [], skippedUnmarked: [] });
    expect(removeBackfillMarkers).toHaveBeenCalledWith(["w1", "w2"]);
  });

  it("빈 목록은 listed 0 이고 던지지 않으며 끝 JSON 줄도 낸다", async () => {
    const { store, removeBackfillMarkers } = fakeMarkerStore({});

    const removed = await removeBackfill("# 비어 있다\n\n", store);

    expect(removed).toEqual({ listed: 0, removed: 0, removedResultIds: [], skippedSmokeRun: [], skippedUnmarked: [] });
    expect(removeBackfillMarkers).not.toHaveBeenCalled();
    expect(JSON.parse(formatBackfillRemove(removed).at(-1) as string)).toEqual({ record: "smoke_marker_removed", ...removed });
  });
});
