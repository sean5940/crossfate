// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { HOLD_DURATION_MS } from "@/components/omikuji/gauge";
import { loadSharedView } from "@/server/omikuji/result-view";

import {
  HOLD_ADVANCE_MS,
  createOmikujiTestWorld,
  omikujiPageDeps,
  seedOmikujiBurn,
  seedOmikujiDraw,
} from "../omikuji";

const TOKEN = "b".repeat(32);
const DAY = "2026-12-01";
const BURNED_AT = new Date("2026-12-01T03:00:00.000Z");

describe.each(["memory", "sqlite", "file"] as const)("시험 세계(%s)", (db) => {
  it("뽑기를 넣으면 그 토큰·날짜·회차로 다시 읽힌다", async () => {
    const world = createOmikujiTestWorld({ db });

    const seeded = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "daehyung", verseNo: 2 });

    expect(await world.store.findDraw(TOKEN, DAY, 1)).toEqual(seeded);
    expect(seeded).toMatchObject({ grade: "daehyung", verseNo: 2, drawIndex: 1, kstDay: DAY, token: TOKEN });
  });

  it("두 번째 회차를 넣으면 앞 회차가 채워져 그날 쓴 횟수가 둘이다", async () => {
    const world = createOmikujiTestWorld({ db });

    const seeded = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 2, grade: "daeun" });

    expect(seeded.drawIndex).toBe(2);
    expect(await world.store.countDraws(TOKEN, DAY)).toBe(2);
  });

  it("이미 있는 회차를 다시 넣으면 던진다", async () => {
    const world = createOmikujiTestWorld({ db });
    await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "daeun" });

    await expect(seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "soun" })).rejects.toThrow();
  });

  it("글 번호를 주지 않으면 그 단계에서 뽑히지 않는 글이 아닌 첫 글로 넣는다", async () => {
    const world = createOmikujiTestWorld({ db });

    const seeded = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "botong" });

    expect(seeded.verseNo).toBe(1);
  });

  it("광고 모드를 고르면 광고 단위 경로가 든 설정이고 결제와 미설정은 결제 모드다", () => {
    const world = createOmikujiTestWorld({ db });

    const ad = omikujiPageDeps(world, { mode: "ad" }).config;
    const pay = omikujiPageDeps(world, { mode: "pay" }).config;
    const unset = omikujiPageDeps(world, { mode: "unset" }).config;

    expect(ad?.mode).toBe("ad");
    expect(typeof ad?.unitPath).toBe("string");
    expect([pay?.mode, unset?.mode]).toEqual(["pay", "pay"]);
  });

  it("페이지 의존성은 세계의 저장소와 시계를 쓰고 토큰은 쿠키 머리글로 싣는다", () => {
    const world = createOmikujiTestWorld({ db });

    const deps = omikujiPageDeps(world, { token: TOKEN });

    expect(deps.store).toBe(world.store);
    expect(deps.burns).toBe(world.burns);
    expect(deps.clock).toBe(world.clock);
    expect(deps.cookieHeader).toBe(`omikuji_token=${TOKEN}`);
    expect(omikujiPageDeps(world, {}).cookieHeader).toBeNull();
  });

  it("태운 기록을 시드해도 던지지 않는다", async () => {
    const world = createOmikujiTestWorld({ db });
    const seeded = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "daehyung" });

    await expect(seedOmikujiBurn(world, { drawId: seeded.drawId, burnedAt: BURNED_AT })).resolves.toBeUndefined();
  });
});

describe("메모리 시험 세계의 태운 기록", () => {
  it("태운 기록을 시드하면 그 뽑기의 태운 시각이 남고 공유 보기가 재 상태로 읽는다", async () => {
    const world = createOmikujiTestWorld({ db: "memory" });
    const seeded = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "daehyung" });
    const shareId = await world.store.ensureShareId(seeded.drawId);

    await seedOmikujiBurn(world, { drawId: seeded.drawId, burnedAt: BURNED_AT });

    expect(await world.burns.findBurn(seeded.drawId)).toEqual(BURNED_AT);
    expect((await loadSharedView(shareId, omikujiPageDeps(world, {})))?.burned).toBe(true);
  });

  it("시계를 옮기면 이후 now 가 옮긴 시각을 낸다", () => {
    const world = createOmikujiTestWorld({ now: new Date("2026-12-01T00:00:00.000Z") });

    world.clock.set(BURNED_AT);

    expect(world.clock.now()).toEqual(BURNED_AT);
  });

  it("누르고 있기 시험이 앞당길 값은 게이지 시간보다 길다", () => {
    expect(HOLD_ADVANCE_MS).toBeGreaterThan(HOLD_DURATION_MS);
  });
});
