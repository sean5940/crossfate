// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면의 접힌 구획 묶음, 오프라인 펼침, 처음 접혀 있던 구획의 펼침 이벤트를 jsdom 에서 본다.
 * 이 파일의 TC 는 005·007·040 이다.
 *
 * `resultPageElement` 가 낸 요소를 RTL 로 그대로 그리고 `data-ux-key` 와 `aria-*` 로 읽는다.
 * 구획 DOM 에 구획 키 속성이 없어서 구획과 키의 대응은 묶음 단위로만 본다(구현 문서 판정 요약 4번).
 * 렌더가 던져도 TypeError 가 아니라 assertion 실패로 끝나도록 `settle` 로 감싸 `ok` 를 먼저 단언한다.
 * 문구 머리 단언과 GA4 대역 머리 단언은 각 TC 첫머리에서 부르고 `beforeEach` 는 시험 DB 와 문맥을 되돌리기만 한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { foldText } from "../../../integration_test/acceptance/epic-20261102/support/tc-helpers";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { assertCreatorBrowserHead, assertSalesOpenHead, resetEpicContext, useCreatorBrowser, useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { assertResultCopy } from "../../../integration_test/acceptance/epic-20261104/support/copy-heads";
import { isBefore } from "../../../integration_test/acceptance/result-expectation-gap/support/html-reading";

import {
  P1,
  P2,
  P3,
  RESULT_COPY,
  SECTION_TOGGLE_KEY,
  allByKey,
  assertGa4HeadAlive,
  createResult,
  customParams,
  epicKey,
  eventCalls,
  found,
  focusOn,
  installGa4,
  installIntersectionObserverStub,
  installNetworkRecorder,
  isInFoldedRegion,
  press,
  pressEnter,
  pressTab,
  resetFixtureWorld,
  resetIntersectionObserverStub,
  resetNetworkRecorder,
  tabStops,
  type Ga4Probe,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
// beforeEach 의 resetFixtureWorld 가 인수 시험 전체를 함께 돌리는 부하에서 기본 hookTimeout 10초를 넘긴 적이 있어 훅 한도도 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type Browser = "creator" | "other";

const BROWSERS: readonly Browser[] = ["creator", "other"];
const BROWSER_LABEL: Readonly<Record<Browser, string>> = { creator: "만든 브라우저", other: "다른 브라우저" };
const PERSONS = [
  ["P1", P1],
  ["P2", P2],
  ["P3", P3],
] as const;

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetNetworkRecorder();
  resetIntersectionObserverStub();
  Reflect.deleteProperty(navigator, "onLine");
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 브라우저 문맥을 고르고 결과 화면을 jsdom 에 그려 그 컨테이너를 낸다. 요소를 만들다 던지면 assertion 으로 실패한다. */
async function mountResult(what: string, resultId: string, browser: Browser): Promise<HTMLElement> {
  if (browser === "creator") {
    useCreatorBrowser(resultId);
    await assertCreatorBrowserHead(resultId);
  } else {
    useOtherBrowser(resultId, "none");
  }
  installIntersectionObserverStub();
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const mounted = await settle(async () => render(await resultPageElement("ko", resultId)).container);
  expect(mounted.ok, `${what} 결과 화면을 그리다 던지지 않아야 한다 ${mounted.ok ? "" : describeError(mounted.error)}`).toBe(true);
  if (!mounted.ok) throw mounted.error;
  return mounted.value;
}

/** 구획 제목(`section_toggle`)의 본문이다. `aria-controls` 가 가리키는 요소가 없으면 assertion 으로 실패한다. */
function bodyOf(toggle: Element, what: string): HTMLElement {
  return found(document.getElementById(toggle.getAttribute("aria-controls") ?? ""), `${what} 구획 본문`);
}

/** 제목의 `aria-expanded` 와 본문의 보임을 한 글로 적는다. 서로 어긋나면 글이 다르게 나온다. */
function stateOf(toggle: Element, what: string): string {
  return `${toggle.getAttribute("aria-expanded")}/${isInFoldedRegion(bodyOf(toggle, what)) ? "숨김" : "보임"}`;
}

function titleOf(toggle: Element): string {
  return foldText(toggle.textContent);
}

/** 구획 제목 목록이다. 하나도 없으면 assertion 으로 실패한다. */
function togglesOf(root: ParentNode, what: string): Element[] {
  const toggles = allByKey(root, SECTION_TOGGLE_KEY);
  expect(toggles.length, `${what} 구획 제목 수`).toBeGreaterThanOrEqual(1);
  return toggles;
}

/** 지금 펼쳐진 제목과 접힌 제목이다. 펼침은 제목의 `aria-expanded` 로 센다. */
function splitByExpanded(toggles: readonly Element[]): { open: Element[]; folded: Element[] } {
  return {
    open: toggles.filter((toggle) => toggle.getAttribute("aria-expanded") === "true"),
    folded: toggles.filter((toggle) => toggle.getAttribute("aria-expanded") === "false"),
  };
}

describe("결과 화면 구획 묶음과 펼침", () => {
  it("TC-epic-20261104-005 접힌 구획이 세 묶음 소제목 아래 있고 누름과 키보드로 펼치고 접힌다", async () => {
    await assertResultCopy();
    assertGa4HeadAlive();
    const locale: AppLocale = useSalesOpenKo();
    await assertSalesOpenHead();
    const { RESULT_SECTION_GROUP_OF, RESULT_SECTION_GROUP_ORDER } = await import("@/server/result-view/section-groups");
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");

    // 묶음 셋에 구획이 모두 하나 이상 있는 결과를 P1 부터 차례로 찾는다.
    let root: HTMLElement | null = null;
    for (const [personName, person] of PERSONS) {
      const { resultId } = await createResult(person, locale);
      const mounted = await mountResult(personName, resultId, "other");
      if (allByKey(mounted, epicKey("03.section_group_heading")).length === 3) {
        root = mounted;
        break;
      }
      cleanup();
    }
    const screen = found(root, "묶음 소제목이 셋인 결과(P1·P2·P3 가운데)");

    const headings = allByKey(screen, epicKey("03.section_group_heading"));
    expect(headings.map((heading) => foldText(heading.textContent)), "묶음 소제목 글과 순서").toEqual([
      RESULT_COPY.ko.sectionGroups.self,
      RESULT_COPY.ko.sectionGroups.timing,
      RESULT_COPY.ko.sectionGroups.more,
    ]);
    const groups = allByKey(screen, epicKey("03.section_group"));
    expect(groups, "section_group 수").toHaveLength(3);
    groups.forEach((group, at) => {
      expect(group.firstElementChild, `${at + 1}번째 묶음의 첫 자식이 소제목`).toBe(headings[at]);
      expect(headings[at]?.tagName, `${at + 1}번째 소제목 요소`).toBe("H2");
    });

    // 모든 구획 제목이 정확히 한 묶음 안에 있고 소제목보다 뒤다.
    const toggles = togglesOf(screen, "묶음 안");
    const groupIndexOf = (toggle: Element): number => {
      const owners = groups.flatMap((group, at) => (group.contains(toggle) ? [at] : []));
      expect(owners, `${titleOf(toggle)} 가 들어 있는 묶음`).toHaveLength(1);
      return owners[0] as number;
    };
    for (const toggle of toggles) {
      const at = groupIndexOf(toggle);
      expect(isBefore(found(headings[at], `${at + 1}번째 소제목`), toggle), `${titleOf(toggle)} 가 소제목 뒤`).toBe(true);
      const nextHeading = headings[at + 1];
      if (nextHeading !== undefined) expect(isBefore(toggle, nextHeading), `${titleOf(toggle)} 가 다음 소제목 앞`).toBe(true);
    }
    const personality = found(
      toggles.find((toggle) => titleOf(toggle) === getResultLayoutMessages(locale).personalityTitle),
      "성격 설명 구획 제목",
    );
    expect(RESULT_SECTION_GROUP_ORDER[groupIndexOf(personality)], "성격 설명 구획이 든 묶음").toBe(RESULT_SECTION_GROUP_OF.personality);

    // 처음에 접힌 구획 A 를 누름으로 펼치고 접는다. 다른 구획은 그대로다.
    const sectionA = found(splitByExpanded(toggles).folded[0], "처음에 접힌 구획 A");
    const others = toggles.filter((toggle) => toggle !== sectionA);
    const othersBefore = others.map((toggle) => stateOf(toggle, titleOf(toggle)));
    expect(stateOf(sectionA, "A"), "A 처음 상태").toBe("false/숨김");

    press(sectionA);
    expect(stateOf(sectionA, "A"), "누름 1회 뒤 A").toBe("true/보임");
    expect(others.map((toggle) => stateOf(toggle, titleOf(toggle))), "누름 1회 뒤 다른 구획").toEqual(othersBefore);
    press(sectionA);
    expect(stateOf(sectionA, "A"), "누름 2회 뒤 A").toBe("false/숨김");
    expect(others.map((toggle) => stateOf(toggle, titleOf(toggle))), "누름 2회 뒤 다른 구획").toEqual(othersBefore);

    // Tab 으로 A 의 제목에 포커스를 옮겨 Enter 로 펼치고 접는다.
    const stops = tabStops(document);
    const stopAt = stops.indexOf(sectionA as HTMLElement);
    expect(stopAt, "A 제목이 Tab 순서에 든다").toBeGreaterThanOrEqual(0);
    focusOn((stops[stopAt - 1] ?? document.body) as HTMLElement);
    expect(pressTab(), "Tab 으로 포커스가 간 요소").toBe(sectionA);
    expect(document.activeElement, "포커스를 가진 요소").toBe(sectionA);
    pressEnter(sectionA);
    expect(stateOf(sectionA, "A"), "Enter 1회 뒤 A").toBe("true/보임");
    expect(others.map((toggle) => stateOf(toggle, titleOf(toggle))), "Enter 1회 뒤 다른 구획").toEqual(othersBefore);
    pressEnter(sectionA);
    expect(stateOf(sectionA, "A"), "Enter 2회 뒤 A").toBe("false/숨김");
    expect(others.map((toggle) => stateOf(toggle, titleOf(toggle))), "Enter 2회 뒤 다른 구획").toEqual(othersBefore);
  });

  it("TC-epic-20261104-007 다 불러온 결과 화면에서 오프라인으로 구획을 펼쳐도 요청이 없다", async () => {
    await assertResultCopy();
    assertGa4HeadAlive();
    const locale: AppLocale = useSalesOpenKo();
    await assertSalesOpenHead();
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");
    const { resultId } = await createResult(P1, locale);
    const probe = installGa4();
    probes.push(probe);
    const screen = await mountResult("P1", resultId, "other");

    // 펼치는 동작을 보기 전에 처음 펼친 구획이 성격 설명 하나이고 접힌 구획이 둘 이상인지 먼저 본다.
    const { open, folded } = splitByExpanded(togglesOf(screen, "P1"));
    expect(open.map(titleOf), "처음 펼친 구획 제목").toEqual([getResultLayoutMessages(locale).personalityTitle]);
    expect(folded.length, "처음 접힌 구획 수").toBeGreaterThanOrEqual(2);

    Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
    const network = installNetworkRecorder("fail");
    await expect(fetch("/x"), "대역이 직접 부른 fetch 를 실패로 답한다").rejects.toBeInstanceOf(TypeError);
    expect(network.requests.map((request) => request.kind), "대역이 직접 부른 fetch 한 건을 기록한다").toEqual(["fetch"]);
    const baseline = network.requests.length;

    const [first, second] = folded as [Element, Element];
    press(first);
    press(second);

    expect(stateOf(first, "첫 접힌 구획"), "첫 구획 펼침").toBe("true/보임");
    expect(stateOf(second, "둘째 접힌 구획"), "둘째 구획 펼침").toBe("true/보임");
    expect(network.requests.length, "펼치는 동안 늘어난 네트워크 호출 수").toBe(baseline);
    expect(navigator.onLine, "오프라인 상태").toBe(false);
  });

  it("TC-epic-20261104-040 처음 접혀 있던 구획을 처음 펼칠 때만 result_section_open 이 구획마다 한 번 나간다", async () => {
    await assertResultCopy();
    const locale: AppLocale = useSalesOpenKo();
    await assertSalesOpenHead();
    const { RESULT_SECTION_GROUP_OF, RESULT_SECTION_GROUP_ORDER, RESULT_SECTION_KEYS } = await import("@/server/result-view/section-groups");
    const { ANALYTICS_EVENT_PARAM_VALUES, sanitizeEventParams } = await import("@/lib/analytics/events");
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");
    const { resultId } = await createResult(P1, locale);

    for (const browser of BROWSERS) {
      const what = BROWSER_LABEL[browser];
      cleanup();
      for (const earlier of probes.splice(0).reverse()) earlier.restore();
      assertGa4HeadAlive();
      const probe = installGa4();
      probes.push(probe);
      const screen = await mountResult(what, resultId, browser);

      const toggles = togglesOf(screen, what);
      expect(toggles.length, `${what} 구획 수`).toBeGreaterThanOrEqual(3);
      const { open, folded } = splitByExpanded(toggles);
      expect(open.map(titleOf), `${what} 처음 펼친 구획 제목`).toEqual([getResultLayoutMessages(locale).personalityTitle]);
      expect(folded.length, `${what} 처음 접힌 구획 수`).toBeGreaterThanOrEqual(2);
      const [sectionA, sectionB] = folded as [Element, Element];
      const personality = found(open[0], `${what} 처음 펼친 구획`);

      press(sectionA);
      press(sectionB);
      press(sectionA);
      press(sectionA);
      press(personality);
      press(personality);

      const opens = eventCalls(probe).filter((call) => call.name === "result_section_open");
      expect(opens, `${what} result_section_open 건수`).toHaveLength(2);
      const sections = opens.map((call) => String(call.params?.section));
      for (const section of sections) {
        expect(RESULT_SECTION_KEYS as readonly string[], `${what} ${section} 가 구획 키 목록 안`).toContain(section);
      }
      expect(new Set(sections).size, `${what} 두 건의 구획 값이 서로 다름`).toBe(2);
      expect(sections, `${what} personality 로 나간 건`).not.toContain("personality");

      // 구획 DOM 에 키 속성이 없어서 이벤트의 구획 값은 묶음으로 A·B 의 위치와 맞춘다.
      const groups = allByKey(screen, epicKey("03.section_group"));
      const groupIdOf = (toggle: Element): string => RESULT_SECTION_GROUP_ORDER[groups.findIndex((group) => group.contains(toggle))] ?? "(묶음 밖)";
      expect(
        sections.map((section) => RESULT_SECTION_GROUP_OF[section as keyof typeof RESULT_SECTION_GROUP_OF]),
        `${what} 이벤트 구획 값의 묶음이 A·B 의 묶음과 같다`,
      ).toEqual([groupIdOf(sectionA), groupIdOf(sectionB)]);
      expect(
        opens.map((call) => Object.keys(customParams(call))),
        `${what} 사용자 정의 매개변수 키`,
      ).toEqual([["section"], ["section"]]);
    }

    expect(ANALYTICS_EVENT_PARAM_VALUES.result_section_open?.section, "result_section_open 의 section 허용 값").toEqual([...RESULT_SECTION_KEYS]);
    expect(sanitizeEventParams("result_section_view", { section: "love" } as never), "result_section_view 의 love").toBeNull();
  });
});
