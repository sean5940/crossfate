// @vitest-environment node
/**
 * 궁합 페이지 맨 앞에 결제와 상관없는 무료 한 줄 운세가 있는지 본다. TC-fortune-calendar-003.
 *
 * Key 는 화면 명세 01 의 레지스트리와, 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.week_area 부터 uxkey:ux.fortune_calendar.01.paid_notice 까지 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { kstWeekKey } from "@/server/fortune-calendar/kst-period";
import { weeklyLine } from "@/server/fortune-calendar/weekly-content";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";

import { findAllByKey, parseHtml } from "../open-to-unlock/support/dom-reading";
import { keysInside, orderOfKeys, prepareStores, registryKey, renderMatchPage, textOfKey, textsOfKey } from "./support/b07-page";
import { WEEK_DEEP_MESSAGES_CANONICAL, firstBlockText, weekDeepMessagesFlat } from "./support/b08-week-deep";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { PAIR_X } from "./support/pairs";

vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
  { actual: fcKey("01", "week_area"), registry: "uxkey:ux.fortune_calendar.01.week_area" },
  { actual: fcKey("01", "week_title"), registry: "uxkey:ux.fortune_calendar.01.week_title" },
  { actual: fcKey("01", "week_range"), registry: "uxkey:ux.fortune_calendar.01.week_range" },
  { actual: fcKey("01", "weekly_line"), registry: "uxkey:ux.fortune_calendar.01.weekly_line" },
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "deep_intro"), registry: "uxkey:ux.fortune_calendar.01.deep_intro" },
  { actual: fcKey("01", "contents"), registry: "uxkey:ux.fortune_calendar.01.contents" },
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
  { actual: fcKey("01", "paid_notice"), registry: "uxkey:ux.fortune_calendar.01.paid_notice" },
];
const [WEEK_AREA, WEEK_TITLE, WEEK_RANGE, WEEKLY_LINE, DEEP_AREA, DEEP_INTRO, CONTENTS, BUY_BUTTON, PAID_NOTICE] = KEY_PAIRS.map((pair) =>
  registryKey(pair.registry),
) as [string, string, string, string, string, string, string, string, string];

const NOW = kstAt("2026-10-14");

const FORTUNE_KEY_PREFIX = "ux.fortune_calendar.";
const DOCUMENT_POSITION_FOLLOWING = 4;

/** 요소의 글자에서 이 에픽(fortune-calendar) Key 가 붙은 하위 요소의 글자를 뺀다. */
function textWithoutFortuneElements(node: Element): string {
  const copy = node.cloneNode(true) as Element;
  copy.querySelectorAll(`[data-ux-key^="${FORTUNE_KEY_PREFIX}"]`).forEach((inner) => inner.remove());
  return (copy.textContent ?? "").trim();
}

/**
 * `earlierKey` 요소가 문서 순서에서 기존 첫 블록보다 앞인지 본다. 기존 첫 블록은 이 에픽 Key 요소를 뺀 글자가
 * `existingFirstBlock` 과 같은 요소다.
 *
 * 찾는 법만 옮겼다(뜻·기대값은 그대로). epic-20261104 ADR-0029 2.8 이 잠긴 궁합 본문을
 * 유형 카드 → 잠긴 점수 → 그해 궁합 문장 → 유료 안내 자리 → 보내기 상자 → 끝 요소 순서로 정하면서
 * 그해 궁합 문장(`01.year_match_line`)이 기존 첫 블록(`free_match` 덩어리) 안으로 들어왔다. 그래서 연 판의 그 덩어리 글자는
 * 닫은 판 첫 블록 글자에 이 에픽의 그해 문장이 더해진 것이라 글자 그대로는 같은 요소를 못 찾는다.
 * 이 에픽 Key 요소의 글자를 빼고 견주면 닫은 판의 그 블록을 다시 찾는다.
 */
function precedesExistingFirstBlock(html: string, earlierKey: string, existingFirstBlock: string): boolean {
  const { document, close } = parseHtml(html);
  try {
    const earlier = findAllByKey(document, earlierKey)[0];
    if (earlier === undefined || existingFirstBlock === "") return false;
    const later = Array.from(document.body.querySelectorAll("*")).find(
      (node) => !node.contains(earlier) && !earlier.contains(node) && textWithoutFortuneElements(node) === existingFirstBlock,
    );
    if (later === undefined) return false;
    return (earlier.compareDocumentPosition(later) & DOCUMENT_POSITION_FOLLOWING) !== 0;
  } finally {
    close();
  }
}

describe("궁합 페이지 맨 앞 무료 한 줄 운세", () => {
  it("TC-fortune-calendar-003 궁합 페이지 맨 앞에 무료 한 줄 운세가 있다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(weekDeepMessagesFlat(), WEEK_DEEP_MESSAGES_CANONICAL);

    // 단계를 닫은 채 그린 기존 궁합 내용의 첫 블록
    prepareStores({ now: NOW, released: false });
    const closed = await renderMatchPage();
    const originalFirstBlock = firstBlockText(closed.html);

    // 단계를 연 채 같은 페이지를 다시 그린다
    prepareStores({ now: NOW });
    const { html } = await renderMatchPage();

    expect(originalFirstBlock, "단계를 닫은 궁합 페이지의 첫 블록 글자").not.toBe("");
    expect(keysInside(html, WEEK_AREA)?.filter((key) => [WEEK_TITLE, WEEK_RANGE, WEEKLY_LINE].includes(key))).toEqual([WEEK_TITLE, WEEK_RANGE, WEEKLY_LINE]);
    expect(textOfKey(html, WEEKLY_LINE)).toBe(weeklyLine(computeWeeklyBasis(PAIR_X.pair, kstWeekKey(NOW))));
    expect(precedesExistingFirstBlock(html, WEEK_AREA, originalFirstBlock), "week_area 가 기존 첫 블록보다 앞").toBe(true);
    expect(precedesExistingFirstBlock(html, DEEP_AREA, originalFirstBlock), "deep_area 가 기존 첫 블록보다 앞").toBe(true);
    const [weekAt, deepAt] = orderOfKeys(html, [WEEK_AREA, DEEP_AREA]) as [number, number];
    expect(weekAt >= 0 && weekAt < deepAt, "week_area 다음에 deep_area").toBe(true);
    expect(keysInside(html, DEEP_AREA)?.filter((key) => [DEEP_INTRO, CONTENTS, BUY_BUTTON].includes(key))).toEqual([DEEP_INTRO, CONTENTS, BUY_BUTTON]);
    expect(textsOfKey(html, PAID_NOTICE)).toEqual([]);
  });
});
