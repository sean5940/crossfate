// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 고른 선택이 저장되는지와 저장할 수 없는 브라우저의 동작을 보는 인수 테스트다. TC-epic-20261102-033·034 를 본다.
 *
 * 모든 시험은 첫 줄에서 `assertHead` 를 부른다. 영어 켬과 문구 상수 = ADR 상수와, 허용한 문맥에서 (ㄱ) 이 1 이고
 * home_view 가 1건이라는 대조다.
 * 요청 쿠키는 `vi.hoisted` 로 만든 가변 홀더가 `next/headers` 의 `cookies()` 로 내보낸다.
 * `usePathname` 은 현재 주소를 읽게 해서 `history.pushState` 뒤 클라이언트 이동을 구분하게 한다.
 */

import { act, fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { ConsentProvider } from "@/components/analytics/ConsentProvider";
import { getConsentMessages } from "@/components/analytics/messages";
import { homePageElement } from "@/components/home/home-page-element";
import { birthPageElement } from "@/components/start-intent/birth-flow";
import { isLocaleEnabled, type AppLocale } from "@/i18n/config";
import {
  ANALYTICS_CONSENT_MAX_AGE_S,
  consentCookieString,
  readAnalyticsConsent,
  type AnalyticsConsent,
} from "@/lib/analytics/consent";
import { ANALYTICS_HANDOFF_TIMEOUT_MS } from "@/lib/analytics/client";
import { setConsent } from "@/lib/analytics/consent-client";
import { readConsentFromRequest } from "@/lib/analytics/consent-server";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { installBrowserStubs, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import {
  MEASUREMENT_ID,
  SITE_ORIGIN,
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
  React,
  renderToHtml,
  renderWithConsent,
  requestCount,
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

const requestCookies = vi.hoisted(() => ({ header: "" }));

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/epic-20261102/support/context-parts")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", () => {
  const entries = (): { name: string; value: string }[] =>
    requestCookies.header
      .split(";")
      .map((pair) => pair.trim())
      .filter((pair) => pair.includes("="))
      .map((pair) => ({ name: pair.slice(0, pair.indexOf("=")), value: pair.slice(pair.indexOf("=") + 1) }));
  return {
    cookies: async () => ({
      get: (name: string) => entries().find((entry) => entry.name === name),
      getAll: () => entries(),
      has: (name: string) => entries().some((entry) => entry.name === name),
      set: () => undefined,
      delete: () => undefined,
    }),
    headers: async () => new Headers(),
  };
});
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

const cleanups: Array<() => void> = [];

beforeEach(() => {
  stubEnglishEnv();
  installBrowserStubs();
  installResizeObserverStub();
  installRequestCounters();
  useReadingCountSource(fixedSource({ personal: 300, match: 0 }));
});

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  requestCookies.header = "";
  freshDocument();
  resetAnalyticsDoubles();
  resetLocationRecorder();
  resetResizeObserverStub();
  removeBrowserStubs();
  clearAllCookies();
  restoreEnv();
  resetReadingCountDoubles();
  resetContextParts();
  vi.restoreAllMocks();
});

type PageKind = "home-ko" | "birth-ko";

async function pageOf(kind: PageKind): Promise<ReactElement> {
  const made = await settle(() => (kind === "home-ko" ? homePageElement("ko") : birthPageElement("ko")));
  expect(made.ok, `${kind} 요소 만들기${made.ok ? "" : ` 가 던졌다: ${describeError(made.error)}`}`).toBe(true);
  return (made as { ok: true; value: ReactElement }).value;
}

/** 루트 레이아웃과 같은 꼴의 감쌈이다. 다시 그릴 때 같은 제공자 인스턴스가 이어지도록 직접 만든다. */
function consentTree(element: ReactElement, locale: AppLocale, initialConsent: AnalyticsConsent): ReactElement {
  return React.createElement(ConsentProvider, {
    initialConsent,
    measurementId: MEASUREMENT_ID,
    siteOrigin: SITE_ORIGIN,
    locale,
    children: React.createElement(
      React.Fragment,
      null,
      React.createElement("main", { tabIndex: -1 }, element),
      React.createElement(CookieSettingsButton, { label: getConsentMessages(locale).cookieSettings }),
    ),
  });
}

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

async function mount(kind: PageKind, initialConsent: AnalyticsConsent) {
  const view = renderWithConsent(await pageOf(kind), { locale: "ko", initialConsent });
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

/** 고른 뒤 새 문서로 다시 열고 서버가 읽은 값과 서버 HTML 과 브라우저 렌더 결과를 돌려준다. */
async function chooseThenReopen(choice: "accept" | "reject") {
  await mount("home-ko", null);
  await press(keyed(choice === "accept" ? "05.accept_button" : "05.reject_button"));
  const savedCookie = document.cookie;
  expect(savedCookie, "고른 뒤 남은 쿠키").toContain("analytics_consent_2=");
  freshDocument();

  requestCookies.header = savedCookie;
  const read = await settle(() => readConsentFromRequest());
  expect(read.ok, `readConsentFromRequest${read.ok ? "" : ` 가 던졌다: ${describeError(read.error)}`}`).toBe(true);
  const initial = (read as { ok: true; value: AnalyticsConsent }).value;

  const rendered = await settle(async () => renderToHtml(consentTree(await homePageElement("ko"), "ko", initial)));
  expect(rendered.ok, `서버 HTML 렌더${rendered.ok ? "" : ` 가 던졌다: ${describeError(rendered.error)}`}`).toBe(true);
  const serverHtml = (rendered as { ok: true; value: string }).value;

  await mount("home-ko", initial);
  return { initial, serverHtml };
}

describe("TC-epic-20261102-033 고른 뒤 다시 열면 저장된 선택을 따른다", () => {
  it("TC-epic-20261102-033 허용한 뒤 다시 열면 배너 없이 home_view 가 나가고 선택 쿠키는 180일 Secure 꼴이다", async () => {
    await assertHead();

    const { initial, serverHtml } = await chooseThenReopen("accept");

    expect(initial, "요청 쿠키로 읽은 선택").toBe("granted");
    expect(serverHtml.includes(epicKey("05.banner")), "서버 HTML 의 배너").toBe(false);
    expect(allByKey(document, epicKey("05.banner")), "다시 연 화면의 배너").toHaveLength(0);
    expect(viewEventCount("home_view"), "다시 연 화면의 home_view").toBe(1);
    expect(countGa4Scripts(), "다시 연 화면의 (ㄱ)").toBe(1);
    expect(consentCookieString("granted", true), "Secure 쿠키 문자열").toBe(
      "analytics_consent_2=granted; Path=/; Max-Age=15552000; SameSite=Lax; Secure",
    );
  });

  it("TC-epic-20261102-033 거부한 뒤 다시 열면 배너 없이 GA4 요청이 0이고 Secure 없는 쿠키 문자열도 같은 꼴이다", async () => {
    await assertHead();

    const { initial, serverHtml } = await chooseThenReopen("reject");

    expect(initial, "요청 쿠키로 읽은 선택").toBe("denied");
    expect(serverHtml.includes(epicKey("05.banner")), "서버 HTML 의 배너").toBe(false);
    expect(allByKey(document, epicKey("05.banner")), "다시 연 화면의 배너").toHaveLength(0);
    expect(ga4Total(), "다시 연 화면의 GA4 요청 합").toBe(0);
    expect(consentCookieString("denied", false), "Secure 없는 쿠키 문자열").toBe(
      "analytics_consent_2=denied; Path=/; Max-Age=15552000; SameSite=Lax",
    );
    expect(ANALYTICS_CONSENT_MAX_AGE_S, "선택 쿠키 유지 초").toBe(15_552_000);
  });
});

/** 쿠키 쓰기를 버리고 웹 저장소 쓰기를 던지게 한다. 되돌리는 것은 afterEach 의 cleanups 다. */
function blockStorageWrites(): void {
  const native = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get: () => native?.get?.call(document) as string,
    set: () => undefined,
  });
  cleanups.push(() => {
    delete (document as unknown as { cookie?: unknown }).cookie;
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("저장 공간에 쓸 수 없습니다");
  });
}

/** 잡히지 않은 오류 수를 센다. jsdom 의 이동 미구현 알림과 act 경고는 오류로 세지 않는다. */
function watchUncaught(): { count(): number } {
  let count = 0;
  const bump = () => {
    count += 1;
  };
  window.addEventListener("error", bump);
  window.addEventListener("unhandledrejection", bump);
  cleanups.push(() => {
    window.removeEventListener("error", bump);
    window.removeEventListener("unhandledrejection", bump);
  });
  vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    const text = String(args[0]);
    if (!text.includes("act(") && !text.includes("Not implemented")) count += 1;
  });
  return { count: () => count };
}

const DISABLE_FLAG = `ga-disable-${MEASUREMENT_ID}`;

describe("TC-epic-20261102-034 선택을 저장할 수 없는 브라우저", () => {
  it("TC-epic-20261102-034 클라이언트 이동 뒤에는 배너가 다시 뜨고 수집이 멈추며 다시 허용하면 켜진다", async () => {
    await assertHead();
    blockStorageWrites();
    installLocationRecorder();
    const uncaught = watchUncaught();
    const bag = window as unknown as Record<string, unknown>;

    const view = render(consentTree(await pageOf("home-ko"), "ko", null));
    await flush();
    await press(keyed("05.accept_button"));
    expect(viewEventCount("home_view"), "첫 허용 뒤 메인의 home_view").toBe(1);
    const eventsBefore = dataLayerCounts().event;
    const requestsBefore = requestCount();

    window.history.pushState(null, "", "/birth");
    view.rerender(consentTree(await pageOf("birth-ko"), "ko", null));
    await flush();

    expect(allByKey(document, epicKey("05.banner")), "이동 뒤 배너").toHaveLength(1);
    expect(bag[DISABLE_FLAG], "이동 뒤 ga-disable 표지").toBe(true);
    expect(dataLayerCounts().event, "다시 허용하기 전 (ㄴ)의 event 수").toBe(eventsBefore);
    expect(requestCount(), "다시 허용하기 전 (ㄷ)").toBe(requestsBefore);

    await press(keyed("05.accept_button"));
    expect(allByKey(document, epicKey("05.banner")), "다시 허용 뒤 배너").toHaveLength(0);
    expect(bag[DISABLE_FLAG], "다시 허용 뒤 ga-disable 표지").not.toBe(true);
    expect(setConsent("granted"), "저장 실패 때 setConsent 반환값").toEqual({ persisted: false });
    expect(uncaught.count(), "잡히지 않은 오류 수").toBe(0);
  });

  it("TC-epic-20261102-034 문서 이동 뒤에는 새 문서에서 배너가 다시 뜨고 다시 허용하기 전까지 GA4 요청이 0이다", async () => {
    await assertHead();
    blockStorageWrites();
    const recorder = installLocationRecorder();
    const uncaught = watchUncaught();

    await mount("home-ko", null);
    await press(keyed("05.accept_button"));
    expect(viewEventCount("home_view"), "첫 허용 뒤 메인의 home_view").toBe(1);
    await press(keyed("01.card_personal"));
    // 허용한 뒤라 gtag 가 있어 이동은 event_callback 이나 상한(ADR-0024, 300ms)이 지난 뒤에 일어난다.
    // 이 시험의 대역은 콜백을 부르지 않으므로 상한보다 조금 더 기다린다.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, ANALYTICS_HANDOFF_TIMEOUT_MS + 50));
    });
    expect(recorder.assign, "카드 누름의 location.assign").toHaveLength(1);

    freshDocument();
    await mount("birth-ko", null);
    expect(allByKey(document, epicKey("05.banner")), "새 문서의 배너").toHaveLength(1);
    expect(ga4Total(), "다시 허용하기 전 GA4 요청 합").toBe(0);

    await press(keyed("05.accept_button"));
    expect(allByKey(document, epicKey("05.banner")), "다시 허용 뒤 배너").toHaveLength(0);
    expect(countGa4Scripts(), "다시 허용 뒤 (ㄱ)").toBe(1);
    expect(uncaught.count(), "잡히지 않은 오류 수").toBe(0);
  });
});
