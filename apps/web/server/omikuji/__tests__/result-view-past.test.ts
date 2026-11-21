// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { DrawRecord } from "../draw-store";
import { createMemoryDrawStore } from "../memory-draw-store";
import { loadResultView } from "../result-view";

const TOKEN = "a".repeat(32);

const DRAW: DrawRecord = {
  drawId: "draw-id-1",
  requestKey: "request-key-1",
  token: TOKEN,
  kstDay: "2026-12-01",
  drawIndex: 1,
  grade: "junghyung",
  verseNo: 2,
  issuedAt: new Date("2026-12-01T01:00:00.000Z"),
};

/** 시계를 `iso` 로 고정하고 뽑기 하나를 읽은 결과의 `isPast` 다. */
async function isPastAt(iso: string): Promise<boolean | undefined> {
  const store = createMemoryDrawStore([DRAW]);
  const view = await loadResultView(TOKEN, "2026-12-01", 1, { store, clock: { now: () => new Date(iso) } });
  return view?.isPast;
}

describe("지난 날짜 판정", () => {
  it("같은 KST 날짜의 마지막 순간(UTC 14:59:59)이면 거짓이다", async () => {
    expect(await isPastAt("2026-12-01T14:59:59.999Z")).toBe(false);
  });

  it("KST 자정을 넘긴 첫 순간(UTC 15:00:00)이면 참이다", async () => {
    expect(await isPastAt("2026-12-01T15:00:00.000Z")).toBe(true);
  });

  it("뽑은 날 낮이면 거짓이고 다음 날 낮이면 참이다", async () => {
    expect(await isPastAt("2026-12-01T03:00:00.000Z")).toBe(false);
    expect(await isPastAt("2026-12-02T03:00:00.000Z")).toBe(true);
  });

  it("지난 날짜의 같은 뽑기를 두 번 열어도 공유 ID 가 같다", async () => {
    const store = createMemoryDrawStore([DRAW]);
    const clock = { now: () => new Date("2026-12-05T03:00:00.000Z") };

    const first = await loadResultView(TOKEN, "2026-12-01", 1, { store, clock });
    const second = await loadResultView(TOKEN, "2026-12-01", 1, { store, clock });

    expect(first?.shareId).toBe(second?.shareId);
  });
});
