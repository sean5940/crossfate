// @vitest-environment node
/**
 * TC-fortune-calendar-062: 멤버로 알아볼 수 없는 브라우저는 그룹이 있다는 것과 들어오기 화면만 본다.
 * 멤버 A·B·C 그룹 G 에 B 의 연 그룹 상세 구매가 있다. 네 브라우저는 쿠키 없음, 다른 결과(r-z) 쿠키만 있음,
 * 나가기를 한 C 의 브라우저, 서명이 틀린 r-b 쿠키다.
 * 스텁 위에서는 멤버 화면 요소가 없는 것이 저절로 통과한다.
 * 그래서 멤버 쿠키 브라우저(B)가 07.group_page 를 본다는 대조군을 가장 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.group_page  uxkey:ux.fortune_calendar.06.group_exists_notice  uxkey:ux.fortune_calendar.06.join_form
 *   uxkey:ux.fortune_calendar.07.member_card  uxkey:ux.fortune_calendar.07.overall_score  uxkey:ux.fortune_calendar.07.year_line
 *   uxkey:ux.fortune_calendar.07.deep_member  uxkey:ux.fortune_calendar.07.axis_score  uxkey:ux.fortune_calendar.07.self_label
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { CANONICAL_GROUP_PAGE, CANONICAL_JOIN, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { OWNER_SECRET_FOR_TESTS, ownerCookieName, ownerCookieValue, sessionP } from "../open-to-unlock/support/sessions";
import type { BrowserSession } from "../open-to-unlock/support/sessions";
import { countKey, describeThrown, keyOf } from "./support/b11-deep-reading";
import { groupForbiddenParts, groupViewOf, mergeParts, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { buildPeriodForbidden, htmlToText, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { purchaseSeed } from "./support/purchases";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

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
  { actual: fcKey("06", "group_exists_notice"), registry: "uxkey:ux.fortune_calendar.06.group_exists_notice" },
  { actual: fcKey("06", "join_form"), registry: "uxkey:ux.fortune_calendar.06.join_form" },
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
  { actual: fcKey("07", "overall_score"), registry: "uxkey:ux.fortune_calendar.07.overall_score" },
  { actual: fcKey("07", "year_line"), registry: "uxkey:ux.fortune_calendar.07.year_line" },
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "axis_score"), registry: "uxkey:ux.fortune_calendar.07.axis_score" },
  { actual: fcKey("07", "self_label"), registry: "uxkey:ux.fortune_calendar.07.self_label" },
] as const;

/** 멤버 화면에만 있는 요소다. */
const MEMBER_ONLY = ["group_page", "member_card", "overall_score", "year_line", "deep_member", "axis_score", "self_label"] as const;

/** 서명이 틀린 r-b 쿠키 하나만 가진 브라우저다. 열쇠는 시험 열쇠와 다르다. */
function badSignatureSession(): BrowserSession {
  return { name: "P", cookies: new Map([[ownerCookieName("r-b"), ownerCookieValue("r-b", `${OWNER_SECRET_FOR_TESTS}-wrong`)]]) };
}

const BROWSERS: readonly { name: string; session: BrowserSession; memberKeys: readonly ("A" | "B" | "C")[] }[] = [
  { name: "쿠키 없음", session: sessionOf(), memberKeys: ["A", "B", "C"] },
  { name: "다른 결과 쿠키만", session: sessionP(["r-z"]), memberKeys: ["A", "B", "C"] },
  { name: "나간 C 의 브라우저", session: sessionOf("C"), memberKeys: ["A", "B"] },
  { name: "서명이 틀린 r-b 쿠키", session: badSignatureSession(), memberKeys: ["A", "B", "C"] },
];

it("TC-fortune-calendar-062 멤버로 알아볼 수 없는 브라우저는 그룹이 있다는 것과 들어오기 화면만 본다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual(textOnly(JOIN_MESSAGES_KO), CANONICAL_JOIN);

  const built = await settle(() =>
    buildPeriodForbidden(
      "세 멤버 기준",
      mergeParts(
        groupForbiddenParts({ viewer: "A", peers: ["B", "C"], year: 2027, yearLine: "exact" }),
        groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027, yearLine: "exact" }),
        groupForbiddenParts({ viewer: "C", peers: ["A", "B"], year: 2027, yearLine: "exact" }),
      ),
    ),
  );
  expect(built.ok, `금지 목록 조각이 하나 이상: ${built.ok ? "" : describeThrown(built.thrown)}`).toBe(true);
  if (!built.ok) return;
  const forbidden = built.value;

  const bought = [purchaseSeed("group-deep", "opened")];
  const worldFor = (memberKeys: readonly ("A" | "B" | "C")[]) => setupGroupWorld(watch, { members: memberKeys, purchases: bought });

  // 대조군: 멤버 쿠키 브라우저는 07.group_page 를 본다.
  const world = worldFor(["A", "B", "C"]);
  const control = await renderGroup(sessionOf("B"), world.groupId);
  expect(countKey(control.html, keyOf("07", "group_page")), `멤버 쿠키 브라우저의 07.group_page (렌더 던짐: ${describeThrown(control.thrown)})`).toBe(1);
  expect(leakedIn(forbidden, control.html), "멤버 쿠키 브라우저 화면의 금지 조각").not.toEqual([]);

  const violations: string[] = [];
  for (const browser of BROWSERS) {
    worldFor(browser.memberKeys);
    const group = await renderGroup(browser.session, world.groupId);
    const invite = await renderGroup(browser.session, world.groupId, { name: "group-join-page" });
    for (const [label, rendered] of [["그룹 주소", group], ["초대 링크", invite]] as const) {
      const where = `${browser.name} ${label}`;
      if (countKey(rendered.html, keyOf("06", "group_exists_notice")) !== 1) violations.push(`${where}: 06.group_exists_notice 가 하나가 아니다(렌더 던짐: ${describeThrown(rendered.thrown)})`);
      if (countKey(rendered.html, keyOf("06", "join_form")) !== 1) violations.push(`${where}: 06.join_form 이 하나가 아니다`);
      for (const element of MEMBER_ONLY) {
        if (countKey(rendered.html, keyOf("07", element)) > 0) violations.push(`${where}: 멤버 화면 요소 07.${element}`);
      }
      const leaked = leakedIn(forbidden, rendered.html);
      if (leaked.length > 0) violations.push(`${where}: 금지 조각 ${leaked.length}건`);
      if (/종합\s*\d+\s*점/.test(rendered.html) || /종합\s*\d+\s*점/.test(htmlToText(rendered.html))) violations.push(`${where}: 종합 점수 글자`);
    }
    const view = await groupViewOf(browser.session, world.groupId);
    const joinOnly = view.ok && view.value.kind === "join" && view.value.groupId === world.groupId && Object.keys(view.value).sort().join(",") === "groupId,kind";
    if (!joinOnly) violations.push(`${browser.name} 뷰: ${view.ok ? JSON.stringify(view.value) : describeThrown(view.thrown)}`);
  }
  expect(violations, "멤버로 알아볼 수 없는 브라우저가 본 것").toEqual([]);
});
