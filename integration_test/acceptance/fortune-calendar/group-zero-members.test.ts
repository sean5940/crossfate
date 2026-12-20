// @vitest-environment node
/**
 * TC-fortune-calendar-085: 멤버가 0명이 된 그룹은 저장소에서 지워지고 그 주소·초대 링크·들어오기·결제 시작이 그룹 없음이다.
 * 그룹 저장소 셋(메모리·D1·파일)에서 같은 단언을 돈다. 경우마다 저장소를 새로 seed 한다.
 * 마지막 멤버가 나가거나 결과를 지우면 그룹이 사라지고 동시에 들어오는 요청이 와도 멤버 0명인 그룹 행이 남지 않는다.
 * 스텁 위에서는 그룹 없음 표시가 저절로 나올 수 있다.
 * 그래서 나가기 전 A 가 07.group_page 를 본다는 대조군을 저장소마다 가장 먼저 단언한다.
 * 파일 저장소 seed 가 서지 않으면 expect 로 실패한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 그룹 없음 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.group_page  uxkey:ux.fortune_calendar.07.no_group_notice  uxkey:ux.fortune_calendar.06.no_group_notice
 *   uxkey:ux.fortune_calendar.06.group_exists_notice  uxkey:ux.fortune_calendar.06.join_form  uxkey:ux.fortune_calendar.06.birth_input
 *   uxkey:ux.fortune_calendar.07.member_card  uxkey:ux.fortune_calendar.07.solo_notice  uxkey:ux.fortune_calendar.07.invite_link
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";
import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { CANONICAL_GROUP_PAGE, CANONICAL_JOIN, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, hrefOfKey, keyOf, startDeps, textsOfKeyAll } from "./support/b11-deep-reading";
import { ALL_GROUP_STORE_KINDS, asMember, postJoin, postLeave } from "./support/b15-groups";
import { GROUP_NOW, groupViewOf, memberViewOf, renderGroup, sessionOf } from "./support/b17-group-env";
import { openZeroWorld, rowsOf } from "./support/b19-zero-world";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, usePersons } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { countingRequester } from "./support/stubs";

vi.setConfig({ testTimeout: 120_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("07", "group_page"), registry: "uxkey:ux.fortune_calendar.07.group_page" },
  { actual: fcKey("07", "no_group_notice"), registry: "uxkey:ux.fortune_calendar.07.no_group_notice" },
  { actual: fcKey("06", "no_group_notice"), registry: "uxkey:ux.fortune_calendar.06.no_group_notice" },
  { actual: fcKey("06", "group_exists_notice"), registry: "uxkey:ux.fortune_calendar.06.group_exists_notice" },
  { actual: fcKey("06", "join_form"), registry: "uxkey:ux.fortune_calendar.06.join_form" },
  { actual: fcKey("06", "birth_input"), registry: "uxkey:ux.fortune_calendar.06.birth_input" },
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
  { actual: fcKey("07", "solo_notice"), registry: "uxkey:ux.fortune_calendar.07.solo_notice" },
  { actual: fcKey("07", "invite_link"), registry: "uxkey:ux.fortune_calendar.07.invite_link" },
] as const;

const NO_GROUP = "이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.";
const GONE_ELEMENTS = [
  ["06", "group_exists_notice"],
  ["06", "join_form"],
  ["06", "birth_input"],
  ["07", "member_card"],
  ["07", "solo_notice"],
  ["07", "invite_link"],
] as const;

const G1 = GROUP_IDS.G1;
const G2 = GROUP_IDS.G2;
const G3 = GROUP_IDS.G3;
const NEW_BIRTH = { year: 1996, month: 8, day: 9 } as const;

/** 한 응답이 그룹 없음 표시뿐인지 읽어 어긋난 곳을 글자로 모은다. */
function noGroupProblems(html: string, thrown: unknown): string[] {
  const problems: string[] = [];
  const notices = [...textsOfKeyAll(html, keyOf("07", "no_group_notice")), ...textsOfKeyAll(html, keyOf("06", "no_group_notice"))];
  if (JSON.stringify(notices) !== JSON.stringify([NO_GROUP])) problems.push(`그룹 없음 문구 ${JSON.stringify(notices)} (렌더 던짐: ${describeThrown(thrown)})`);
  for (const [screen, element] of GONE_ELEMENTS) {
    const count = countKey(html, keyOf(screen, element));
    if (count !== 0) problems.push(`${screen}.${element} ${count}개`);
  }
  return problems;
}

async function renderAllNoGroup(groupId: string, who: readonly (readonly ["A" | "B" | "쿠키 없음", ReturnType<typeof sessionOf>])[], label: string): Promise<void> {
  for (const [name, session] of who) {
    for (const [where, extra] of [["그룹 주소", {}], ["초대 링크", { name: "group-join-page" as const }]] as const) {
      const rendered = await renderGroup(session, groupId, extra);
      expect(noGroupProblems(rendered.html, rendered.thrown), `${label} ${name} 의 ${where}`).toEqual([]);
    }
  }
}

it("TC-fortune-calendar-085 멤버가 0명이 된 그룹은 저장소에서 지워지고 그 주소·초대 링크·들어오기·결제 시작이 그룹 없음이다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual(textOnly(JOIN_MESSAGES_KO), CANONICAL_JOIN);
  expectMessagesEqual({ noGroup: GROUP_PAGE_MESSAGES_KO.noGroup, joinNoGroup: JOIN_MESSAGES_KO.noGroup }, { noGroup: NO_GROUP, joinNoGroup: NO_GROUP });

  const everyone = [
    ["A", sessionOf("A")],
    ["B", sessionOf("B")],
    ["쿠키 없음", sessionOf()],
  ] as const;

  for (const kind of ALL_GROUP_STORE_KINDS) {
    const label = `[${kind}]`;

    // (가)(나)(다)(라)(마): G1·G2 를 비운다.
    const world = await openZeroWorld(watch, kind, [
      { groupId: G1, members: ["A", "B"] },
      { groupId: G2, members: ["A", "B"] },
    ]);
    try {
      // 대조군: 나가기 전 A 는 07.group_page 를 본다.
      const before = await renderGroup(sessionOf("A"), G1);
      expect(countKey(before.html, keyOf("07", "group_page")), `${label} 나가기 전 A 의 07.group_page (렌더 던짐: ${describeThrown(before.thrown)})`).toBe(1);

      const leftB = await postLeave(G1, asMember(["r-b"]));
      expect(leftB.status, `${label} (가) B 의 나가기 (던짐: ${leftB.thrown ?? "없음"})`).toBe(200);
      expect(leftB.json, `${label} (가) B 의 나가기 응답`).toEqual({ status: "left", groupDeleted: false });
      const leftA = await postLeave(G1, asMember(["r-a"]));
      expect(leftA.status, `${label} (가) A 의 나가기 (던짐: ${leftA.thrown ?? "없음"})`).toBe(200);
      expect(leftA.json, `${label} (가) A 의 나가기 응답`).toEqual({ status: "left", groupDeleted: true });
      expect(await world.store.findGroup(G1), `${label} (가) G1 그룹 행`).toBeNull();
      expect(await world.store.listMembers(G1), `${label} (가) G1 멤버 행`).toEqual([]);
      expect(await rowsOf(world, G1), `${label} (가) G1 SQL 행 수`).toEqual(world.raw === null ? null : { groups: 0, members: 0 });

      // (나) G2: A 가 나가고 B 의 결과를 지운다.
      const leftA2 = await postLeave(G2, asMember(["r-a"]));
      expect(leftA2.json?.groupDeleted, `${label} (나) A 의 나가기 응답 groupDeleted (던짐: ${leftA2.thrown ?? "없음"})`).toBe(false);
      const removeSpy = vi.spyOn(world.store, "removeResultEverywhere");
      usePersons(groupPersonSource({ missing: ["r-b"] }));
      await settle(() => onResultDeleted("r-b", { groups: world.store }));
      const removed = await removeSpy.mock.results[0]?.value;
      expect(removed?.deletedGroupIds, `${label} (나) removeResultEverywhere 의 deletedGroupIds`).toEqual([G2]);
      expect(await world.store.findGroup(G2), `${label} (나) G2 그룹 행`).toBeNull();
      expect(await world.store.listMembers(G2), `${label} (나) G2 멤버 행`).toEqual([]);
      expect(await rowsOf(world, G2), `${label} (나) G2 SQL 행 수`).toEqual(world.raw === null ? null : { groups: 0, members: 0 });

      // (다) 지워진 두 그룹의 주소와 초대 링크는 그룹 없음뿐이다.
      for (const groupId of [G1, G2]) await renderAllNoGroup(groupId, everyone, `${label} (다) ${groupId}`);

      // (라) 지워진 G1 에 들어오기.
      const joined = await postJoin(G1, fixtureJoinForm({ requestId: "j9", locale: "ko", birth: NEW_BIRTH }));
      expect(joined.status, `${label} (라) 들어오기 상태 (던짐: ${joined.thrown ?? "없음"})`).toBe(404);
      expect(joined.json, `${label} (라) 들어오기 응답`).toEqual({ status: "no_group" });
      expect(joined.setCookie, `${label} (라) Set-Cookie`).toBeNull();
      expect(world.env.creator.creates.length + world.env.creator.removes.length, `${label} (라) 결과 만들기·지우기 호출`).toBe(0);
      expect(await world.store.findGroup(G1), `${label} (라) 뒤 G1 그룹 행`).toBeNull();
      expect(await world.store.listMembers(G1), `${label} (라) 뒤 G1 멤버 행`).toEqual([]);

      // (마) 지워진 G1 의 결제 시작.
      const requester = countingRequester();
      const started = await settle(() =>
        startPeriodPurchase({ product: "group-deep", subjectId: G1, locale: "ko" }, asMember(["r-a"]), {
          ...startDeps(world.env.purchases, GROUP_NOW, requester.requester),
          groups: world.store,
          owners: { ownedResultIds: async () => ["r-a"] },
        }),
      );
      expect(started.ok ? started.value : { thrown: describeThrown(started.thrown) }, `${label} (마) 결제 시작`).toEqual({ status: "error", code: "not_found" });
      expect(requester.calls, `${label} (마) 결제 요청`).toHaveLength(0);
      expect(await world.env.purchases.listPeriodPurchases({ product: "group-deep", subjectId: G1 }), `${label} (마) 새 구매 행`).toEqual([]);
    } finally {
      world.dispose();
    }

    // (바) G3: A 와 B 가 나가도 C 가 남아 그룹이 유지된다.
    const last = await openZeroWorld(watch, kind, [{ groupId: G3, members: ["A", "B", "C"] }]);
    try {
      const leftA = await postLeave(G3, asMember(["r-a"]));
      const leftB = await postLeave(G3, asMember(["r-b"]));
      expect(leftA.json?.groupDeleted, `${label} (바) A 의 나가기 groupDeleted (던짐: ${leftA.thrown ?? "없음"})`).toBe(false);
      expect(leftB.json?.groupDeleted, `${label} (바) B 의 나가기 groupDeleted (던짐: ${leftB.thrown ?? "없음"})`).toBe(false);
      expect(await last.store.findGroup(G3), `${label} (바) G3 그룹 행`).not.toBeNull();
      expect(await last.store.countMembers(G3), `${label} (바) G3 멤버 수`).toBe(1);
      const forC = await renderGroup(sessionOf("C"), G3);
      expect(countKey(forC.html, keyOf("07", "solo_notice")), `${label} (바) C 의 혼자인 그룹 안내 (렌더 던짐: ${describeThrown(forC.thrown)})`).toBe(1);
      expect(hrefOfKey(forC.html, keyOf("07", "invite_link")), `${label} (바) C 의 초대 링크`).toBe(`/ko/group/${G3}/join`);
      expect(countKey(forC.html, keyOf("07", "member_card")), `${label} (바) C 의 동료 카드`).toBe(0);
      const viewC = memberViewOf(await groupViewOf(sessionOf("C"), G3));
      expect(viewC?.isLastMember ?? "member 뷰 아님", `${label} (바) C 뷰의 isLastMember`).toBe(true);
    } finally {
      last.dispose();
    }

    // (사) 마지막 멤버의 나가기와 쿠키 없는 들어오기가 동시에 온다. 저장소마다 열 번 되풀이한다.
    for (let round = 1; round <= 10; round += 1) {
      const raced = await openZeroWorld(watch, kind, [{ groupId: G1, members: ["A"] }]);
      try {
        const cookieA = asMember(["r-a"]);
        const [leave, join] = await Promise.all([
          postLeave(G1, cookieA),
          postJoin(G1, fixtureJoinForm({ requestId: `race-${round}`, locale: "ko", birth: NEW_BIRTH })),
        ]);
        const tag = `${label} (사) ${round}번째`;
        const group = await raced.store.findGroup(G1);
        const members = await raced.store.listMembers(G1);
        const count = await raced.store.countMembers(G1);
        expect(group !== null && count === 0, `${tag} 멤버 0명인 그룹 행이 남음`).toBe(false);
        if (leave.json?.groupDeleted === true) {
          expect({ join: join.status, body: join.json, cookie: join.setCookie }, `${tag} 나가기가 먼저 지운 경우의 들어오기`).toEqual({ join: 404, body: { status: "no_group" }, cookie: null });
          expect(group, `${tag} 그룹 행`).toBeNull();
          expect(members, `${tag} 멤버 행`).toEqual([]);
          expect(raced.env.creator.creates.length, `${tag} create 수와 remove 수`).toBe(raced.env.creator.removes.length);
        } else {
          expect({ join: join.status, body: join.json?.status, leave: leave.json?.groupDeleted }, `${tag} 들어오기가 먼저 이긴 경우 (나가기 던짐: ${leave.thrown ?? "없음"})`).toEqual({ join: 200, body: "joined", leave: false });
          expect(group, `${tag} 그룹 행`).not.toBeNull();
          expect(members.map((member) => member.memberNo), `${tag} 멤버 번호`).toEqual([2]);
        }
      } finally {
        raced.dispose();
      }
    }

    // (아) 결과만 지워지고 onResultDeleted 는 불리지 않은 경우: 볼 때 거른다.
    const filtered = await openZeroWorld(watch, kind, [{ groupId: G2, members: ["A", "B"] }]);
    try {
      const leftA = await postLeave(G2, asMember(["r-a"]));
      expect(leftA.json?.groupDeleted, `${label} (아) A 의 나가기 groupDeleted (던짐: ${leftA.thrown ?? "없음"})`).toBe(false);
      usePersons(groupPersonSource({ missing: ["r-b"] }));
      await renderAllNoGroup(G2, [everyone[1], everyone[2]], `${label} (아)`);
      const view = await groupViewOf(sessionOf("B"), G2);
      expect(view.ok ? view.value.kind : { thrown: describeThrown(view.thrown) }, `${label} (아) B 의 getGroupView`).toBe("no_group");
      const joined = await postJoin(G2, fixtureJoinForm({ requestId: "j10", locale: "ko", birth: NEW_BIRTH }));
      expect(joined.status, `${label} (아) 들어오기 상태 (던짐: ${joined.thrown ?? "없음"})`).toBe(404);
      expect(joined.json, `${label} (아) 들어오기 응답`).toEqual({ status: "no_group" });
      expect(filtered.env.creator.creates, `${label} (아) 결과 만들기 호출`).toHaveLength(0);
    } finally {
      filtered.dispose();
    }
  }
});
