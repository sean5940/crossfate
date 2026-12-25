// @vitest-environment node
/**
 * 한국어가 아닌 페이지는 산 상세·그룹 링크·남은 판·새 결제를 그리지 않고 한국어 페이지는 그린다. TC-fortune-calendar-051.
 * 경우 다섯: (가) 이번 주 상세 연 구매 (나) 같은 주 열기 전 구매 (다) 올해 상세 연 구매 (라) 같은 해 열기 전 구매
 * (마) 결과 `r-b` 에 지금 든 그룹 G1 과 지운 그룹 G 의 남은 판이 있는 상태. 경우마다 저장소를 새로 만든다.
 * 한국어가 아닌 로캘은 LOCALE_SETTINGS 에서 ko 를 뺀 전부다. 꺼 둔 로캘의 404 를 풀려고 ENABLED_LOCALES 에 지원 언어를 모두 넣는다.
 * 골든(test/acceptance/fortune-calendar/__golden__)은 읽기만 한다. 비교는 (가)~(라)의 세션 O 렌더에만 건다.
 * 2026-12-25 부터 글이 있는 언어(`FORTUNE_CALENDAR_LOCALES`)는 구획을 그린다. 그 언어는 `translatedProblems` 로 결제로 가는 자리와
 * 한국어 글이 없는지 본다. 새 결제 거절은 한국어가 아닌 모든 언어가 전과 같다. 나머지 언어는 전과 같이 구획이 하나도 없다.
 *
 * Key 는 화면 명세 01·03·05·09 의 레지스트리와 먼저 맞춰 본다. 상세 자리 제목은 UXDR-0005 2절 표 UXDR-0006 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.week_area  uxkey:ux.fortune_calendar.01.deep_area  uxkey:ux.fortune_calendar.01.year_match_line
 *   uxkey:ux.fortune_calendar.01.toc  uxkey:ux.fortune_calendar.01.open_button  uxkey:ux.fortune_calendar.03.year_area
 *   uxkey:ux.fortune_calendar.03.deep_area  uxkey:ux.fortune_calendar.03.toc  uxkey:ux.fortune_calendar.03.open_button
 *   uxkey:ux.fortune_calendar.05.group_area  uxkey:ux.fortune_calendar.05.group_link_item  uxkey:ux.fortune_calendar.09.kept_area
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { LOCALE_SETTINGS } from "@/i18n/config";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { isKoreanLocale } from "@/server/fortune-calendar/products";
import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { yearDeepSections, yearFortune } from "@/server/fortune-calendar/year-content";
import type { KeptPanelInput } from "@/server/groups/group-store";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import * as resultGroupArea from "@/server/groups/result-group-area";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { parseHtml } from "../open-to-unlock/support/dom-reading";
import { useStore } from "../open-to-unlock/support/store-holder";
import { weekForbidden } from "./support/b08-week-deep";
import { prepareStores, registryKey } from "./support/b07-page";
import { WEEK_DEEP_CANON, actualDeepMessages, describeThrown, hrefOfKey, deepAreaOf, countKey, keyOf, startDeps, yearDeepCanon } from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import type { PeriodForbidden } from "./support/forbidden";
import { GROUP_CREATED_AT, GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { SESSION_O, resetFortuneCalendar, sessionP, useGroups, usePersons, useSession } from "./support/module-mocks";
import type { BrowserSession } from "../open-to-unlock/support/sessions";
import { settle, settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { uxKeysInOrder } from "./support/render";
import { countingRequester } from "./support/stubs";

// 페이지는 켜지 않은 로캘이면 404 로 보낸다. 환경 설정은 config.ts 를 불러올 때 한 번 읽히므로 import 보다 먼저 정한다.
vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
});
vi.setConfig({ testTimeout: 300_000 }); // 로캘 여덟에 경우 다섯을 세션별로 그린다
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

let watch: DeepReadWatch;
let groupAreaSpy: ReturnType<typeof spyGroupArea>;

function spyGroupArea() {
  return vi.spyOn(resultGroupArea, "getResultGroupArea");
}

beforeEach(() => {
  watch = watchDeepReads();
  groupAreaSpy = spyGroupArea();
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  watch.restore();
  groupAreaSpy.mockRestore();
  vi.useRealTimers();
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("01", "week_area"), registry: "uxkey:ux.fortune_calendar.01.week_area" },
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "year_match_line"), registry: "uxkey:ux.fortune_calendar.01.year_match_line" },
  { actual: fcKey("01", "toc"), registry: "uxkey:ux.fortune_calendar.01.toc" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
  { actual: fcKey("03", "year_area"), registry: "uxkey:ux.fortune_calendar.03.year_area" },
  { actual: fcKey("03", "deep_area"), registry: "uxkey:ux.fortune_calendar.03.deep_area" },
  { actual: fcKey("03", "toc"), registry: "uxkey:ux.fortune_calendar.03.toc" },
  { actual: fcKey("03", "open_button"), registry: "uxkey:ux.fortune_calendar.03.open_button" },
  { actual: fcKey("05", "group_area"), registry: "uxkey:ux.fortune_calendar.05.group_area" },
  { actual: fcKey("05", "group_link_item"), registry: "uxkey:ux.fortune_calendar.05.group_link_item" },
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
] as const;
const ABSENT_KEYS = KEY_PAIRS.filter((pair) => !pair.registry.endsWith("group_link_item")).map((pair) => registryKey(pair.registry));
const GROUP_LINK_ITEM = registryKey(KEY_PAIRS[10].registry);
const KEPT_AREA = registryKey(KEY_PAIRS[11].registry);
const FORTUNE_PREFIX = "ux.fortune_calendar.";
const HANGUL = /[가-힣]/;

const NON_KOREAN_LOCALES = Object.keys(LOCALE_SETTINGS).filter((locale) => locale !== "ko");
const GOLDEN_DIR = `${process.cwd()}/test/acceptance/fortune-calendar/__golden__/`;
const DAY_NOW = kstAt("2026-10-15");
const KEPT_NOW = kstAt("2027-03-02");

const KEPT_PURCHASE = purchaseSeed("group-deep", "preOpen");
const KEPT_CONTENT = {
  memberNo: 1,
  axes: [{ id: "pace" as const, label: "일하는 속도", score: 75, reading: "빠르게 정리하는 쪽과 천천히 따져 보는 쪽이 부딪히기 쉬운 조합이에요." }],
  workTip: "결정이 필요한 회의 전에 자료를 하루 먼저 공유하세요. 올해는 일정 이야기부터 꺼내는 편이 낫습니다.",
};
const KEPT_INPUT: KeptPanelInput = {
  panel: {
    purchaseId: KEPT_PURCHASE.id,
    groupId: GROUP_IDS.G,
    groupCreatedAt: GROUP_CREATED_AT,
    viewerResultId: "r-b",
    viewerMemberNo: 2,
    year: 2027,
    reason: "deleted",
    keptAt: kstAt("2027-03-01", "10:00:00"),
  },
  peers: [{ purchaseId: KEPT_PURCHASE.id, peerResultId: "r-a", peerMemberNo: 1, content: KEPT_CONTENT }],
};

interface Case {
  label: string;
  page: "match-page" | "result-page";
  id: string;
  now: Date;
  seed: readonly PurchaseRecord[];
  golden: "match" | "result" | null;
  sessions: readonly BrowserSession[];
  groups: boolean;
}

const BOTH_SESSIONS = [sessionP(["m-fc-x", "r-x"]), SESSION_O] as const;

const CASES: readonly Case[] = [
  { label: "(가) 이번 주 상세 연 구매", page: "match-page", id: PAIR_X.matchId, now: DAY_NOW, seed: [purchaseSeed("week-deep", "opened")], golden: "match", sessions: BOTH_SESSIONS, groups: false },
  { label: "(나) 이번 주 상세 열기 전 구매", page: "match-page", id: PAIR_X.matchId, now: DAY_NOW, seed: [purchaseSeed("week-deep", "preOpen")], golden: "match", sessions: BOTH_SESSIONS, groups: false },
  { label: "(다) 올해 상세 연 구매", page: "result-page", id: "r-x", now: DAY_NOW, seed: [purchaseSeed("year-deep", "opened")], golden: "result", sessions: BOTH_SESSIONS, groups: false },
  { label: "(라) 올해 상세 열기 전 구매", page: "result-page", id: "r-x", now: DAY_NOW, seed: [purchaseSeed("year-deep", "preOpen")], golden: "result", sessions: BOTH_SESSIONS, groups: false },
  { label: "(마) r-b 남은 판과 지금 든 그룹", page: "result-page", id: "r-b", now: KEPT_NOW, seed: [KEPT_PURCHASE], golden: null, sessions: [sessionP(["r-b"])], groups: true },
];

/** 경우의 저장소를 새로 세우고 기준 시각을 맞춘다. 읽기 감시 수도 0 으로 되돌린다. */
function arrange(one: Case): void {
  const store = prepareStores({ now: one.now, purchases: one.seed });
  useStore(store);
  vi.setSystemTime(one.now);
  usePersons(groupPersonSource());
  useGroups(
    createMemoryGroupStore(
      one.groups
        ? {
            groups: [{ id: GROUP_IDS.G1, creatorResultId: "r-b", createdAt: GROUP_CREATED_AT, nextMemberNo: 3 }],
            members: [
              { groupId: GROUP_IDS.G1, resultId: "r-b", memberNo: 1, joinedAt: GROUP_CREATED_AT },
              { groupId: GROUP_IDS.G1, resultId: "r-d", memberNo: 2, joinedAt: GROUP_CREATED_AT },
            ],
            kept: [KEPT_INPUT],
          }
        : {},
    ),
  );
  watch.reset();
  groupAreaSpy.mockClear();
}

async function renderCase(one: Case, locale: string, session: BrowserSession) {
  arrange(one);
  useSession(session);
  return settleRender(one.page, { locale, id: one.id });
}

/** 이 에픽의 Key 가 붙은 요소를 뺀 HTML 이다. 그런 요소가 없으면 HTML 을 그대로 돌려줘 직렬화 차이가 끼지 않게 한다. */
function withoutFortuneElements(html: string): string {
  const { document, close } = parseHtml(html);
  try {
    const nodes = document.querySelectorAll(`[data-ux-key^="${FORTUNE_PREFIX}"]`);
    if (nodes.length === 0) return html;
    nodes.forEach((node) => node.remove());
    return document.body.innerHTML;
  } finally {
    close();
  }
}

/**
 * epic-20261115-2 가 공유 부품에 단 Key 속성(`ux.epic_20261115_2.*`)만 지운 HTML 이다. 요소와 다른 속성은 그대로 둔다.
 * 그 에픽은 속성만 더했으므로 이 속성을 빼면 골든을 뽑을 때의 렌더와 견줄 수 있다.
 */
function withoutShareTagKeys(html: string): string {
  return html.replace(/ data-ux-key="ux\.epic_20261115_2\.[^"]*"/g, "");
}

function goldenOf(locale: string, kind: "match" | "result"): string | null {
  try {
    return readFileSync(`${GOLDEN_DIR}${locale}.${kind}.html`, "utf8");
  } catch {
    return null;
  }
}

/**
 * 이번 주·올해·그룹 글이 있는 언어의 어긋난 점이다. 구획은 나오고 결제로 가는 자리와 한국어 글은 없어야 한다.
 * 연 구매의 풀이는 그 언어로 나오고 열기 전 구매의 본문은 나오지 않는다. 열기 전 남은 판은 한국어 화면에서만 연다.
 */
function translatedProblems(one: Case, locale: string, html: string, forbidden: readonly PeriodForbidden[]): string[] {
  const keys = uxKeysInOrder(html);
  const isMatch = one.page === "match-page";
  const isOpened = one.label.includes("연 구매");
  const bodyKey = isMatch ? keyOf("01", "lotto_lines") : keyOf("03", "section_body");
  const wanted = one.groups
    ? [keyOf("05", "group_area"), GROUP_LINK_ITEM]
    : isMatch
      ? [keyOf("01", "week_area"), keyOf("01", "year_match_line")]
      : [keyOf("03", "year_area")];
  const problems = wanted.filter((key) => !keys.includes(key)).map((key) => `구획이 없다 ${key}`);
  if (!one.groups && keys.includes(bodyKey) !== isOpened) problems.push(`상세 본문이 ${isOpened ? "없다" : "그려졌다"}`);

  const absent = [keyOf("01", "toc"), keyOf("01", "open_button"), keyOf("03", "toc"), keyOf("03", "open_button"), KEPT_AREA];
  problems.push(...absent.filter((key) => keys.includes(key)).map((key) => `있으면 안 되는 Key ${key}`));
  if (one.groups && hrefOfKey(html, GROUP_LINK_ITEM) !== `/${locale}/group/${GROUP_IDS.G1}`) problems.push("그룹 링크가 그 언어 주소가 아니다");

  const { document, close } = parseHtml(html);
  try {
    if (document.querySelector('a[href*="product="], a[href*="/group/"][href*="/checkout"]') !== null) problems.push("기간 상품 결제 링크가 있다");
    const areas = [...document.querySelectorAll(`[data-ux-key^="${FORTUNE_PREFIX}"]`)];
    const korean = areas.map((area) => area.textContent ?? "").filter((text) => HANGUL.test(text));
    if (korean.length > 0) problems.push(`한국어 글이 섞였다: ${korean[0]?.slice(0, 40)}`);
  } finally {
    close();
  }
  // 숫자 줄은 언어와 상관없이 같다. 한국어 문장 조각만 본다.
  for (const list of forbidden) {
    const leaked = leakedIn(list.fragments.filter((fragment) => HANGUL.test(fragment)), html);
    if (leaked.length > 0) problems.push(`${list.label} 한국어 조각 ${leaked.length}개`);
  }
  return problems;
}

describe("한국어가 아닌 페이지", () => {
  it("TC-fortune-calendar-051 한국어가 아닌 페이지는 산 상세·그룹 링크·남은 판·새 결제를 그리지 않고 한국어 페이지는 그린다", async () => {
    // 제목은 ADR-0029 2.9 에 따라 운영 문구 상수에서 읽는다.
    const weekTitle = WEEK_DEEP_CANON.title as string;
    const yearTitle = yearDeepCanon(2026).title as string;
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(
      {
        weekTitle: (await actualDeepMessages("week-deep", "2026-10-12", true)).title ?? "",
        yearTitle: (await actualDeepMessages("year-deep", "2026", true)).title ?? "",
      },
      { weekTitle, yearTitle },
    );

    const week = await settle(() => weekForbidden(PAIR_X.matchId, PAIR_X.pair, "2026-10-12"));
    const year = await settle(() =>
      buildPeriodForbidden("2026 올해 상세", { prose: yearDeepSections(PAIR_X.pair.a, 2026).map((section) => section.body), free: [yearFortune(PAIR_X.pair.a, 2026)] }),
    );
    const keptB = await settle(() => buildPeriodForbidden("B 남은 판", { prose: [KEPT_CONTENT.axes[0]?.reading ?? "", KEPT_CONTENT.workTip] }));
    expect(week.ok, `이번 주 상세 금지 목록: ${week.ok ? "" : describeThrown(week.thrown)}`).toBe(true);
    expect(year.ok, `올해 상세 금지 목록: ${year.ok ? "" : describeThrown(year.thrown)}`).toBe(true);
    expect(keptB.ok, `B 남은 판 금지 목록: ${keptB.ok ? "" : describeThrown(keptB.thrown)}`).toBe(true);
    const forbiddenOf = (one: Case): PeriodForbidden[] => {
      const lists = one.groups ? [keptB] : one.page === "match-page" ? [week] : [year];
      return lists.flatMap((list) => (list.ok ? [list.value] : []));
    };

    // 대조군: 한국어 렌더는 연 구매가 본문이고 열기 전 구매가 열기 전 표시이며 r-b 는 그룹 링크와 남은 판이 있다.
    // arrange() 가 전역 저장소·시각·세션을 덮어쓰므로 경우를 하나씩 차례로 그린다. 동시에 그리면 앞 경우가 마지막 경우 상태로 그려진다.
    const korean: Awaited<ReturnType<typeof renderCase>>[] = [];
    for (const one of CASES) {
      korean.push(await renderCase(one, "ko", one.sessions[one.sessions.length - 1] as BrowserSession));
    }
    const [koWeekOpened, koWeekPreOpen, koYearOpened, koYearPreOpen, koKept] = korean;
    const areaKeys = (html: string | undefined, screen: "01" | "03", title: string) => deepAreaOf(html ?? "", screen, title)?.keys ?? [];
    expect(
      {
        weekOpened: areaKeys(koWeekOpened?.html, "01", weekTitle).includes(keyOf("01", "lotto_lines")),
        weekPreOpen: areaKeys(koWeekPreOpen?.html, "01", weekTitle).includes(keyOf("01", "open_button")),
        weekPreOpenNoBody: !areaKeys(koWeekPreOpen?.html, "01", weekTitle).includes(keyOf("01", "lotto_lines")),
        yearOpened: areaKeys(koYearOpened?.html, "03", yearTitle).includes(keyOf("03", "section_body")),
        yearPreOpen: areaKeys(koYearPreOpen?.html, "03", yearTitle).includes(keyOf("03", "open_button")),
        yearPreOpenNoBody: !areaKeys(koYearPreOpen?.html, "03", yearTitle).includes(keyOf("03", "section_body")),
        groupLinkHref: hrefOfKey(koKept?.html ?? "", GROUP_LINK_ITEM),
        keptAreaCount: countKey(koKept?.html ?? "", KEPT_AREA),
        weekBodyShown: week.ok ? leakedIn(week.value, koWeekOpened?.html ?? "").length > 0 : false,
        yearBodyShown: year.ok ? leakedIn(year.value, koYearOpened?.html ?? "").length > 0 : false,
      },
      "한국어 렌더",
    ).toEqual({
      weekOpened: true,
      weekPreOpen: true,
      weekPreOpenNoBody: true,
      yearOpened: true,
      yearPreOpen: true,
      yearPreOpenNoBody: true,
      groupLinkHref: `/ko/group/${GROUP_IDS.G1}`,
      keptAreaCount: 1,
      weekBodyShown: true,
      yearBodyShown: true,
    });

    // 새 결제는 한국어가 아닌 로캘에서 시작하지 않고 한국어 판정은 ko 만 참이다.
    const { requester, calls } = countingRequester();
    const startProblems: string[] = [];
    const startStore = createMemoryPurchaseStore([]);
    for (const locale of NON_KOREAN_LOCALES) {
      for (const [product, subjectId] of [["week-deep", PAIR_X.matchId], ["year-deep", "r-x"], ["group-deep", GROUP_IDS.G]] as const) {
        const started = await settle(() => startPeriodPurchase({ product, subjectId, locale }, null, startDeps(startStore, DAY_NOW, requester)));
        const shown = started.ok ? JSON.stringify(started.value) : describeThrown(started.thrown);
        if (shown !== JSON.stringify({ status: "error", code: "not_korean" })) startProblems.push(`${locale} ${product}: ${shown}`);
      }
    }
    expect(startProblems, "한국어가 아닌 로캘의 결제 시작").toEqual([]);
    expect(calls, "결제 요청 수").toHaveLength(0);
    expect(Object.keys(LOCALE_SETTINGS).filter((locale) => isKoreanLocale(locale)), "한국어로 판정된 로캘").toEqual(["ko"]);

    // 한국어가 아닌 렌더: 새 자리 없음, 금지 목록 0건, 본문을 만드는 길 0회, 세션 O 렌더는 골든과 같음.
    const problems: string[] = [];
    expect(NON_KOREAN_LOCALES.length, "한국어가 아닌 로캘 수").toBeGreaterThan(0);
    for (const locale of NON_KOREAN_LOCALES) {
      for (const one of CASES) {
        for (const session of one.sessions) {
          const tag = `${locale} ${one.label} 세션 ${session.name}`;
          const rendered = await renderCase(one, locale, session);
          if (rendered.thrown !== null) problems.push(`${tag}: 렌더가 던졌다 ${describeThrown(rendered.thrown)}`);
          if (rendered.html === "") problems.push(`${tag}: HTML 이 비었다`);
          if (isFortuneCalendarLocale(locale)) {
            problems.push(...translatedProblems(one, locale, rendered.html, forbiddenOf(one)).map((problem) => `${tag}: ${problem}`));
            continue;
          }
          const keys = uxKeysInOrder(rendered.html);
          const present = ABSENT_KEYS.filter((key) => keys.includes(key));
          if (present.length > 0) problems.push(`${tag}: 있으면 안 되는 Key ${present.join(" ")}`);
          if (keys.includes(GROUP_LINK_ITEM)) problems.push(`${tag}: 그룹 링크가 그려졌다`);
          const fortuneKeys = keys.filter((key) => key.startsWith(FORTUNE_PREFIX));
          if (fortuneKeys.length > 0) problems.push(`${tag}: 이 에픽의 Key ${fortuneKeys.length}개`);
          for (const list of forbiddenOf(one)) {
            const leaked = leakedIn(list, rendered.html);
            if (leaked.length > 0) problems.push(`${tag}: ${list.label} 금지 조각 ${leaked.length}개`);
          }
          const counts = watch.counts();
          const groupAreaCalls = groupAreaSpy.mock.calls.length;
          if (counts.getKeptDeepPanels + counts.loadPeriodDeepBody + groupAreaCalls > 0) {
            problems.push(`${tag}: 호출 getKeptDeepPanels ${counts.getKeptDeepPanels} loadPeriodDeepBody ${counts.loadPeriodDeepBody} getResultGroupArea ${groupAreaCalls}`);
          }
          if (session.name === "O" && one.golden !== null && withoutFortuneElements(withoutShareTagKeys(rendered.html)) !== goldenOf(locale, one.golden)) {
            problems.push(`${tag}: 골든과 다르다`);
          }
        }
      }
    }
    expect(problems, "한국어가 아닌 렌더의 어긋난 점").toEqual([]);
  });
});
