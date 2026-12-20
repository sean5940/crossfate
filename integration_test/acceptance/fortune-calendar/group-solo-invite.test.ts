// @vitest-environment node
/**
 * 혼자인 그룹은 궁합 목록 대신 초대 안내를 보이는지 본다. TC-fortune-calendar-037.
 * 만든 사람 A 만 있는 그룹 G 를 A 의 쿠키로 그린 뒤 B 가 들어온 다음 다시 그린다.
 *
 * Key 는 화면 명세 07 의 레지스트리와 먼저 맞춰 본다. 안내 문구는 UXDR-0007 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.07.solo_notice  uxkey:ux.fortune_calendar.07.invite_link_label
 *   uxkey:ux.fortune_calendar.07.invite_link  uxkey:ux.fortune_calendar.07.member_card
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { invitePath } from "@/server/groups/group-actions";

import { sessionP } from "../open-to-unlock/support/sessions";
import { registryKey, textOfKey } from "./support/b07-page";
import { countKey, describeThrown, hrefOfKey } from "./support/b11-deep-reading";
import { GROUP_NOW, prepareGroupWorld, renderGroupPage } from "./support/b14-groups";
import { GROUP_CREATED_AT, GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { uxKeysInOrder } from "./support/render";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
  { actual: fcKey("07", "solo_notice"), registry: "uxkey:ux.fortune_calendar.07.solo_notice" },
  { actual: fcKey("07", "invite_link_label"), registry: "uxkey:ux.fortune_calendar.07.invite_link_label" },
  { actual: fcKey("07", "invite_link"), registry: "uxkey:ux.fortune_calendar.07.invite_link" },
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
] as const;
const [SOLO_NOTICE, INVITE_LABEL, INVITE_LINK, MEMBER_CARD] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string, string];

const SOLO_TEXT = "지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.";
const GROUP_ID = GROUP_IDS.G;

describe("혼자인 그룹", () => {
  it("TC-fortune-calendar-037 혼자인 그룹은 궁합 목록 대신 초대 안내를 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual({ solo: GROUP_PAGE_MESSAGES_KO.solo }, { solo: SOLO_TEXT });

    const { groups } = prepareGroupWorld({
      groups: [{ id: GROUP_ID, creatorResultId: "r-a", createdAt: GROUP_CREATED_AT, nextMemberNo: 2 }],
      members: [{ groupId: GROUP_ID, resultId: "r-a", memberNo: 1, joinedAt: GROUP_CREATED_AT }],
    });
    const expectedInvite = `/ko/group/${GROUP_ID}/join`;

    // 혼자일 때: 안내와 그 바로 아래 초대 링크가 있고 궁합 카드는 없다.
    const solo = await renderGroupPage(GROUP_ID, sessionP(["r-a"]));
    const order = uxKeysInOrder(solo.html).filter((key) => [SOLO_NOTICE, INVITE_LABEL, INVITE_LINK].includes(key));
    expect(invitePath("ko", GROUP_ID), "초대 주소 함수").toBe(expectedInvite);
    expect(
      {
        notice: textOfKey(solo.html, SOLO_NOTICE),
        order,
        inviteHref: hrefOfKey(solo.html, INVITE_LINK),
        inviteLinks: countKey(solo.html, INVITE_LINK),
        cards: countKey(solo.html, MEMBER_CARD),
      },
      "혼자인 그룹의 화면",
    ).toEqual({ notice: SOLO_TEXT, order: [SOLO_NOTICE, INVITE_LABEL, INVITE_LINK], inviteHref: expectedInvite, inviteLinks: 1, cards: 0 });

    // 한 사람이 들어온 뒤: 카드가 하나 생기고 안내가 사라진다.
    const added = await settle(() => groups.addMember({ groupId: GROUP_ID, resultId: "r-b", requestId: "j1", now: GROUP_NOW }));
    expect(added.ok ? added.value.result : describeThrown(added.thrown), "한 사람 추가").toBe("added");
    const pair = await renderGroupPage(GROUP_ID, sessionP(["r-a"]));
    expect({ cards: countKey(pair.html, MEMBER_CARD), notices: countKey(pair.html, SOLO_NOTICE) }, "동료가 들어온 뒤의 화면").toEqual({ cards: 1, notices: 0 });
  });
});
