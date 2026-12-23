// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 분석 동의 배너의 모양과 첫 방문 동작을 보는 인수 테스트다. TC-epic-20261102-030·031·032 를 본다.
 *
 * 모든 시험은 첫 줄에서 `assertHead` 를 부른다. 영어 켬과 문구 상수 = ADR 상수와, 허용한 문맥에서 (ㄱ) 이 1 이고
 * home_view 가 1건이라는 대조다. 「없다」 를 보는 단언이 GA4 코드가 안 돌아서 거짓 통과하는 일을 막는다.
 * 키보드 도우미(support/keyboard.ts)는 다른 batch 의 파일이라 Tab 이동만 이 파일 안에서 흉내 낸다.
 */

import { act, fireEvent } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { privacyGa4Href } from "@/components/analytics/messages";
import { homePageElement } from "@/components/home/home-page-element";
import { birthPageElement } from "@/components/start-intent/birth-flow";
import { isLocaleEnabled, type AppLocale } from "@/i18n/config";
import { gaCookieNames, readAnalyticsConsent, type AnalyticsConsent } from "@/lib/analytics/consent";

import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { installBrowserStubs, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import {
  CONSENT_COPY,
  MEASUREMENT_ID,
  allByKey,
  assertCopyEqualsAdrConstants,
  byKey,
  clearAllCookies,
  countGa4Scripts,
  dataLayerCounts,
  epicKey,
  fixedSource,
  found,
  freshDocument,
  ga4Total,
  installLocationRecorder,
  installRequestCounters,
  installResizeObserverStub,
  mountFlow,
  newStartCalls,
  newStore,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetContextParts,
  resetLocationRecorder,
  resetReadingCountDoubles,
  resetResizeObserverStub,
  restoreEnv,
  stubEnglishEnv,
  useReadingCountSource,
  viewEventCount,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/epic-20261102/support/context-parts")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
  usePathname: () => window.location.pathname,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count-source", async (importOriginal) => (await import("../../../integration_test/acceptance/epic-20261102/support/reading-count")).readingCountSourceModuleOf(await importOriginal<object>()));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubEnglishEnv();
  installBrowserStubs();
  installResizeObserverStub();
  installRequestCounters();
  useReadingCountSource(fixedSource({ personal: 300, match: 0 }));
});

afterEach(() => {
  freshDocument();
  resetAnalyticsDoubles();
  resetLocationRecorder();
  resetResizeObserverStub();
  removeBrowserStubs();
  clearAllCookies();
  document.documentElement.style.removeProperty("--consent-banner-h");
  restoreEnv();
  resetReadingCountDoubles();
  resetContextParts();
  vi.restoreAllMocks();
});

type PageKind = "home-ko" | "home-en" | "birth-ko" | "checkout-ko";

function localeOf(kind: PageKind): AppLocale {
  return kind === "home-en" ? "en" : "ko";
}

/** 페이지 요소를 만든다. 만들다 던지면 던진 사유를 담은 assertion 실패다. */
async function pageOf(kind: PageKind): Promise<ReactElement> {
  const made = await settle(async () => {
    if (kind === "home-ko") return homePageElement("ko");
    if (kind === "home-en") return homePageElement("en");
    if (kind === "birth-ko") return birthPageElement("ko");
    return mountFlow({
      product: "luck-deep",
      subjectId: FIXTURE_SUBJECTS["luck-deep"][0],
      store: newStore(),
      opener: { open: () => new Promise(() => {}) },
      startCalls: newStartCalls(),
    });
  });
  expect(made.ok, `${kind} 요소 만들기${made.ok ? "" : ` 가 던졌다: ${describeError(made.error)}`}`).toBe(true);
  return (made as { ok: true; value: ReactElement }).value;
}

/** effect 와 이어진 비동기 갱신이 끝나도록 한 번 비운다. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

async function mount(kind: PageKind, initialConsent: AnalyticsConsent) {
  const view = renderWithConsent(await pageOf(kind), { locale: localeOf(kind), initialConsent });
  await flush();
  return view;
}

async function press(element: Element): Promise<void> {
  fireEvent.click(element);
  await flush();
}

function keyed(name: Parameters<typeof epicKey>[0]): Element {
  return found(byKey(document, epicKey(name)), name);
}

function follows(first: Element, second: Element): boolean {
  return (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

/** 영어 켬과 문구 상수 = ADR 상수와 허용한 문맥의 (ㄱ) 1·home_view 1건을 먼저 본다. */
async function assertHead(): Promise<void> {
  expect(isLocaleEnabled("en"), "영어 켬").toBe(true);
  const copy = await settle(() => assertCopyEqualsAdrConstants(["consent"]));
  expect(copy.ok, `문구 상수 = ADR 상수${copy.ok ? "" : `: ${describeError(copy.error)}`}`).toBe(true);
  await mount("home-ko", "granted");
  expect(countGa4Scripts(), "허용한 문맥의 (ㄱ)").toBe(1);
  expect(viewEventCount("home_view"), "허용한 문맥의 home_view").toBe(1);
  freshDocument();
  clearAllCookies();
}

function expectNoGa4(label: string): void {
  const bag = window as unknown as Record<string, unknown>;
  expect(ga4Total(), `${label} GA4 요청 합`).toBe(0);
  expect(bag.gtag, `${label} window.gtag`).toBeUndefined();
  expect(bag.dataLayer, `${label} window.dataLayer`).toBeUndefined();
  expect(gaCookieNames(document.cookie), `${label} GA4 쿠키`).toEqual([]);
}

function tabStops(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex]")).filter(
    (el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && el.closest("[hidden]") === null,
  );
}

/** Tab 한 번이다. 다음 탭 정지점에 포커스를 두고 그 요소를 돌려준다. 끝이면 null 이다. */
function pressTab(): Element | null {
  const stops = tabStops();
  const next = stops[stops.indexOf(document.activeElement as HTMLElement) + 1] ?? null;
  next?.focus();
  return next;
}

/** 문서 처음에서 Tab 을 눌러 target 에 포커스가 올 때까지의 누름 수다. 닿지 못하면 -1 이다. */
function tabPressesUntil(target: Element): number {
  (document.activeElement as HTMLElement | null)?.blur();
  const limit = tabStops().length;
  for (let presses = 1; presses <= limit; presses += 1) {
    if (pressTab() === target) return presses;
  }
  return -1;
}

async function expectBannerOn(kind: PageKind): Promise<void> {
  await assertHead();
  const locale = localeOf(kind);
  const copy = CONSENT_COPY[locale];
  const view = await mount(kind, null);

  const banners = allByKey(document, epicKey("05.banner"));
  expect(banners, "05.banner 수").toHaveLength(1);
  const banner = found(banners[0], "05.banner");
  expect(banner.tagName, "05.banner 태그").toBe("SECTION");
  expect(banner.getAttribute("aria-label"), "05.banner aria-label").toBe(copy.regionLabel);

  const text = keyed("05.banner_text");
  expect(text.textContent, "05.banner_text 글").toBe(copy.text);
  expect(text.textContent?.length ?? 0, "05.banner_text 글 길이").toBeGreaterThan(0);

  const link = keyed("05.privacy_link");
  const href = link.getAttribute("href") ?? "";
  expect(link.tagName, "05.privacy_link 태그").toBe("A");
  expect(href, "05.privacy_link href").toBe(privacyGa4Href(locale));
  expect(href.endsWith("#google-analytics"), "05.privacy_link href 끝").toBe(true);
  if (locale === "ko") expect(href.includes("/en/"), "ko 링크에 /en/ 없음").toBe(false);
  else expect(href.startsWith("/en/"), "en 링크가 /en/ 으로 시작").toBe(true);
  expect(link.textContent, "05.privacy_link 글").toBe(copy.privacyLink);

  const accept = keyed("05.accept_button");
  const reject = keyed("05.reject_button");
  expect(accept.tagName, "허용 단추 태그").toBe("BUTTON");
  expect(reject.tagName, "거부 단추 태그").toBe("BUTTON");
  expect(accept.textContent, "허용 단추 글").toBe(copy.accept);
  expect(reject.textContent, "거부 단추 글").toBe(copy.reject);
  expect(accept.getAttribute("class"), "두 단추의 class").toBe(reject.getAttribute("class"));
  expect(accept.getAttribute("data-sdlc-consent"), "허용 단추 data-sdlc-consent").toBe("accept");
  expect(reject.getAttribute("data-sdlc-consent"), "거부 단추 data-sdlc-consent").toBe("reject");

  expect(follows(link, accept), "처리방침 링크 다음에 허용 단추").toBe(true);
  expect(follows(accept, reject), "허용 단추 다음에 거부 단추").toBe(true);
  const main = found(view.container.querySelector("main"), "main");
  expect(follows(main, banner), "05.banner 가 main 뒤").toBe(true);
  expect(banner.contains(document.activeElement), "배너가 포커스를 가져가지 않음").toBe(false);

  for (const control of [link, accept, reject]) {
    expect((control as HTMLElement).tabIndex, "tabIndex 가 음수가 아님").toBeGreaterThanOrEqual(0);
  }
  expect(tabPressesUntil(link), "Tab 으로 처리방침 링크에 닿음").toBeGreaterThan(0);
  expect(pressTab(), "다음 Tab 은 허용 단추").toBe(accept);
  expect(pressTab(), "그다음 Tab 은 거부 단추").toBe(reject);
}

describe("TC-epic-20261102-030 저장된 선택이 없을 때의 배너", () => {
  it("TC-epic-20261102-030 ko 메인에서 저장된 선택이 없으면 설명·처리방침 링크·같은 꼴 두 버튼을 담은 배너가 보이고 Tab 으로 닿는다", async () => {
    await expectBannerOn("home-ko");
  });

  it("TC-epic-20261102-030 en 메인에서 저장된 선택이 없으면 영어 설명과 /en/ 처리방침 링크를 담은 배너가 보이고 Tab 으로 닿는다", async () => {
    await expectBannerOn("home-en");
  });

  it("TC-epic-20261102-030 결제 화면에서 저장된 선택이 없으면 같은 배너가 보이고 Tab 으로 닿는다", async () => {
    await expectBannerOn("checkout-ko");
  });
});

describe("TC-epic-20261102-031 고르기 전과 거부 뒤", () => {
  it("TC-epic-20261102-031 고르기 전과 거부 뒤에는 GA4 요청과 GA4 쿠키가 0이고 카드 이동은 그대로 된다", async () => {
    await assertHead();
    const recorder = installLocationRecorder();

    await mount("home-ko", null);
    await press(keyed("01.card_personal"));
    expect(recorder.assign, "고르기 전 카드 누름의 location.assign").toHaveLength(1);
    expectNoGa4("고르기 전");

    freshDocument();
    await mount("birth-ko", null);
    await press(keyed("05.reject_button"));
    expect(readAnalyticsConsent(document.cookie), "거부 뒤 저장된 선택").toBe("denied");
    expectNoGa4("거부 직후");

    freshDocument();
    await mount("home-ko", readAnalyticsConsent(document.cookie));
    expect(allByKey(document, epicKey("05.banner")), "거부 뒤 다시 연 메인의 배너").toHaveLength(0);
    expectNoGa4("거부 뒤 다시 연 메인");

    freshDocument();
    await mount("checkout-ko", readAnalyticsConsent(document.cookie));
    expect(allByKey(document, epicKey("05.banner")), "거부 뒤 다시 연 결제 화면의 배너").toHaveLength(0);
    expectNoGa4("거부 뒤 다시 연 결제 화면");
  });
});

const GTAG_SCRIPT_PREFIX = "https://www.googletagmanager.com/gtag/js";
const DEFAULT_PARAM_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

function layerItems(): unknown[][] {
  const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
  return Array.isArray(layer) ? layer.map((item) => Array.from(item as ArrayLike<unknown>)) : [];
}

/** GA4 기본 칸을 뺀 사용자 정의 매개변수다. */
function customParams(item: unknown[]): Record<string, unknown> {
  const params = (item[2] ?? {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(params).filter(([key]) => !DEFAULT_PARAM_KEYS.includes(key)));
}

/** `params` 가 문자열 목록이면 실은 칸 이름만 견준다. 첫 화면 `layout` 값은 crossfate-s3-design-md TC-004 가 본다. */
async function acceptAndExpectView(kind: PageKind, event: { name: string; params: Record<string, unknown> | string[] }): Promise<void> {
  await assertHead();
  const recorder = installLocationRecorder();
  const view = await mount(kind, null);
  expect(countGa4Scripts(), "허용 전 (ㄱ)").toBe(0);
  expect(dataLayerCounts().total, "허용 전 (ㄴ)").toBe(0);

  await press(keyed("05.accept_button"));

  expect(allByKey(document, epicKey("05.banner")), "허용 뒤 배너").toHaveLength(0);
  expect(recorder.assign, "허용 뒤 location.assign").toEqual([]);
  expect(recorder.replace, "허용 뒤 location.replace").toEqual([]);
  expect(recorder.reload, "허용 뒤 location.reload").toBe(0);
  expect(countGa4Scripts(), "허용 뒤 (ㄱ)").toBe(1);
  const src = found(
    Array.from(document.querySelectorAll("script"))
      .map((script) => script.getAttribute("src") ?? "")
      .find((value) => value.startsWith(GTAG_SCRIPT_PREFIX)),
    "gtag script src",
  );
  expect(src, "gtag script src").toContain(`id=${MEASUREMENT_ID}`);
  expect(viewEventCount(event.name), `${event.name} 건수`).toBe(1);
  const item = found(layerItems().find((entry) => entry[0] === "event" && entry[1] === event.name), `${event.name} 항목`);
  const sent = customParams(item);
  expect(Array.isArray(event.params) ? Object.keys(sent) : sent, `${event.name} 사용자 정의 매개변수`).toEqual(event.params);
  const config = found(layerItems().find((entry) => entry[0] === "config"), "config 항목");
  expect((config[2] as { send_page_view?: unknown } | undefined)?.send_page_view, "config 의 send_page_view").toBe(false);
  expect(readAnalyticsConsent(document.cookie), "저장된 선택").toBe("granted");
  expect(document.activeElement, "닫힌 뒤 포커스").toBe(found(view.container.querySelector("main"), "main"));
}

describe("TC-epic-20261102-032 허용하면 지금 화면의 보기 이벤트가 한 번 나간다", () => {
  it("TC-epic-20261102-032 메인에서 허용하면 문서를 다시 받지 않고 배너가 닫히며 home_view 가 layout 하나를 싣고 한 번 나간다", async () => {
    await acceptAndExpectView("home-ko", { name: "home_view", params: ["layout"] });
  });

  it("TC-epic-20261102-032 결제 화면에서 허용하면 문서를 다시 받지 않고 배너가 닫히며 checkout_view 가 luck-deep 으로 한 번 나간다", async () => {
    await acceptAndExpectView("checkout-ko", { name: "checkout_view", params: { product: "luck-deep" } });
  });
});
