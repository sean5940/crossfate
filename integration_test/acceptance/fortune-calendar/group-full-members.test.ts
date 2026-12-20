// @vitest-environment node
/**
 * TC-fortune-calendar-030: 열한 번째 사람은 들어오지 못하고 동시 들어오기도 열 명을 넘지 않는다.
 * 그룹 저장소 셋(메모리·D1·파일)에서 같은 단언을 돈다. 동시 경우의 `ResultCreator` 대역은 `create` 둘이 모일 때까지 첫 응답을 붙잡아
 * 두 요청이 모두 멤버 수 확인을 지나 열 번째 자리를 다투게 한다. 파일 저장소 seed 가 서지 않으면 expect 로 실패한다.
 * 가득 찬 응답을 받은 들어오기 폼은 jsdom 창을 직접 만들어(support/b15-dom.ts) 눌러 본다.
 *
 * Key 는 레지스트리와, 문구는 UXDR-0007 2절 표와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.06.full_notice  uxkey:ux.fortune_calendar.06.join_form  uxkey:ux.fortune_calendar.06.birth_input
 *   uxkey:ux.fortune_calendar.06.join_button
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { JoinForm } from "@/components/fortune-calendar/JoinForm";
import { JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { GROUP_MAX_MEMBERS } from "@/server/groups/group-store";
import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { stubFetch } from "../open-to-unlock/support/fetch-swap";
import { React } from "../open-to-unlock/support/web-modules";

import { keysIn, keyedIn, tick, withDom } from "./support/b15-dom";
import { ALL_GROUP_STORE_KINDS, gatedCreator, groupWorldOf, postJoin } from "./support/b15-groups";
import type { GroupSeed } from "./support/b15-groups";
import { kstAt } from "./support/dates";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import {
  resetFortuneCalendar,
  useCreator,
  useGroups,
  useNow,
  usePersons,
  usePurchases,
  useReleased,
} from "./support/module-mocks";
import { creatorDouble } from "./support/stubs";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
vi.setConfig({ testTimeout: 60_000 });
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
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [
  { actual: fcKey("06", "full_notice"), registry: "uxkey:ux.fortune_calendar.06.full_notice" },
  { actual: fcKey("06", "join_form"), registry: "uxkey:ux.fortune_calendar.06.join_form" },
  { actual: fcKey("06", "birth_input"), registry: "uxkey:ux.fortune_calendar.06.birth_input" },
  { actual: fcKey("06", "join_button"), registry: "uxkey:ux.fortune_calendar.06.join_button" },
] as const;

// UXDR-0007 2절 표의 들어오기 화면 가득 참 문구.
const FULL_NOTICE = "이 그룹은 10명이 모두 들어와 더 들어갈 수 없어요.";

const FULL = GROUP_IDS.G;
const NINE = GROUP_IDS.G1;
const RACE = GROUP_IDS.G2;

const memberIds = (prefix: string, count: number): string[] => Array.from({ length: count }, (_, index) => `${prefix}${String(index + 2).padStart(2, "0")}`);

const SEEDS: readonly GroupSeed[] = [
  { groupId: FULL, creator: "r-a", others: memberIds("r-f", 9) },
  { groupId: NINE, creator: "r-a", others: memberIds("r-n", 8) },
  { groupId: RACE, creator: "r-a", others: memberIds("r-c", 8) },
];

const BIRTH_FIRST = { year: 1996, month: 8, day: 9 } as const;
const BIRTH_SECOND = { year: 1997, month: 1, day: 2 } as const;

beforeEach(() => {
  useNow(kstAt("2027-03-02", "12:00:00"));
  useReleased(["week", "year", "group"]);
  usePurchases(createMemoryPurchaseStore([]));
  usePersons(groupPersonSource());
});

it("TC-fortune-calendar-030 열한 번째 사람은 들어오지 못하고 동시 들어오기도 열 명을 넘지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual({ full: JOIN_MESSAGES_KO.full }, { full: FULL_NOTICE });
  expect(GROUP_MAX_MEMBERS, "그룹 멤버 상한").toBe(10);

  for (const kind of ALL_GROUP_STORE_KINDS) {
    const world = await groupWorldOf(kind, SEEDS);
    try {
      useGroups(world.store);
      expect(await world.store.countMembers(FULL), `[${kind}] seed 가 찬 그룹`).toBe(10);

      // 열 명이 찬 그룹에 들어오기를 보내면 409 full 이고 쿠키도 결과도 만들지 않는다.
      const full = creatorDouble();
      useCreator(full.creator);
      const fullReply = await postJoin(FULL, fixtureJoinForm({ requestId: "j-full", locale: "ko", birth: BIRTH_FIRST }));
      expect(fullReply.thrown, `[${kind}] 가득 찬 그룹 응답 (던짐)`).toBeNull();
      expect(fullReply.status, `[${kind}] 가득 찬 그룹 상태`).toBe(409);
      expect(fullReply.json, `[${kind}] 가득 찬 그룹 본문`).toMatchObject({ status: "full" });
      expect(fullReply.setCookie, `[${kind}] 가득 찬 그룹 Set-Cookie`).toBeNull();
      expect(await world.store.countMembers(FULL), `[${kind}] 가득 찬 그룹 멤버 수`).toBe(10);
      expect(full.creates, `[${kind}] 가득 찬 그룹 create`).toHaveLength(0);
      expect(full.removes, `[${kind}] 가득 찬 그룹 remove`).toHaveLength(0);

      // 아홉 명 그룹에 하나가 들어오면 열 명이 된다.
      const nine = creatorDouble();
      useCreator(nine.creator);
      const nineReply = await postJoin(NINE, fixtureJoinForm({ requestId: "j-nine", locale: "ko", birth: BIRTH_FIRST }));
      expect(nineReply.status, `[${kind}] 아홉 명 그룹 상태`).toBe(200);
      expect(await world.store.countMembers(NINE), `[${kind}] 아홉 명 그룹 멤버 수`).toBe(10);

      // 아홉 명 그룹에 서로 다른 요청 둘이 동시에 들어오면 하나만 들어온다.
      const race = gatedCreator();
      useCreator(race.creator);
      const [first, second] = await Promise.all([
        postJoin(RACE, fixtureJoinForm({ requestId: "j-race-1", locale: "ko", birth: BIRTH_FIRST })),
        postJoin(RACE, fixtureJoinForm({ requestId: "j-race-2", locale: "ko", birth: BIRTH_SECOND })),
      ]);
      const replies = [first, second];
      expect(replies.map((reply) => reply.json?.status).sort(), `[${kind}] 동시 응답 종류`).toEqual(["full", "joined"]);
      const members = await world.store.listMembers(RACE);
      expect(members, `[${kind}] 동시 뒤 멤버 수`).toHaveLength(10);
      expect(new Set(members.map((member) => member.memberNo)).size, `[${kind}] 멤버 번호가 겹치지 않음`).toBe(10);
      expect(race.creates, `[${kind}] 동시 create`).toHaveLength(2);
      expect(race.timedOut, `[${kind}] 둘이 모이기 전에 붙잡은 요청을 시한으로 풀지 않았다`).toBe(false);
      const loser = replies.findIndex((reply) => reply.json?.status === "full");
      const loserBirth = loser === 0 ? BIRTH_FIRST : BIRTH_SECOND;
      const loserDate = `${loserBirth.year}-${String(loserBirth.month).padStart(2, "0")}-${String(loserBirth.day).padStart(2, "0")}`;
      expect(race.removes, `[${kind}] 동시 remove 는 가득 참을 받은 요청의 결과`).toEqual([`r-new-${loserDate}`]);
      expect(replies[loser]?.setCookie ?? null, `[${kind}] 동시 가득 참 응답 Set-Cookie`).toBeNull();
    } finally {
      world.dispose();
    }
  }

  // 가득 찬 응답을 받은 들어오기 폼은 폼 자리에 가득 참 문구만 두고 다시 시도 버튼을 두지 않는다.
  const rendered = await withDom(async ({ rtl }) => {
    const fetchFn = stubFetch(async () => Response.json({ status: "full" }, { status: 409 }));
    const { container } = rtl.render(React.createElement(JoinForm, { groupId: FULL, locale: "ko", messages: JOIN_MESSAGES_KO }));
    const input = keyedIn<HTMLInputElement>(container, "06", "birth_input");
    const button = keyedIn<HTMLButtonElement>(container, "06", "join_button");
    let noticeShown = true;
    if (input !== null && button !== null) {
      rtl.fireEvent.change(input, { target: { value: "1996-08-09" } });
      rtl.fireEvent.click(button);
      await rtl.waitFor(() => expect(keyedIn(container, "06", "full_notice")).not.toBeNull(), { timeout: 5000 }).catch(() => {
        noticeShown = false;
      });
    }
    await tick(20);
    return {
      noticeShown,
      requests: fetchFn.mock.calls.length,
      notice: keyedIn(container, "06", "full_notice")?.textContent?.trim() ?? null,
      keys: keysIn(container),
      buttons: container.querySelectorAll("button").length,
    };
  });
  expect(rendered.ok, `들어오기 폼을 그리지 못했다: ${rendered.ok ? "" : String(rendered.thrown)}`).toBe(true);
  const form = (rendered as { ok: true; value: { noticeShown: boolean; requests: number; notice: string | null; keys: string[]; buttons: number } }).value;
  expect(form.noticeShown, "가득 참 응답 뒤 5초 안에 가득 참 문구가 떴다").toBe(true);
  expect(form.requests, "폼이 보낸 요청 수").toBe(1);
  expect(form.notice, "폼 자리의 가득 참 문구").toBe(FULL_NOTICE);
  expect(form.keys, "가득 참 뒤 폼 자리에 남은 Key").toContain("ux.fortune_calendar.06.full_notice");
  expect(form.keys, "가득 참 뒤 들어가기 버튼 없음").not.toContain("ux.fortune_calendar.06.join_button");
  expect(form.buttons, "가득 참 뒤 다시 시도 버튼 없음").toBe(0);
});
