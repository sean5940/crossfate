// @vitest-environment node
/**
 * 궁합 화면의 그해 문장이 해마다 그해 값이고 6축 점수와 match-deep 본문은 해가 바뀌어도 같은지 본다. TC-fortune-calendar-057.
 * 궁합 `m-fc-x` 에 match-deep 연 구매를 두고 2026-12-31 23:59:59 와 2027-01-01 00:00:00 KST 에 그린다.
 * 단계를 닫은 렌더는 기존 6축 점수 요소가 이 에픽 전과 같다는 기준이다.
 *
 * Key 는 화면 명세 01 의 레지스트리와 먼저 맞춰 본다. 제목 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.year_match_title  uxkey:ux.fortune_calendar.01.year_match_line
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { YEAR_MATCH_TITLE_KO } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { yearMatchLine } from "@/server/fortune-calendar/year-content";
import { YEAR_MATCH_LINES } from "@/server/fortune-calendar/year-dictionary";

import { findByKey, parseHtml } from "../open-to-unlock/support/dom-reading";
import { useStore } from "../open-to-unlock/support/store-holder";
import { prepareStores, registryKey, renderMatchPage, textOfKey } from "./support/b07-page";
import { valueOf } from "./support/b08-week-deep";
import { textsOfKeyAll } from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";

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
// 궁합 `m-fc-x` 의 match-deep 본문은 ADR-0001 픽스처 리포트 하나로 둔다.
vi.mock("@/server/open-step/report-content-source", async () => {
  const { fixtureReport } = await import("../open-to-unlock/support/fixtures");
  return { getReportContentSource: () => ({ report: async (product: "luck-deep" | "match-deep", subjectId: string) => fixtureReport(product, subjectId === "m-fc-x" ? "match-subject-a" : subjectId) }) };
});

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [
  { actual: fcKey("01", "year_match_title"), registry: "uxkey:ux.fortune_calendar.01.year_match_title" },
  { actual: fcKey("01", "year_match_line"), registry: "uxkey:ux.fortune_calendar.01.year_match_line" },
] as const;
const TITLE_KEY = registryKey(KEY_PAIRS[0].registry);
const LINE_KEY = registryKey(KEY_PAIRS[1].registry);
const MATCH_BODY_KEY = "ux.open_to_unlock.02.section_body";

/** 제목과 문장을 함께 품은 가장 가까운 요소(그해 궁합 뿌리)의 바로 다음 형제 outerHTML 이다. 6축 점수 요소가 여기 온다. */
function siblingAfterYearMatch(html: string): string | null {
  const { document, close } = parseHtml(html);
  try {
    const title = findByKey(document, TITLE_KEY);
    const line = findByKey(document, LINE_KEY);
    if (title === null || line === null) return null;
    let root: Element | null = line;
    while (root !== null && !root.contains(title)) root = root.parentElement;
    return root?.nextElementSibling?.outerHTML ?? null;
  } finally {
    close();
  }
}

/** 문장은 `<해>년에는 …` 꼴이라 `년에는` 뒤를 견준다. 사전 항목의 연도 자리 표기에 기대지 않으려는 것이다. */
function afterYearWord(sentence: string): string {
  const at = sentence.indexOf("년에는");
  return at < 0 ? sentence : sentence.slice(at);
}

async function renderAt(at: Date, released: boolean) {
  const seed = [purchaseSeed("match-deep", "opened")];
  const store = prepareStores({ now: at, purchases: seed, released });
  useStore(store);
  const { html } = await renderMatchPage();
  return {
    html,
    title: textOfKey(html, TITLE_KEY),
    line: textOfKey(html, LINE_KEY),
    sibling: siblingAfterYearMatch(html),
    bodies: textsOfKeyAll(html, MATCH_BODY_KEY),
  };
}

describe("궁합 화면의 그해 문장", () => {
  it("TC-fortune-calendar-057 그해 문장은 해마다 그해 값이고 6축 점수와 match-deep 본문은 같다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(
      { title2026: YEAR_MATCH_TITLE_KO(2026), title2027: YEAR_MATCH_TITLE_KO(2027) },
      { title2026: "2026년 두 사람", title2027: "2027년 두 사람" },
    );

    const before = await renderAt(kstAt("2026-12-31", "23:59:59"), true);
    const after = await renderAt(kstAt("2027-01-01", "00:00:00"), true);
    const closed = await renderAt(kstAt("2026-12-31", "23:59:59"), false);

    const expected2026 = await settle(() => yearMatchLine(PAIR_X.pair, 2026));
    const expected2027 = await settle(() => yearMatchLine(PAIR_X.pair, 2027));
    const line2026 = valueOf(expected2026, "yearMatchLine 2026");
    const line2027 = valueOf(expected2027, "yearMatchLine 2027");
    const inDictionary = (sentence: string): boolean => sentence !== "" && YEAR_MATCH_LINES.some((entry) => afterYearWord(entry) === afterYearWord(sentence));

    expect(
      {
        titles: [before.title, after.title],
        lineStarts: [before.line?.startsWith("2026년에는") ?? false, after.line?.startsWith("2027년에는") ?? false],
        lineIsFunctionValue: [before.line !== null && before.line === line2026, after.line !== null && after.line === line2027],
        inDictionary: [inDictionary(line2026), inDictionary(line2027)],
        yearsDiffer: line2026 !== "" && line2026 !== line2027,
      },
      "그해 제목과 그해 문장",
    ).toEqual({
      titles: ["2026년 두 사람", "2027년 두 사람"],
      lineStarts: [true, true],
      lineIsFunctionValue: [true, true],
      inDictionary: [true, true],
      yearsDiffer: true,
    });

    expect(
      {
        sameSibling: before.sibling !== null && before.sibling === after.sibling,
        sameBodies: before.bodies.length > 0 && JSON.stringify(before.bodies) === JSON.stringify(after.bodies),
        closedHasSibling: before.sibling !== null && closed.html.includes(before.sibling),
        closedHasNoYearMatch: closed.line,
      },
      "6축 점수 요소와 match-deep 본문",
    ).toEqual({ sameSibling: true, sameBodies: true, closedHasSibling: true, closedHasNoYearMatch: null });
  });
});
