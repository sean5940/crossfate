// @vitest-environment node
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

const mocks = vi.hoisted(() => ({ d1Binding: vi.fn(), dataDir: { value: "" } }));

vi.mock("@/lib/db", () => ({ d1Binding: mocks.d1Binding }));
vi.mock("@/lib/db/file", () => ({
  get DATA_DIR() {
    return mocks.dataDir.value;
  },
}));

const REQUEST = {
  requestId: "request-00000001",
  token: "a".repeat(32),
  product: "luck-deep" as const,
  subjectId: "reading-subject-1",
  locale: "ko" as const,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
};

async function loadModule() {
  vi.resetModules();
  return import("../store");
}

beforeEach(async () => {
  mocks.d1Binding.mockReset();
  mocks.dataDir.value = await mkdtemp(join(tmpdir(), "ad-unlock-get-store-"));
});

afterEach(async () => {
  await rm(mocks.dataDir.value, { recursive: true, force: true });
});

describe("getAdUnlockStore", () => {
  it("D1 바인딩이 있으면 요청이 그 DB 의 ad_unlock_requests 표에 쌓이고 파일은 만들지 않는다", async () => {
    const db = sqliteD1();
    mocks.d1Binding.mockReturnValue(db);
    const { getAdUnlockStore } = await loadModule();

    await getAdUnlockStore().createRequest(REQUEST);

    const row = await db.prepare("select count(*) as n from ad_unlock_requests").first<{ n: number }>();
    expect(row?.n).toBe(1);
    expect(await readdir(mocks.dataDir.value)).toEqual([]);
  });

  it("D1 바인딩이 없으면 요청이 로컬 데이터 디렉터리의 요청·열기 파일에 쌓인다", async () => {
    mocks.d1Binding.mockReturnValue(null);
    const { getAdUnlockStore } = await loadModule();

    await getAdUnlockStore().createRequest(REQUEST);

    expect(await readdir(mocks.dataDir.value)).toEqual(["ad-unlocks.json"]);
  });

  it("두 번 불러도 같은 저장소를 돌려주고 바인딩은 한 번만 읽는다", async () => {
    mocks.d1Binding.mockReturnValue(null);
    const { getAdUnlockStore } = await loadModule();

    const first = getAdUnlockStore();
    const second = getAdUnlockStore();

    expect(second).toBe(first);
    expect(mocks.d1Binding).toHaveBeenCalledTimes(1);
  });
});
