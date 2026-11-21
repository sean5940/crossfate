// @vitest-environment node
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import type { IssueDrawInput } from "../draw-store";

const mocks = vi.hoisted(() => ({ d1Binding: vi.fn(), dataDir: { value: "" } }));

vi.mock("@/lib/db", () => ({ d1Binding: mocks.d1Binding }));
vi.mock("@/lib/db/file", () => ({
  get DATA_DIR() {
    return mocks.dataDir.value;
  },
}));

const DRAW: IssueDrawInput = {
  drawId: "draw-id-1",
  requestKey: "request-key-00000001",
  token: "a".repeat(32),
  kstDay: "2026-12-01",
  grade: "botong",
  verseNo: 1,
  issuedAt: new Date("2026-12-01T01:00:00.000Z"),
};

async function loadModule() {
  vi.resetModules();
  return import("../draw-store");
}

beforeEach(async () => {
  mocks.d1Binding.mockReset();
  mocks.dataDir.value = await mkdtemp(join(tmpdir(), "omikuji-get-store-"));
});

afterEach(async () => {
  await rm(mocks.dataDir.value, { recursive: true, force: true });
});

describe("getDrawStore", () => {
  it("D1 바인딩이 있으면 발급 기록이 그 DB 의 omikuji_draws 표에 쌓이고 파일은 만들지 않는다", async () => {
    const db = sqliteD1();
    mocks.d1Binding.mockReturnValue(db);
    const { getDrawStore } = await loadModule();

    await getDrawStore().issueDraw(DRAW);

    const row = await db.prepare("select count(*) as n from omikuji_draws").first<{ n: number }>();
    expect(row?.n).toBe(1);
    expect(await readdir(mocks.dataDir.value)).toEqual([]);
  });

  it("D1 바인딩이 없으면 발급 기록이 로컬 데이터 디렉터리의 파일에 쌓인다", async () => {
    mocks.d1Binding.mockReturnValue(null);
    const { getDrawStore } = await loadModule();

    await getDrawStore().issueDraw(DRAW);

    expect(await readdir(mocks.dataDir.value)).toEqual(["omikuji-draws.json"]);
  });

  it("두 번 불러도 같은 저장소를 돌려주고 바인딩은 한 번만 읽는다", async () => {
    mocks.d1Binding.mockReturnValue(null);
    const { getDrawStore } = await loadModule();

    const first = getDrawStore();
    const second = getDrawStore();

    expect(second).toBe(first);
    expect(mocks.d1Binding).toHaveBeenCalledTimes(1);
  });
});
