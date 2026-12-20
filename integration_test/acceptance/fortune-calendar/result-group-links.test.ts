// @vitest-environment node
/**
 * 결과 페이지의 그룹 링크는 소유 브라우저에만, 지금 든 그룹만 보이는지 본다. TC-fortune-calendar-069.
 * 결과 r-a 가 G1(2027-02-01)·G2(2027-02-02)·G3(2027-02-03)을 만들고 G2 에서 나갔으며 G3 은 지웠다. G1 에는 r-b 가 초대로 들어왔다.
 * 기준 시각은 2027-03-02. 소유 쿠키가 있는 A·B 의 렌더에 그룹 링크가 먼저 보인다는 사실을 앞세우고 쿠키 없는 렌더의 부재를 본다.
 *
 * Key 는 화면 명세 05 의 레지스트리와 먼저 맞춰 본다. 문구는 UXDR-0007 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.05.group_area  uxkey:ux.fortune_calendar.05.group_links  uxkey:ux.fortune_calendar.05.group_link_item
 *   uxkey:ux.fortune_calendar.05.group_link_role  uxkey:ux.fortune_calendar.05.create_button
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, expect, it, vi } from "vitest";

import { GROUP_AREA_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { groupPath } from "@/server/groups/group-actions";
import { getResultGroupArea } from "@/server/groups/result-group-area";

import { CANONICAL_GROUP_AREA, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { findAllByKey, parseHtml } from "../open-to-unlock/support/dom-reading";
import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { orderOfKeys, registryKey } from "./support/b07-page";
import { countKey, describeThrown, textsOfKeyAll } from "./support/b11-deep-reading";
import { prepareGroupWorld, renderResultFor } from "./support/b14-groups";
import { kstAt } from "./support/dates";
import { GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { SESSION_O, resetFortuneCalendar, sessionP } from "./support/module-mocks";
import { settle } from "./support/observe";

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
  { actual: fcKey("05", "group_area"), registry: "uxkey:ux.fortune_calendar.05.group_area" },
  { actual: fcKey("05", "group_links"), registry: "uxkey:ux.fortune_calendar.05.group_links" },
  { actual: fcKey("05", "group_link_item"), registry: "uxkey:ux.fortune_calendar.05.group_link_item" },
  { actual: fcKey("05", "group_link_role"), registry: "uxkey:ux.fortune_calendar.05.group_link_role" },
  { actual: fcKey("05", "create_button"), registry: "uxkey:ux.fortune_calendar.05.create_button" },
] as const;
const [GROUP_AREA, GROUP_LINKS, LINK_ITEM, LINK_ROLE, CREATE_BUTTON] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string, string, string];

const NOW = kstAt("2027-03-02", "12:00:00");
const G1_CREATED_AT = kstAt("2027-02-01", "10:00:00");
const G2_CREATED_AT = kstAt("2027-02-02", "10:00:00");
const G1_LABEL = "2027년 2월 1일에 만든 그룹";

/** 링크 항목마다 안의 첫 링크 또는 자신의 href 를 문서 순서로 모은다. */
function hrefsOfItems(html: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, LINK_ITEM).map((node) => node.getAttribute("href") ?? node.querySelector("a")?.getAttribute("href") ?? "");
  } finally {
    close();
  }
}

it("TC-fortune-calendar-069 결과 페이지의 그룹 링크는 소유 브라우저에만, 지금 든 그룹만 보인다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_AREA_MESSAGES_KO), CANONICAL_GROUP_AREA);
  expectMessagesEqual({ g1Label: GROUP_AREA_MESSAGES_KO.linkLabel(G1_CREATED_AT) }, { g1Label: G1_LABEL });
  expect(groupPath("ko", GROUP_IDS.G1), "그룹 주소 함수").toBe(`/ko/group/${GROUP_IDS.G1}`);

  // G1: A 가 만들고 B 가 들어왔다. G2: A 가 나가 C 만 남았다. G3: 지워져 저장소에 없다.
  prepareGroupWorld({
    now: NOW,
    groups: [
      { id: GROUP_IDS.G1, creatorResultId: "r-a", createdAt: G1_CREATED_AT, nextMemberNo: 3 },
      { id: GROUP_IDS.G2, creatorResultId: "r-a", createdAt: G2_CREATED_AT, nextMemberNo: 4 },
    ],
    members: [
      { groupId: GROUP_IDS.G1, resultId: "r-a", memberNo: 1, joinedAt: G1_CREATED_AT },
      { groupId: GROUP_IDS.G1, resultId: "r-b", memberNo: 2, joinedAt: kstAt("2027-02-01", "11:00:00") },
      { groupId: GROUP_IDS.G2, resultId: "r-c", memberNo: 3, joinedAt: G2_CREATED_AT },
    ],
  });
  const g1Path = groupPath("ko", GROUP_IDS.G1);

  // A 쿠키: 지금 든 그룹 G1 하나만, 내가 만든 그룹으로 보인다.
  const sessionA = sessionP(["r-a"]);
  const asA = await renderResultFor("r-a", sessionA);
  expect(
    {
      links: countKey(asA.html, LINK_ITEM),
      hrefs: hrefsOfItems(asA.html),
      labels: textsOfKeyAll(asA.html, LINK_ITEM),
      roles: textsOfKeyAll(asA.html, LINK_ROLE),
      createBelowLinks: orderOfKeys(asA.html, [GROUP_LINKS, CREATE_BUTTON]).every((at, index, all) => at >= 0 && (index === 0 || at > (all[0] ?? -1))),
      thrown: describeThrown(asA.thrown),
    },
    "A 쿠키 렌더의 그룹 링크",
  ).toEqual({ links: 1, hrefs: [g1Path], labels: [G1_LABEL], roles: [CANONICAL_GROUP_AREA.roleCreator], createBelowLinks: true, thrown: "null" });

  // B 쿠키: G1 하나, 초대받아 들어간 그룹으로 보인다.
  const asB = await renderResultFor("r-b", sessionP(["r-b"]));
  expect(
    {
      links: countKey(asB.html, LINK_ITEM),
      hrefs: hrefsOfItems(asB.html),
      roles: textsOfKeyAll(asB.html, LINK_ROLE),
      createBelowLinks: orderOfKeys(asB.html, [GROUP_LINKS, CREATE_BUTTON]).every((at, index, all) => at >= 0 && (index === 0 || at > (all[0] ?? -1))),
    },
    "B 쿠키 렌더의 그룹 링크",
  ).toEqual({ links: 1, hrefs: [g1Path], roles: [CANONICAL_GROUP_AREA.roleInvited], createBelowLinks: true });

  // 쿠키 없는 브라우저: 그룹 자리도 그룹 주소도 없다.
  const areaForA = await settle(() => getResultGroupArea("r-a", "ko", cookieHeaderOf(sessionA)));
  expect(areaForA.ok ? areaForA.value?.links.map((link) => link.groupId) : describeThrown(areaForA.thrown), "A 쿠키의 getResultGroupArea").toEqual([GROUP_IDS.G1]);
  for (const id of ["r-a", "r-b"]) {
    const anonymous = await renderResultFor(id, SESSION_O);
    expect(countKey(anonymous.html, GROUP_AREA), `쿠키 없는 ${id} 렌더의 그룹 자리`).toBe(0);
    for (const groupId of [GROUP_IDS.G1, GROUP_IDS.G2, GROUP_IDS.G3]) {
      expect(anonymous.html.includes(groupId), `쿠키 없는 ${id} 렌더의 그룹 주소 ${groupId}`).toBe(false);
    }
    const area = await settle(() => getResultGroupArea(id, "ko", null));
    expect(area.ok ? area.value : describeThrown(area.thrown), `쿠키 없는 ${id} 의 getResultGroupArea`).toBeNull();
  }
});
