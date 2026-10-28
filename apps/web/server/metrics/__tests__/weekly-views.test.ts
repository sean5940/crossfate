// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { numberedD1 } from "../../../lib/__tests__/numberedD1";
import { sqliteD1, tableColumns } from "../../../lib/__tests__/sqliteD1";
import {
  WEEKLY_VIEW_COLUMNS,
  createD1WeeklyViewStore,
  createMemoryWeeklyViewStore,
  recordWeeklyView,
} from "../weekly-views";

const NOW = new Date("2026-10-14T03:00:00Z");
const KAKAO_UA = "Mozilla/5.0 (Linux; Android 13) KAKAOTALK-SCRAP/1.0";

function request(headers: Record<string, string> = {}) {
  return { kind: "match" as const, targetId: "m-1", now: NOW, headers: new Headers(headers) };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("D1 열람 저장소", () => {
  it("같은 주소·주를 세 번 기록하면 첫 기록만 들어가고 행이 하나 남는다", async () => {
    const store = createD1WeeklyViewStore(numberedD1());
    const row = { kind: "match" as const, targetId: "m-1", week: "2026-10-12", firstViewedAt: NOW };

    const results = [await store.recordFirstView(row), await store.recordFirstView(row), await store.recordFirstView(row)];

    expect(results.map((r) => r.inserted)).toEqual([true, false, false]);
    expect(await store.listViews(["2026-10-12"])).toEqual([row]);
  });

  it("weekly_views 의 칸이 WEEKLY_VIEW_COLUMNS 넷과 같다", async () => {
    const columns = await tableColumns(sqliteD1());

    expect(columns["weekly_views"]).toEqual([...WEEKLY_VIEW_COLUMNS]);
  });

  it("요청한 주의 행만 읽고 주를 비우면 빈 목록이다", async () => {
    const store = createD1WeeklyViewStore(numberedD1());
    await store.recordFirstView({ kind: "result", targetId: "r-1", week: "2026-10-05", firstViewedAt: NOW });
    await store.recordFirstView({ kind: "result", targetId: "r-1", week: "2026-10-12", firstViewedAt: NOW });

    expect((await store.listViews(["2026-10-12"])).map((r) => r.week)).toEqual(["2026-10-12"]);
    expect(await store.listViews([])).toEqual([]);
  });
});

describe("recordWeeklyView", () => {
  it("일반 요청이면 열람 시각이 속한 KST 월요일 주로 한 행을 남기고 다시 열면 already 다", async () => {
    const store = createMemoryWeeklyViewStore();

    const first = await recordWeeklyView(request({ "user-agent": "Mozilla/5.0 Safari" }), { store });
    const second = await recordWeeklyView(request(), { store });

    expect([first, second]).toEqual(["recorded", "already"]);
    expect(store.rows().map((r) => [r.kind, r.targetId, r.week])).toEqual([["match", "m-1", "2026-10-12"]]);
  });

  it("일요일 23시 59분 59초 KST 는 앞 주이고 월요일 0시 KST 는 새 주로 기록된다", async () => {
    const store = createMemoryWeeklyViewStore();

    await recordWeeklyView({ ...request(), now: new Date("2026-10-18T14:59:59Z") }, { store });
    await recordWeeklyView({ ...request(), now: new Date("2026-10-18T15:00:00Z") }, { store });

    expect(store.rows().map((r) => r.week)).toEqual(["2026-10-12", "2026-10-19"]);
  });

  it("링크 미리보기 봇이 열면 행을 남기지 않고 같은 요청이 봇이 아니면 남긴다", async () => {
    const store = createMemoryWeeklyViewStore();

    const bot = await recordWeeklyView(request({ "user-agent": KAKAO_UA }), { store });
    expect(bot).toBe("skipped_bot");
    expect(store.rows()).toEqual([]);

    const human = await recordWeeklyView(request({ "user-agent": "Mozilla/5.0 Safari" }), { store });
    expect(human).toBe("recorded");
  });

  it("User-Agent 가 없는 요청은 봇으로 보지 않고 기록한다", async () => {
    const store = createMemoryWeeklyViewStore();

    expect(await recordWeeklyView(request(), { store })).toBe("recorded");
  });

  it.each([
    ["Next-Router-Prefetch", { "next-router-prefetch": "1" }],
    ["Purpose", { purpose: "prefetch" }],
    ["Sec-Purpose", { "sec-purpose": "prefetch;prerender" }],
  ])("%s 헤더로 미리 불러온 요청이면 행을 남기지 않는다", async (_name, headers) => {
    const store = createMemoryWeeklyViewStore();

    expect(await recordWeeklyView(request(headers), { store })).toBe("skipped_prefetch");
    expect(store.rows()).toEqual([]);
  });

  it("봇 검사가 prefetch 검사보다 먼저라 둘 다 해당하면 skipped_bot 이다", async () => {
    const store = createMemoryWeeklyViewStore();

    const outcome = await recordWeeklyView(request({ "user-agent": KAKAO_UA, "next-router-prefetch": "1" }), { store });

    expect(outcome).toBe("skipped_bot");
  });

  it("저장소 쓰기가 실패하면 던지지 않고 failed 를 내며 다음 요청은 기록된다", async () => {
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const store = createMemoryWeeklyViewStore();
    store.failNext(new Error("D1 쓰기 거절"));

    const failed = await recordWeeklyView(request(), { store });
    const next = await recordWeeklyView(request(), { store });

    expect([failed, next]).toEqual(["failed", "recorded"]);
    expect(errorLog).toHaveBeenCalledWith("[weekly-view] 기록 실패: D1 쓰기 거절");
  });
});
