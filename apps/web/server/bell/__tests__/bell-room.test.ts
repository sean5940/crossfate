// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1WithBells } from "@/lib/__tests__/sqliteD1";

import { handleCreateBell, handleReadBell, handleStrikeBell, loadBell, NEW_BELLS_PER_HOUR, newBellId } from "../bell-room";
import type { BellStore } from "../bell-store";
import { createD1BellStore } from "../d1-bell-store";
import { createFileBellStore } from "../file-bell-store";
import { createMemoryBellStore } from "../memory-bell-store";

// 시험은 저장소를 직접 넘기므로 `@opennextjs/cloudflare` 를 끌어오는 바인딩 모듈을 대체한다.
vi.mock("@/lib/db", () => ({ d1Binding: () => null }));
const guard = vi.hoisted(() => ({ limit: vi.fn(async () => ({ success: true })) }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: { BELL_GUARD: guard } }) }));

const NOW = new Date("2026-12-31T14:00:00.000Z");
const ID = "abcdeABCDE";
const dirs: string[] = [];

beforeEach(() => vi.stubEnv("BELL_TOGETHER", "on"));

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

const stores: [string, () => Promise<BellStore>][] = [
  ["D1", async () => createD1BellStore(sqliteD1WithBells())],
  [
    "파일",
    async () => {
      const dir = await mkdtemp(join(tmpdir(), "bell-store-"));
      dirs.push(dir);
      return createFileBellStore(dir);
    },
  ],
  ["메모리", async () => createMemoryBellStore()],
];

const post = (body: unknown, type = "application/json") =>
  new Request("https://crossfate.app/api/bell", { method: "POST", headers: { "content-type": type }, body: JSON.stringify(body) });

describe.each(stores)("%s 저장소", (_name, make) => {
  it("새 종은 이어받은 횟수에서 시작하고 친 시각과 다 찬 시각을 남긴다", async () => {
    const store = await make();
    await store.createBell({ id: ID, goal: 9, strikes: 7, now: NOW });
    const later = new Date(NOW.getTime() + 60_000);

    expect(await store.strikeBell(ID, later)).toEqual({ goal: 9, strikes: 8, rung: true });
    // node:sqlite 는 원형이 없는 객체를 준다. 값만 견준다.
    expect({ ...(await store.findBell(ID)) }).toEqual({
      id: ID,
      goal: 9,
      strikes: 8,
      createdAt: NOW.toISOString(),
      lastStruckAt: later.toISOString(),
      completedAt: null,
    });
    await store.strikeBell(ID, later);
    expect((await store.findBell(ID))?.completedAt).toBe(later.toISOString());
  });

  it("동시에 쳐도 저마다 다른 번째를 받고 다 찬 뒤에는 늘지 않는다", async () => {
    const store = await make();
    await store.createBell({ id: ID, goal: 33, strikes: 0, now: NOW });

    const results = await Promise.all(Array.from({ length: 40 }, () => store.strikeBell(ID, NOW)));

    const rung = results.flatMap((r) => (r?.rung ? [r.strikes] : []));
    expect(rung.sort((a, b) => a - b)).toEqual(Array.from({ length: 33 }, (_, i) => i + 1));
    expect(results.filter((r) => r?.rung === false)).toEqual(Array.from({ length: 7 }, () => ({ goal: 33, strikes: 33, rung: false })));
  });

  it("없는 종은 null 이고 같은 아이디로 두 번 만들지 못한다", async () => {
    const store = await make();
    expect([await store.findBell(ID), await store.strikeBell(ID, NOW)]).toEqual([null, null]);
    await store.createBell({ id: ID, goal: 33, strikes: 1, now: NOW });
    await expect(store.createBell({ id: ID, goal: 33, strikes: 1, now: NOW })).rejects.toThrow();
  });

  it("한 시간 안에 만든 종이 상한에 닿으면 429 로 답하고 한 시간이 지나면 다시 만든다", async () => {
    const store = await make();
    // 상한만큼 행을 만들면 파일 저장소가 느리다. 하나는 진짜로 세고 나머지는 그 수에 얹는다.
    await store.createBell({ id: ID, goal: 33, strikes: 1, now: NOW });
    const busy: BellStore = { ...store, countCreatedSince: async (since) => (await store.countCreatedSince(since)) * NEW_BELLS_PER_HOUR };
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const at = (ms: number) => handleCreateBell(post({ goal: 33, strikes: 0 }), busy, new Date(NOW.getTime() + ms));
    const refused = await at(3_600_000);
    expect([refused.status, await refused.json()]).toEqual([429, { code: "too_many_bells" }]);
    expect(await store.countCreatedSince(NOW)).toBe(1);
    expect((await at(3_600_001)).status).toBe(201);
    expect(await store.countCreatedSince(NOW)).toBe(2);
  });

  it("기준보다 먼저 만든 종만 지운다", async () => {
    const store = await make();
    await store.createBell({ id: ID, goal: 33, strikes: 1, now: new Date(NOW.getTime() - 1) });
    await store.createBell({ id: "keepkeepke", goal: 33, strikes: 1, now: NOW });

    expect(await store.purgeCreatedBefore(NOW)).toBe(1);
    expect([await store.findBell(ID), (await store.findBell("keepkeepke"))?.id]).toEqual([null, "keepkeepke"]);
  });
});

describe("요청 처리", () => {
  it("종을 만들고 치고 읽는다. 쿠키는 만들지 않는다", async () => {
    const store = createMemoryBellStore();
    const created = await handleCreateBell(post({ goal: 33, strikes: 2 }), store, NOW);
    const { id } = (await created.json()) as { id: string };

    expect([created.status, created.headers.get("set-cookie")]).toEqual([201, null]);
    expect(id).toMatch(/^[0-9A-Za-z]{10}$/);
    expect(await (await handleStrikeBell(post({}), id, store, NOW)).json()).toEqual({ goal: 33, strikes: 3, rung: true });
    expect(await (await handleReadBell(id, store)).json()).toEqual({ goal: 33, strikes: 3 });
  });

  it.each([[{ goal: 34, strikes: 0 }], [{ goal: 33, strikes: 33 }], [{ goal: 33, strikes: -1 }], [{ goal: 33, strikes: 1.5 }], [{ goal: "33", strikes: 0 }], [null]])(
    "틀린 값 %j 로는 종을 만들지 않는다",
    async (body) => {
      expect((await handleCreateBell(post(body), createMemoryBellStore(), NOW)).status).toBe(400);
    },
  );

  it("JSON 이 아닌 요청과 없는 종을 거절한다", async () => {
    const store = createMemoryBellStore();
    expect((await handleCreateBell(post({ goal: 33, strikes: 0 }, "text/plain"), store, NOW)).status).toBe(415);
    expect((await handleStrikeBell(post({}, "text/plain"), ID, store, NOW)).status).toBe(415);
    expect((await handleStrikeBell(post({}), ID, store, NOW)).status).toBe(404);
    expect((await handleReadBell("../etc", store)).status).toBe(404);
  });

  it("종을 만들 때 130일 지난 종을 지운다", async () => {
    const store = createMemoryBellStore();
    await store.createBell({ id: ID, goal: 33, strikes: 1, now: new Date(NOW.getTime() - 131 * 86_400_000) });
    await handleCreateBell(post({ goal: 33, strikes: 0 }), store, NOW);
    expect(await store.findBell(ID)).toBeNull();
  });

  it("이관 전 DB 에서는 혼자 치기만 된다고 답하고 화면은 없는 종으로 본다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const store = createD1BellStore(sqliteD1());
    const response = await handleCreateBell(post({ goal: 33, strikes: 1 }), store, NOW);
    expect([response.status, await response.json()]).toEqual([503, { code: "solo_only" }]);
    expect(warn).toHaveBeenCalledOnce();
    expect(await loadBell(ID, store)).toBeNull();
  });

  it("그 밖의 저장소 오류는 숨기지 않는다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = { ...createMemoryBellStore(), findBell: async () => Promise.reject(new Error("disk I/O error")) };
    expect((await handleReadBell(ID, broken)).status).toBe(500);
    await expect(loadBell(ID, broken)).rejects.toThrow("disk I/O error");
  });

  it("상한 바로 아래에서는 만들고 상한에서는 만들지 않는다", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const status = async (recent: number) =>
      (await handleCreateBell(post({ goal: 33, strikes: 0 }), { ...createMemoryBellStore(), countCreatedSince: async () => recent }, NOW)).status;
    expect([await status(9_999), await status(10_000)]).toEqual([201, 429]);
  });

  it("한 접속 주소가 너무 많이 만들면 저장소에 닿기 전에 429 로 답한다", async () => {
    guard.limit.mockResolvedValueOnce({ success: false });
    const store = createMemoryBellStore();
    const request = post({ goal: 33, strikes: 0 });
    request.headers.set("cf-connecting-ip", "203.0.113.7");
    const refused = await handleCreateBell(request, store, NOW);
    expect([refused.status, await refused.json()]).toEqual([429, { code: "too_many_bells" }]);
    expect(guard.limit).toHaveBeenCalledWith({ key: "room:203.0.113.7" });
    expect(await store.countCreatedSince(new Date(0))).toBe(0);
  });

  it("아이디는 만들 때마다 다르다", () => {
    expect(new Set(Array.from({ length: 200 }, newBellId)).size).toBe(200);
  });
});
