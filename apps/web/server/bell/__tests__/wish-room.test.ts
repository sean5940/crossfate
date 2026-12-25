// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";

import { createD1WishStore } from "../d1-wish-store";
import { createFileWishStore } from "../file-wish-store";
import { createMemoryWishStore } from "../memory-wish-store";
import { WISHES_PER_HOUR, handleHangWish, handleReadWishes, wishHour } from "../wish-room";
import type { WishStore } from "../wish-store";

// 시험은 저장소를 직접 넘기므로 `@opennextjs/cloudflare` 를 끌어오는 바인딩 모듈을 대체한다.
vi.mock("@/lib/db", () => ({ d1Binding: () => null }));
const guard = vi.hoisted(() => ({ limit: vi.fn(async () => ({ success: true })) }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: { BELL_GUARD: guard } }) }));

const NOW = new Date("2026-12-31T23:12:34+09:00");
const SEASON = "2027";
const HOUR = "2026-12-31T23";
const dirs: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

const stores: [string, () => Promise<WishStore>][] = [
  ["D1", async () => createD1WishStore(sqliteD1())],
  [
    "파일",
    async () => {
      const dir = await mkdtemp(join(tmpdir(), "wish-store-"));
      dirs.push(dir);
      return createFileWishStore(dir);
    },
  ],
  ["메모리", async () => createMemoryWishStore()],
];

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://crossfate.app/api/bell/wishes", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
const answer = async (response: Response) => [response.status, await response.json()];

describe.each(stores)("%s 저장소", (_name, make) => {
  const hang = (store: WishStore, wish: number, { hour = HOUR, limit = 1_000 } = {}) => store.hang({ season: SEASON, wish, hour, limit });

  it("빈 줄은 0장이고 건 장마다 차례와 같은 소원의 수를 돌려준다", async () => {
    const store = await make();
    const none = Array.from({ length: 12 }, () => 0);
    expect(await store.read(SEASON)).toEqual({ total: 0, recent: "", counts: none });
    await hang(store, 2);
    await hang(store, 12);
    expect(await hang(store, 2)).toEqual({ total: 3, recent: "blb", counts: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] });
    expect(await store.read(SEASON)).toEqual({ total: 3, recent: "blb", counts: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] });
    expect((await store.read("2028")).total).toBe(0);
  });

  it("동시에 걸어도 차례가 겹치지 않고 최근 차례는 66자까지만 남는다", async () => {
    const store = await make();
    const hung = await Promise.all(Array.from({ length: 70 }, (_, i) => hang(store, (i % 12) + 1)));
    expect(hung.map((tally) => tally?.total).sort((a, b) => Number(a) - Number(b))).toEqual(Array.from({ length: 70 }, (_, i) => i + 1));
    const { recent, counts } = await store.read(SEASON);
    expect(recent).toHaveLength(66);
    expect(recent.startsWith("efgh")).toBe(true);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(70);
  });

  it("상한이 찬 시간에는 아무것도 바꾸지 않고 다음 시간에는 다시 건다", async () => {
    const store = await make();
    await hang(store, 1, { limit: 2 });
    await hang(store, 3, { limit: 2 });
    const before = await store.read(SEASON);
    expect(await hang(store, 1, { limit: 2 })).toBeNull();
    expect(await store.read(SEASON)).toEqual(before);
    expect(await store.countOn(SEASON, "2026-12-31")).toBe(2);
    expect((await hang(store, 1, { limit: 2, hour: "2027-01-01T00" }))?.total).toBe(3);
  });

  it("하루에 걸린 장수는 그날 0시부터 23시까지만 센다", async () => {
    const store = await make();
    for (const hour of ["2026-12-30T23", "2026-12-31T00", "2026-12-31T23", "2027-01-01T00"]) await hang(store, 5, { hour });
    expect(await store.countOn(SEASON, "2026-12-31")).toBe(2);
  });
});

describe("요청 처리", () => {
  it("걸고 읽는다. 쿠키를 만들지 않고 캐시하지 않는다", async () => {
    const store = createMemoryWishStore();
    const hung = await handleHangWish(post({ wish: 2 }), store, NOW);
    expect([hung.headers.get("set-cookie"), hung.headers.get("cache-control")]).toEqual([null, "no-store"]);
    const board = { total: 1, recent: "b", counts: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], eve: null };
    expect(await answer(hung)).toEqual([200, board]);
    expect(await answer(await handleReadWishes(store, NOW))).toEqual([200, board]);
  });

  it("해가 바뀌면 제야 하루에 걸린 장수를 함께 준다", async () => {
    const store = createMemoryWishStore();
    await handleHangWish(post({ wish: 2 }), store, NOW);
    const [, board] = await answer(await handleHangWish(post({ wish: 3 }), store, new Date("2027-01-01T00:00:00+09:00")));
    expect(board).toMatchObject({ total: 2, eve: 1 });
  });

  it.each([[{ wish: 0 }], [{ wish: 13 }], [{ wish: 1.5 }], [{ wish: "2" }], [{}], [null]])("모르는 번호 %j 는 400 이고 걸리지 않는다", async (body) => {
    const store = createMemoryWishStore();
    expect((await handleHangWish(post(body), store, NOW)).status).toBe(400);
    expect((await store.read(SEASON)).total).toBe(0);
  });

  it("다른 출처와 JSON 이 아닌 요청을 막는다", async () => {
    const store = createMemoryWishStore();
    const status = async (headers: Record<string, string>) => (await handleHangWish(post({ wish: 2 }, headers), store, NOW)).status;
    expect(await status({ "sec-fetch-site": "cross-site" })).toBe(403);
    expect(await status({ "sec-fetch-site": "same-site" })).toBe(403);
    expect(await status({ "content-type": "text/plain" })).toBe(415);
    expect((await store.read(SEASON)).total).toBe(0);
    expect(await status({ "sec-fetch-site": "same-origin" })).toBe(200);
  });

  it("새해에 제야의 장수를 읽지 못해도 걸린 장은 200 으로 답한다", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const store = { ...createMemoryWishStore(), countOn: async () => Promise.reject(new Error("D1_ERROR: overloaded")) };
    const newYear = new Date("2027-01-01T00:00:00+09:00");
    const [status, board] = await answer(await handleHangWish(post({ wish: 2 }), store, newYear));
    expect([status, board]).toMatchObject([200, { total: 1, eve: null }]);
    expect((await handleReadWishes(store, newYear)).status).toBe(200);
    expect(log).toHaveBeenCalledTimes(2);
  });

  it("한 접속 주소가 너무 많이 걸면 저장소에 닿기 전에 429 로 답한다", async () => {
    guard.limit.mockResolvedValueOnce({ success: false });
    const store = createMemoryWishStore();
    const response = await handleHangWish(post({ wish: 2 }, { "cf-connecting-ip": "2001:db8:1:2:3:4:5:6" }), store, NOW);
    expect(await answer(response)).toEqual([429, { code: "too_many_wishes" }]);
    expect(guard.limit).toHaveBeenCalledWith({ key: "wish:2001:db8:1:2" });
    expect((await store.read(SEASON)).total).toBe(0);
  });

  it("한 시간 상한은 20,000장이고 넘으면 429 다", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const hang = vi.fn<WishStore["hang"]>(async () => null);
    expect((await handleHangWish(post({ wish: 2 }), { ...createMemoryWishStore(), hang }, NOW)).status).toBe(429);
    expect(hang).toHaveBeenCalledWith({ season: SEASON, wish: 2, hour: HOUR, limit: 20_000 });
    expect(WISHES_PER_HOUR).toBe(20_000);
  });

  it("이관 전 DB 는 표가 없다고 답하고 로그에 남긴다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const old = createD1WishStore(sqliteD1UpTo(15));
    expect(await answer(await handleReadWishes(old, NOW))).toEqual([503, { code: "no_table" }]);
    expect(await answer(await handleHangWish(post({ wish: 2 }), old, NOW))).toEqual([503, { code: "no_table" }]);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("끈 스위치와 정월대보름 뒤에는 닫혔다고 답한다", async () => {
    const closed = [503, { code: "closed" }];
    const store = createMemoryWishStore();
    expect(await answer(await handleHangWish(post({ wish: 2 }), store, new Date("2027-02-22T00:00:00+09:00")))).toEqual(closed);
    vi.stubEnv("BELL_WISH_LINE", "off");
    expect(await answer(await handleReadWishes(store, NOW))).toEqual(closed);
    expect(await answer(await handleHangWish(post({ wish: 2 }), store, NOW))).toEqual(closed);
    expect((await store.read(SEASON)).total).toBe(0);
  });

  it("그 밖의 저장소 오류는 숨기지 않는다", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = { ...createMemoryWishStore(), read: async () => Promise.reject(new Error("disk I/O error")) };
    expect((await handleReadWishes(broken, NOW)).status).toBe(500);
    expect(log).toHaveBeenCalled();
  });
});

describe("남기는 것", () => {
  it("표에는 철·소원·장수·시간대·차례 칸만 있다", async () => {
    const columns = await tableColumns(sqliteD1());
    expect(columns.bell_wish_lines).toEqual(["season", "hung", "recent"]);
    expect(columns.bell_wish_counts).toEqual(["season", "wish", "hung"]);
    expect(columns.bell_wish_hours).toEqual(["season", "hour", "wish", "hung"]);
  });

  it("걸린 때는 한국 시각의 시간까지만 남는다", () => {
    expect(wishHour(NOW)).toBe(HOUR);
    expect(wishHour(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01T00");
  });
});
