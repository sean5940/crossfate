// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";

vi.mock("server-only", () => ({}));

import type { DrawRecord } from "../draw-store";
import { createMemoryDrawStore } from "../memory-draw-store";
import { loadResultView } from "../result-view";

const TOKEN = "a".repeat(32);
const DAY = "2026-12-01";
const clockAt = (iso: string) => ({ now: () => new Date(iso) });
const NOON = clockAt("2026-12-01T03:00:00.000Z");

function record(overrides: Partial<DrawRecord> = {}): DrawRecord {
  const verse = OMIKUJI_VERSES_KO.sohyung[0]!;
  return {
    drawId: "draw-id-1",
    requestKey: "request-key-0000001",
    token: TOKEN,
    kstDay: DAY,
    drawIndex: 1,
    grade: "sohyung",
    verseNo: verse.no,
    issuedAt: new Date("2026-12-01T01:00:00.000Z"),
    ...overrides,
  };
}

describe("loadResultView", () => {
  it("토큰이 null 이면 저장소를 읽지 않고 null 을 돌려준다", async () => {
    const store = createMemoryDrawStore([record()]);
    const findDraw = vi.spyOn(store, "findDraw");

    expect(await loadResultView(null, DAY, 1, { store, clock: NOON })).toBeNull();
    expect(findDraw).not.toHaveBeenCalled();
  });

  it("그 날짜·회차의 기록이 없으면 null 을 돌려준다", async () => {
    const store = createMemoryDrawStore([record()]);

    expect(await loadResultView(TOKEN, DAY, 2, { store, clock: NOON })).toBeNull();
  });

  it("기록의 글 번호가 문구 풀에 없으면 null 을 돌려준다", async () => {
    const store = createMemoryDrawStore([record({ verseNo: 9999 })]);

    expect(await loadResultView(TOKEN, DAY, 1, { store, clock: NOON })).toBeNull();
  });

  it("기록이 있으면 키 여덟 개만 담고 토큰과 뽑기 ID 는 담지 않는다", async () => {
    const store = createMemoryDrawStore([record()]);

    const view = await loadResultView(TOKEN, DAY, 1, { store, clock: NOON });

    expect(Object.keys(view ?? {}).sort()).toEqual(
      ["drawIndex", "grade", "gradeName", "inkAlt", "inkSrc", "kstDay", "remainingToday", "verse"].sort(),
    );
    expect(JSON.stringify(view)).not.toContain(TOKEN);
    expect(JSON.stringify(view)).not.toContain("draw-id-1");
  });

  it("같은 결과를 두 번 읽어도 같은 값이고 오늘 남은 횟수가 줄지 않는다", async () => {
    const store = createMemoryDrawStore([record()]);

    const first = await loadResultView(TOKEN, DAY, 1, { store, clock: NOON });
    const second = await loadResultView(TOKEN, DAY, 1, { store, clock: NOON });

    expect(second).toEqual(first);
    expect(first?.remainingToday).toBe(2);
  });

  it("어제 뽑은 결과를 오늘 열면 남은 횟수는 오늘 기준으로 3 이다", async () => {
    const store = createMemoryDrawStore([record({ kstDay: "2026-11-30", issuedAt: new Date("2026-11-30T01:00:00.000Z") })]);

    const view = await loadResultView(TOKEN, "2026-11-30", 1, { store, clock: NOON });

    expect([view?.kstDay, view?.remainingToday]).toEqual(["2026-11-30", 3]);
  });
});
