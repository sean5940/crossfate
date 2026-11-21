// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { d1Store } from "@/lib/db/d1";
import { saveReading } from "@/lib/store";

const storeSaveReading = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db", () => ({ store: () => ({ saveReading: storeSaveReading }) }));

const RUN_A = "smoke-20261114T120000Z-a1b2c3";
const INPUT = { date: "1990-05-17" };

async function count(db: ReturnType<typeof sqliteD1>, table: "readings" | "smoke_markers"): Promise<number> {
  const row = await db.prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
  return row?.n ?? 0;
}

describe("saveReading 의 셋째 선택 인자", () => {
  it("D1 저장소는 표지를 넘기면 결과 행과 표지 행을 하나씩 쓰고 반환 모양은 표지 없을 때와 같다", async () => {
    const db = sqliteD1();

    const saved = await d1Store(db).saveReading(INPUT, "닉", { runId: RUN_A });

    expect(await count(db, "readings")).toBe(1);
    expect(await count(db, "smoke_markers")).toBe(1);
    expect(Object.keys(saved).sort()).toEqual(["createdAt", "id", "input", "nickname"]);
    expect(saved).toMatchObject({ nickname: "닉", input: INPUT });
  });

  it("lib/store 의 saveReading 은 받은 표지를 저장소의 saveReading 에 그대로 넘긴다", async () => {
    storeSaveReading.mockResolvedValueOnce({ id: "r1", input: INPUT, createdAt: "2026-11-14T12:00:00.000Z" });

    await saveReading(INPUT, "닉", { runId: RUN_A });

    expect(storeSaveReading).toHaveBeenCalledWith(INPUT, "닉", { runId: RUN_A });
  });
});
