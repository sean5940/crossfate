/**
 * 픽스처 시드의 결과가 저장소에서 읽히는지 본다 (TASK-6 V5). 저장소는 이관을 모두 적용한 임시 DB 의 D1 구현이라 개발 서버의 `.data/` 는 건드리지 않는다.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { numberedD1 } from "@/lib/__tests__/numberedD1";
import { d1Store } from "@/lib/db/d1";
import { ownerCookieHeader } from "@/lib/ownership";
import { createD1GroupStore } from "@/server/groups/d1-group-store";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";

import { AUDIT_SCREENS, fillPathPlaceholders } from "../contrast-audit";
import { FIRST_VIEW_TARGETS } from "../first-view-check";
import { devOwnerCookieHeader, seedFixtures, SEED_P1_NICKNAME } from "../seed-fixtures";

// `lib/ownership.ts` 가 import 하는 요청 쿠키 모듈이다. 서명만 보므로 쿠키는 읽지 않는다.
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  vi.unstubAllEnvs();
});

function openWorld() {
  const db = numberedD1();
  return { db, store: d1Store(db), groups: createD1GroupStore(db) };
}

describe("픽스처 시드", () => {
  it("P1·P2 결과와 둘로 만든 궁합이 저장소에서 읽힌다", async () => {
    const { store, groups } = openWorld();

    const seeded = await seedFixtures({ store, groups });

    expect((await store.getReading(seeded.p1ResultId))?.nickname).toBe(SEED_P1_NICKNAME);
    expect((await store.getReading(seeded.p2ResultId))?.input.date).toBe("1985-11-03");
    expect(await store.getMatch(seeded.matchId)).toMatchObject({ a: seeded.p1ResultId, b: seeded.p2ResultId });
  });

  it("초대 아이디로 읽은 결과는 초대한 P1 의 결과다", async () => {
    const { store, groups } = openWorld();

    const seeded = await seedFixtures({ store, groups });

    expect((await store.getReading(seeded.inviteId))?.input.date).toBe("1990-05-17");
  });

  it("구매는 결제가 확인됐고 아직 열지 않은 P1 luck-deep 기록이다", async () => {
    const { db, store, groups } = openWorld();

    const seeded = await seedFixtures({ store, groups });

    expect(await store.findPurchase("luck-deep", seeded.p1ResultId)).toMatchObject({ settled: true, refundedAt: null });
    expect((await createD1PurchaseStore(db).findBySubject("luck-deep", seeded.p1ResultId))?.openedAt).toBeNull();
  });

  it("그룹은 P1 이 만든 것으로 읽힌다", async () => {
    const { store, groups } = openWorld();

    const seeded = await seedFixtures({ store, groups });

    expect((await groups.findGroup(seeded.groupId))?.creatorResultId).toBe(seeded.p1ResultId);
  });

  it("이미 시드한 저장소에 다시 넣어도 아이디가 겹치지 않는다", async () => {
    const { store, groups } = openWorld();

    const first = await seedFixtures({ store, groups });
    const second = await seedFixtures({ store, groups });

    const ids = [first, second].flatMap((seeded) => [seeded.p1ResultId, seeded.p2ResultId, seeded.matchId, seeded.groupId]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("소유 쿠키는 P1·P2 결과 아이디를 넘겨 받은 값이다", async () => {
    const { store, groups } = openWorld();

    const seeded = await seedFixtures({ store, groups, ownerCookie: async (ids) => ids.join("|") });

    expect(seeded.ownerCookie).toBe(`${seeded.p1ResultId}|${seeded.p2ResultId}`);
  });

  it("소유 쿠키를 만드는 함수가 없으면 빈 글이다", async () => {
    const { store, groups } = openWorld();

    const seeded = await seedFixtures({ store, groups });

    expect(seeded.ownerCookie).toBe("");
  });

  it("개발용 소유 쿠키는 앱이 만드는 소유 쿠키와 같은 값이다", async () => {
    vi.stubEnv("OWNER_SECRET", "probe-secret");

    expect(await devOwnerCookieHeader(["a1", "b2"])).toBe(await ownerCookieHeader(["a1", "b2"]));
  });

  it("OWNER_SECRET 이 비어 있어도 개발용 소유 쿠키는 개발 모드 앱의 기본 열쇠로 만든 값과 같다", async () => {
    vi.stubEnv("OWNER_SECRET", "");
    vi.stubEnv("NODE_ENV", "development");

    const cookie = await devOwnerCookieHeader(["a1", "b2"]);

    expect(cookie).not.toBe("");
    expect(cookie).toBe(await ownerCookieHeader(["a1", "b2"]));
  });

  it("두 점검 스크립트의 화면 주소 자리표시를 시드 출력으로 모두 채울 수 있다", async () => {
    const { store, groups } = openWorld();
    const seeded = await seedFixtures({ store, groups, ownerCookie: async () => "own_x=y" });

    const paths = [...AUDIT_SCREENS, ...FIRST_VIEW_TARGETS].map((screen) => screen.path);

    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect(() => fillPathPlaceholders(path, { ...seeded }), path).not.toThrow();
  });

  it("luck-deep 결제 점검 주소의 결과는 시드가 luck-deep 을 사 두지 않은 결과다", async () => {
    // 이미 산 결과의 결제 주소는 결과 화면으로 넘어가 결제 화면을 재지 못한다(TC-epic-20261104-047 서명 SGN-09).
    const { store, groups } = openWorld();
    const seeded = await seedFixtures({ store, groups });
    const screen = AUDIT_SCREENS.find((candidate) => candidate.id === "checkout-luck-deep");
    expect(screen).toBeDefined();

    const subjectId = /^\/result\/([^/]+)\/checkout$/.exec(fillPathPlaceholders(screen?.path ?? "", { ...seeded }))?.[1];

    expect(subjectId).toBeDefined();
    expect(await store.findPurchase("luck-deep", subjectId ?? "")).toBeNull();
  });
});
