// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { HOLD_DURATION_MS } from "@/components/omikuji/gauge";

import { HOLD_ADVANCE_MS, createOmikujiTestWorld, omikujiPageDeps, seedOmikujiDraw } from "../omikuji";

const TOKEN = "b".repeat(32);
const DAY = "2026-12-01";
const LATER_AT = new Date("2026-12-01T03:00:00.000Z");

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

  it("페이지 의존성은 세계의 저장소와 시계를 쓰고 토큰은 쿠키 머리글로 싣는다", () => {
    const world = createOmikujiTestWorld({ db });

    const deps = omikujiPageDeps(world, { token: TOKEN });

    expect(deps.store).toBe(world.store);
    expect(deps.clock).toBe(world.clock);
    expect(deps.cookieHeader).toBe(`omikuji_token=${TOKEN}`);
    expect(omikujiPageDeps(world, {}).cookieHeader).toBeNull();
  });
});

describe("메모리 시험 세계", () => {
  it("시계를 옮기면 이후 now 가 옮긴 시각을 낸다", () => {
    const world = createOmikujiTestWorld({ now: new Date("2026-12-01T00:00:00.000Z") });

    world.clock.set(LATER_AT);

    expect(world.clock.now()).toEqual(LATER_AT);
  });

  it("누르고 있기 시험이 앞당길 값은 게이지 시간보다 길다", () => {
    expect(HOLD_ADVANCE_MS).toBeGreaterThan(HOLD_DURATION_MS);
  });
});
