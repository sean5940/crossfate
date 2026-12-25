// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 유형 페이지의 분석 이벤트 인수 테스트(TC-type-intro-pages-32-007·008).
 * 007 은 동의한 방문의 유형 페이지에서만 type_page_view 가 1건 나가는지, 008 은 세 버튼이 type_cta_click 을 보낸 뒤
 * 생년월일 입력으로 이동하고 GA4 를 막아도 이동하는지 봐요.
 *
 * 렌더할 요소는 `await TypePage({ params })` 가 낸 요소를 문구 공급자로 감싼 것이에요.
 * 머리 단언은 각 TC 안에 두고, 이벤트 대역이 직접 부른 이벤트를 잡는지 먼저 확인해요(대역이 늘 0건을 내 부정 단언이 거짓 통과하는 일을 막아요).
 * 동의 전·거부 문맥은 대역 없이 실제 동의 제공자(`renderWithConsent`)로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 세요.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import type { AppLocale } from "@/i18n/config";
import { ANALYTICS_HANDOFF_TIMEOUT_MS, resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { typeKeyForSlug, typePageSlug } from "@/server/type-pages/type-page-content";
import { TYPE_CTA_UX_KEY, TYPE_INTRO_UX_KEYS } from "@/server/type-pages/ux-key";

import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { MEASUREMENT_ID } from "../../../integration_test/acceptance/epic-20261102/support/fixtures";
import { createEventLog, installLocationRecorder, resetLocationRecorder } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import {
  clearAllCookies,
  freshDocument,
  ga4Total,
  installRequestCounters,
  resetAnalyticsDoubles,
  viewEventCount,
} from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { allByKey, epicKey } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { BIRTH_KO, CTA_LABEL, K, PROD_ORIGIN, TYPE_COUNT, TYPE_SLUGS } from "../../../integration_test/acceptance/type-intro-pages-32/support/constants";
import { installResizeObserverStub, renderWithConsent, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { countErrors } from "../e2-e3-54-23/support/task7-support";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));

vi.setConfig({ testTimeout: 120_000 });

type Probe = ReturnType<typeof installGtagProbe>;

const FIRST_SLUG = TYPE_SLUGS.ko[0] ?? "";
const FIRST_EN_SLUG = TYPE_SLUGS.en[0] ?? "";
const openProbes: Probe[] = [];

beforeEach(() => {
  installResizeObserverStub();
  installRequestCounters();
});

afterEach(() => {
  for (const probe of openProbes.splice(0)) probe.restore();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  freshDocument();
  resetAnalyticsDoubles();
  resetLocationRecorder();
  resetResizeObserverStub();
  clearAllCookies();
  document.documentElement.style.removeProperty("--consent-banner-h");
});

/** `await TypePage({ params })` 가 낸 요소를 문구 공급자로 감싸요. 영어는 호출하는 쪽이 `ENABLED_LOCALES` 를 정해요. */
async function typeElement(locale: AppLocale, slug: string): Promise<ReactElement> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  const page = (await import("@/app/[locale]/type/[slug]/page")) as {
    default: (props: { params: Promise<{ locale: string; slug: string }> }) => Promise<ReactElement>;
  };
  const element = await page.default({ params: Promise.resolve({ locale, slug }) });
  return React.createElement(I18nProvider, { locale, messages: pickClientMessages(getMessages(locale).ui) }, element);
}

/** 동의 문맥 없이 대역만으로 그릴 때 쓰는 렌더예요. 루트 레이아웃처럼 `main` 으로 감싸요. */
function renderPlain(element: ReactElement) {
  return render(React.createElement("main", { tabIndex: -1 }, element));
}

/** 32 slug 와 32 유형 키가 짝인지 보고 첫 짝의 유형 키를 내요. */
async function expectSlugPairs(): Promise<string> {
  const { TYPE_KEYS } = await loadAxes();
  expect(TYPE_KEYS, "TYPE_KEYS 개수").toHaveLength(TYPE_COUNT);
  expect(TYPE_SLUGS.ko, "한국어 slug 개수").toHaveLength(TYPE_COUNT);
  const keys: string[] = [];
  const broken: string[] = [];
  for (const slug of TYPE_SLUGS.ko) {
    const key = typeKeyForSlug(slug);
    if (key === null || typePageSlug(key) !== slug) broken.push(slug);
    else keys.push(key);
  }
  expect(broken, "typeKeyForSlug 와 typePageSlug 가 짝이 아닌 slug").toEqual([]);
  expect([...keys].sort(), "slug 에서 얻은 유형 키 집합").toEqual([...TYPE_KEYS].sort());
  return keys[0] as string;
}

/** 대역을 놓고 목록에 올려요. 거두는 것은 `releaseProbe` 나 `afterEach` 예요. */
function placeProbe(): Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  openProbes.push(probe);
  return probe;
}

function releaseProbe(probe: Probe): void {
  probe.restore();
  openProbes.splice(openProbes.indexOf(probe), 1);
  resetAnalyticsForTest();
}

function eventsNamed(probe: Probe, name: string) {
  return probe.calls.filter((call) => call.command === "event" && call.name === name);
}

const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

/** GA4 기본 칸을 뺀 사용자 정의 매개변수예요. */
function userParams(call: { params?: Record<string, unknown> } | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([key]) => !GA4_DEFAULT_KEYS.includes(key)));
}

/** 이벤트 호출을 `log` 에 `gtag.<이벤트 이름>` 으로도 쌓아요. 이동 기록과 앞뒤를 견주려는 것이에요. */
function logGtagEvents(log: ReturnType<typeof createEventLog>): void {
  const bag = window as unknown as { gtag: (...args: unknown[]) => void };
  const inner = bag.gtag;
  bag.gtag = (...args: unknown[]) => {
    if (args[0] === "event") log.add(`gtag.${String(args[1])}`, args[2]);
    inner(...args);
  };
}

/** effect 와 이어진 비동기 갱신이 끝나도록 잠시 기다려요. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

/** 주소의 경로만 꺼내고 끝 `/` 하나를 떼요. 주소는 이 값이 글자 그대로 같은지로 견줘요. */
function pathOf(href: string): string {
  const decoded = decodeURI(new URL(href, PROD_ORIGIN).pathname);
  return decoded.length > 1 && decoded.endsWith("/") ? decoded.slice(0, -1) : decoded;
}

function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

describe("유형 페이지 보기 이벤트", () => {
  it("TC-type-intro-pages-32-007 동의한 방문의 한국어 유형 페이지에서만 type_page_view 가 type_key 하나로 1건 나간다", async () => {
    // 머리: 매개변수 이름, 유형 slug 짝, 대역이 직접 부른 type_page_view 를 잡는지
    expect(ANALYTICS_EVENT_PARAMS.type_page_view, "type_page_view 매개변수 이름").toEqual(["type_key"]);
    const typeKey = await expectSlugPairs();
    const head = placeProbe();
    trackEvent("type_page_view", { type_key: typeKey });
    expect(eventsNamed(head, "type_page_view"), "머리: 대역이 직접 부른 type_page_view 수").toHaveLength(1);
    expect(userParams(eventsNamed(head, "type_page_view")[0]), "머리: 직접 부른 type_page_view 매개변수").toEqual({ type_key: typeKey });
    releaseProbe(head);

    // (가) 동의한 문맥이에요. 한국어 렌더, StrictMode 렌더, 영어 렌더를 차례로 봐요.
    const probe = placeProbe();
    const views = () => eventsNamed(probe, "type_page_view");

    renderPlain(await typeElement("ko", FIRST_SLUG));
    await flush();
    expect(views(), "(가) ko 렌더 뒤 type_page_view 수").toHaveLength(1);
    expect(userParams(views()[0]), "(가) ko type_page_view 매개변수").toEqual({ type_key: typeKey });
    cleanup();

    probe.calls.length = 0;
    renderPlain(React.createElement(React.StrictMode, null, await typeElement("ko", FIRST_SLUG)));
    await flush();
    expect(views(), "(가) StrictMode ko 렌더 뒤 type_page_view 수").toHaveLength(1);
    expect(userParams(views()[0]), "(가) StrictMode ko type_page_view 매개변수").toEqual({ type_key: typeKey });
    cleanup();

    probe.calls.length = 0;
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    renderPlain(await typeElement("en", FIRST_EN_SLUG));
    await flush();
    expect(views(), "(가) en 렌더 뒤 type_page_view 수").toHaveLength(1);
    expect(userParams(views()[0]), "(가) en type_page_view 매개변수").toEqual({ type_key: typeKey });
    cleanup();
    releaseProbe(probe);

    // (나) 동의를 거부한 문맥이에요.
    freshDocument();
    clearAllCookies();
    renderWithConsent(await typeElement("ko", FIRST_SLUG), { locale: "ko", initialConsent: "denied" });
    await flush();
    expect(ga4Total(), "(나) GA4 요청 합").toBe(0);
    expect(viewEventCount("type_page_view"), "(나) dataLayer 의 type_page_view 항목 수").toBe(0);

    // (다) 저장된 선택이 없는 첫 방문이에요. 렌더 뒤 배너에서 거부를 골라요.
    freshDocument();
    clearAllCookies();
    renderWithConsent(await typeElement("ko", FIRST_SLUG), { locale: "ko", initialConsent: null });
    await flush();
    const reject = allByKey(document, epicKey("05.reject_button"));
    expect(reject, "(다) 거부 단추 수").toHaveLength(1);
    fireEvent.click(found(reject[0], "(다) 거부 단추"));
    await flush();
    expect(ga4Total(), "(다) GA4 요청 합").toBe(0);
    expect(viewEventCount("type_page_view"), "(다) dataLayer 의 type_page_view 항목 수").toBe(0);
  });
});

const POSITIONS = ["top", "systems", "bottom"] as const;
type Position = (typeof POSITIONS)[number];
const CTA_KEY: Record<Position, string> = { top: K.ctaTop, systems: K.ctaSystems, bottom: K.ctaBottom };

function follows(first: Element, second: Element): boolean {
  return (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

/** 키 요소 하나를 찾아요. 개수가 1이 아니면 assertion 으로 멈춰요. */
function onlyOne(key: string, label: string): Element {
  const list = allByKey(document, key);
  expect(list, `${label} ${key.replace("ux.type_intro_pages_32.", "")} 개수`).toHaveLength(1);
  return found(list[0], label);
}

const GA4_HOSTS = ["googletagmanager.com", "google-analytics.com", "analytics.google.com"];

function isGa4Url(arg: unknown): boolean {
  const url = typeof arg === "string" ? arg : arg instanceof URL ? arg.href : typeof arg === "object" && arg !== null && "url" in arg ? String((arg as { url: unknown }).url) : "";
  return GA4_HOSTS.some((host) => url.includes(host));
}

/** `target[key]` 를 바꾸고 되돌리는 함수를 내요. */
function replaceProperty(target: object, key: string, descriptor: PropertyDescriptor): () => void {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, ...descriptor });
  return () => {
    if (original) Object.defineProperty(target, key, original);
    else delete (target as Record<string, unknown>)[key];
  };
}

/**
 * GA4 주소로 가는 `fetch`·`sendBeacon`·`XMLHttpRequest.prototype.open`·`Image.src` 를 던지게 바꿔요.
 * jsdom 은 바깥 스크립트를 내려받지 않아 gtag.js 는 돌지 않아요. 되돌리는 함수를 내요.
 */
function installGa4Throwers(): () => void {
  const hit = (): never => {
    throw new Error("GA4 요청이 막혔어요");
  };
  const innerFetch = globalThis.fetch;
  const nativeSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  const innerOpen = XMLHttpRequest.prototype.open as (...args: unknown[]) => void;
  const restores = [
    replaceProperty(globalThis, "fetch", {
      writable: true,
      value: (input: unknown, init?: unknown) => (isGa4Url(input) ? hit() : (innerFetch as (a: unknown, b?: unknown) => Promise<Response>)(input, init)),
    }),
    replaceProperty(navigator, "sendBeacon", { writable: true, value: (url: unknown) => (isGa4Url(url) ? hit() : true) }),
    replaceProperty(XMLHttpRequest.prototype, "open", {
      writable: true,
      value(this: XMLHttpRequest, ...args: unknown[]) {
        if (args.some(isGa4Url)) hit();
        return innerOpen.apply(this, args);
      },
    }),
    replaceProperty(HTMLImageElement.prototype, "src", {
      get: nativeSrc?.get,
      set(value: unknown) {
        if (isGa4Url(value)) hit();
        nativeSrc?.set?.call(this, value);
      },
    }),
  ];
  return () => {
    for (const restore of restores.slice().reverse()) restore();
  };
}

describe("유형 페이지 버튼 이벤트", () => {
  /** GA4 를 막은 문맥에서 세 버튼을 차례로 눌러요. `gtagThrows` 면 렌더 뒤 `window.gtag` 를 던지는 함수로 바꿔요. */
  async function expectBlockedFlow(gtagThrows: boolean): Promise<void> {
    const label = gtagThrows ? "(나′)" : "(나)";
    freshDocument();
    clearAllCookies();
    const element = await typeElement("ko", FIRST_SLUG);
    const restoreThrowers = installGa4Throwers();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const errors = countErrors(consoleError);
    const recorder = installLocationRecorder();
    vi.useFakeTimers();
    try {
      const view = renderWithConsent(element, { locale: "ko", initialConsent: "granted" });
      await vi.advanceTimersByTimeAsync(0);
      if (gtagThrows) {
        (window as unknown as { gtag: () => void }).gtag = () => {
          throw new Error("gtag blocked");
        };
      }
      const main = found(view.container.querySelector("main"), `${label} main`);
      const before = norm(main.textContent ?? "");

      for (const position of POSITIONS) {
        const button = onlyOne(CTA_KEY[position], `${label} ${position} 버튼`);
        recorder.assign.length = 0;
        fireEvent.click(button);
        await vi.advanceTimersByTimeAsync(ANALYTICS_HANDOFF_TIMEOUT_MS);
        expect(recorder.assign, `${label} ${position} 버튼 뒤 location.assign 횟수`).toHaveLength(1);
        expect(pathOf(recorder.assign[0] as string), `${label} ${position} 버튼 뒤 이동 경로`).toBe(BIRTH_KO);
      }

      expect(errors.windowErrors(), `${label} error 이벤트 수`).toBe(0);
      expect(errors.unhandledRejections(), `${label} unhandledrejection 수`).toBe(0);
      expect(errors.consoleErrors(), `${label} console.error 수`).toBe(0);
      expect(norm(main.textContent ?? ""), `${label} 누른 뒤 main 글`).toBe(before);
    } finally {
      errors.restore();
      consoleError.mockRestore();
      restoreThrowers();
      vi.useRealTimers();
      recorder.restore();
    }
  }

  it("TC-type-intro-pages-32-008 세 버튼마다 type_cta_click 이 자리 값과 함께 1건 나간 뒤 입력 화면을 열고 GA4 를 막아도 입력 화면이 열린다", async () => {
    // 머리: Key 상수, 매개변수 이름, 버튼 글, 유형 slug 짝
    expect(TYPE_CTA_UX_KEY.top, "TYPE_CTA_UX_KEY top").toBe(K.ctaTop);
    expect(TYPE_CTA_UX_KEY.systems, "TYPE_CTA_UX_KEY systems").toBe(K.ctaSystems);
    expect(TYPE_CTA_UX_KEY.bottom, "TYPE_CTA_UX_KEY bottom").toBe(K.ctaBottom);
    for (const name of ["ctaTop", "systemsSection", "ctaSystems", "faqSection", "ctaBottom"] as const) {
      expect(TYPE_INTRO_UX_KEYS[name], `Key ${name}`).toBe(K[name]);
    }
    expect(ANALYTICS_EVENT_PARAMS.type_cta_click, "type_cta_click 매개변수 이름").toEqual(["type_key", "cta_position"]);
    expect(TYPE_PAGE_UI_COPY_KO.ctaLabel, "버튼 글 고정 문구").toBe(CTA_LABEL);
    const typeKey = await expectSlugPairs();

    // (가) GA4 대역이 받는 문맥이에요. 먼저 세 버튼의 모양과 문서 순서를 봐요.
    const probe = placeProbe();
    const log = createEventLog();
    logGtagEvents(log);
    const recorder = installLocationRecorder(log);
    renderPlain(await typeElement("ko", FIRST_SLUG));
    await flush();

    const buttons = POSITIONS.map((position) => onlyOne(CTA_KEY[position], `${position} 버튼`));
    for (const [index, button] of buttons.entries()) {
      const position = POSITIONS[index];
      expect(button.tagName, `${position} 버튼 태그`).toBe("A");
      expect(pathOf(button.getAttribute("href") ?? ""), `${position} 버튼 href 경로`).toBe(BIRTH_KO);
      expect(norm(button.textContent ?? ""), `${position} 버튼 글`).toBe(CTA_LABEL);
    }
    const [top, systems, bottom] = buttons as [Element, Element, Element];
    const systemsSection = onlyOne(K.systemsSection, "01.systems_section");
    const faqSection = onlyOne(K.faqSection, "01.faq_section");
    expect(follows(top, systemsSection), "01.cta_top 이 01.systems_section 보다 앞").toBe(true);
    expect(follows(systemsSection, systems), "01.cta_systems 가 01.systems_section 보다 뒤").toBe(true);
    const between = [...document.querySelectorAll("[data-ux-key]")].filter(
      (el) => !systemsSection.contains(el) && !el.contains(systems) && el !== systems && follows(systemsSection, el) && follows(el, systems),
    );
    expect(
      between.map((el) => el.getAttribute("data-ux-key")),
      "01.systems_section 과 01.cta_systems 사이의 Key 요소",
    ).toEqual([]);
    expect(follows(faqSection, bottom), "01.cta_bottom 이 01.faq_section 보다 뒤").toBe(true);

    // (가) 누를 때마다 type_cta_click 이 1건 나가고 이동보다 앞서요.
    for (const position of POSITIONS) {
      probe.calls.length = 0;
      recorder.assign.length = 0;
      log.clear();
      fireEvent.click(onlyOne(CTA_KEY[position], `${position} 버튼`));
      await waitFor(() => expect(recorder.assign, `(가) ${position} 버튼 뒤 location.assign 횟수`).toHaveLength(1));
      const clicks = eventsNamed(probe, "type_cta_click");
      expect(clicks, `(가) ${position} 버튼 뒤 type_cta_click 수`).toHaveLength(1);
      expect(userParams(clicks[0]), `(가) ${position} type_cta_click 매개변수`).toEqual({ type_key: typeKey, cta_position: position });
      expect(log.isBefore("gtag.type_cta_click", "location.assign"), `(가) ${position} type_cta_click 이 location.assign 보다 앞`).toBe(true);
      expect(pathOf(recorder.assign[0] as string), `(가) ${position} 이동 경로`).toBe(BIRTH_KO);
    }
    recorder.restore();
    cleanup();
    releaseProbe(probe);

    // (나) GA4 요청이 막힌 문맥, (나′) 거기에 gtag 호출이 던지는 문맥이에요.
    await expectBlockedFlow(false);
    await expectBlockedFlow(true);
  });
});
