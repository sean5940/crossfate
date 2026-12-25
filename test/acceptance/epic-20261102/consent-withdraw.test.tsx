// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 동의를 거두는 길과 배너가 화면을 막지 않는지를 보는 인수 테스트다. TC-epic-20261102-035·036·038 을 본다.
 *
 * 모든 시험은 첫 줄에서 `assertHead` 를 부른다. 영어 켬과 문구 상수 = ADR 상수와, 허용한 문맥에서 (ㄱ) 이 1 이고
 * home_view 가 1건이라는 대조다.
 * 036 이 읽는 전역 CSS 는 apps/web/app/globals.css 다(루트 레이아웃이 불러오는 파일).
 */

import { act, fireEvent, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";
import { homeCardHref } from "@/components/home/home-cards";
import { privacyPageElement } from "@/components/legal/privacy-page-element";
import { isLocaleEnabled, type AppLocale } from "@/i18n/config";
import { gaCookieNames, readAnalyticsConsent, type AnalyticsConsent } from "@/lib/analytics/consent";

import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { installBrowserStubs, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import {
  MEASUREMENT_ID,
  OTU_CONSENT_CHECKBOX,
  OTU_CONSENT_LABEL,
  OTU_PAY_BUTTON,
  PAID_RESULT,
  allByKey,
  assertCopyEqualsAdrConstants,
  byKey,
  clearAllCookies,
  countGa4Scripts,
  createEventLog,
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
  recordingOpener,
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

const cleanups: Array<() => void> = [];

beforeEach(() => {
  stubEnglishEnv();
  // 그룹 카드는 그룹 단계가 열렸을 때만 그린다. 운영처럼 연 상태에서 카드 셋을 본다.
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  installBrowserStubs();
  installResizeObserverStub();
  installRequestCounters();
  useReadingCountSource(fixedSource({ personal: 300, match: 0 }));
});

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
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

type PageKind = "home-ko" | "checkout-ko" | "privacy-ko";

async function pageOf(kind: PageKind): Promise<ReactElement> {
  const made = await settle(async () => {
    if (kind === "home-ko") return homePageElement("ko");
    if (kind === "privacy-ko") return privacyPageElement("ko");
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

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolveTimer) => setTimeout(resolveTimer, 0));
  });
}

async function mountElement(element: ReactElement, initialConsent: AnalyticsConsent, locale: AppLocale = "ko") {
  const view = renderWithConsent(element, { locale, initialConsent });
  await flush();
  return view;
}

async function mount(kind: PageKind, initialConsent: AnalyticsConsent) {
  return mountElement(await pageOf(kind), initialConsent);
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

/** 이전에 허용해 둔 방문자의 쿠키다. `_ga` 는 호스트 전용과 Domain 지정 둘이고 `_ga_<id>` 가 하나다. */
function setGrantedVisitorCookies(): void {
  document.cookie = "analytics_consent_2=granted; Path=/";
  document.cookie = "_ga=GA1.1.111.222; Path=/";
  document.cookie = "_ga=GA1.1.111.222; Domain=crossfate.app; Path=/";
  document.cookie = "_ga_TEST1234=GS1.1.333; Domain=crossfate.app; Path=/";
}

const DISABLE_FLAG = `ga-disable-${MEASUREMENT_ID}`;

describe("TC-epic-20261102-035 쿠키 설정에서 거부로 바꾸기", () => {
  it("TC-epic-20261102-035 메인에서 쿠키 설정을 열어 거부하면 GA4 쿠키가 지워지고 수집이 멈추며 포커스가 쿠키 설정으로 돌아온다", async () => {
    await assertHead();
    const recorder = installLocationRecorder();
    setGrantedVisitorCookies();
    expect(document.cookie, "허용 방문자 쿠키가 jsdom 에 들어갔다").toContain("_ga=");

    await mount("home-ko", "granted");
    expect(allByKey(document, epicKey("05.banner")), "쿠키 설정을 누르기 전 배너").toHaveLength(0);
    expect(viewEventCount("home_view"), "허용 방문자의 home_view").toBe(1);
    expect(countGa4Scripts(), "허용 방문자의 (ㄱ)").toBe(1);

    const settings = keyed("05.cookie_settings");
    await press(settings);
    expect(allByKey(document, epicKey("05.banner")), "쿠키 설정을 누른 뒤 배너").toHaveLength(1);
    const eventsBefore = dataLayerCounts().event;
    const requestsBefore = requestCount();

    await press(keyed("05.reject_button"));

    expect(gaCookieNames(document.cookie), "거부 뒤 GA4 쿠키").toEqual([]);
    expect(readAnalyticsConsent(document.cookie), "거부 뒤 저장된 선택").toBe("denied");
    expect((window as unknown as Record<string, unknown>)[DISABLE_FLAG], "거부 뒤 ga-disable 표지").toBe(true);
    expect(document.activeElement, "배너가 닫힌 뒤 포커스").toBe(settings);

    await press(keyed("01.card_group"));
    expect(dataLayerCounts().event, "카드 누름 뒤 (ㄴ)의 event 수").toBe(eventsBefore);
    expect(requestCount(), "카드 누름 뒤 (ㄷ)").toBe(requestsBefore);
    expect(recorder.assign, "카드 누름의 location.assign").toHaveLength(1);
  });

  it("TC-epic-20261102-035 결제 화면과 처리방침에서도 쿠키 설정을 누르면 배너가 열린다", async () => {
    await assertHead();
    document.cookie = "analytics_consent_2=denied; Path=/";

    await mount("checkout-ko", "denied");
    const settings = allByKey(document, epicKey("05.cookie_settings"));
    expect(settings, "결제 화면의 05.cookie_settings 수").toHaveLength(1);
    const pay = found(byKey(document, OTU_PAY_BUTTON), "결제 버튼");
    expect(follows(pay, found(settings[0], "05.cookie_settings")), "쿠키 설정이 결제 버튼 뒤").toBe(true);
    expect(ga4Total(), "거부한 새 문서의 GA4 요청 합").toBe(0);
    await press(found(settings[0], "05.cookie_settings"));
    expect(allByKey(document, epicKey("05.banner")), "결제 화면에서 쿠키 설정을 누른 뒤 배너").toHaveLength(1);
    expect(ga4Total(), "배너를 연 뒤 GA4 요청 합").toBe(0);

    freshDocument();
    await mount("privacy-ko", "denied");
    await press(keyed("06.cookie_settings_link"));
    expect(allByKey(document, epicKey("05.banner")), "처리방침에서 쿠키 설정 링크를 누른 뒤 배너").toHaveLength(1);
  });
});

const GLOBALS_CSS = resolve(dirname(fileURLToPath(import.meta.url)), "../../../apps/web/app/globals.css");

describe("TC-epic-20261102-036 배너가 떠 있어도 화면 배치가 그대로다", () => {
  it("TC-epic-20261102-036 배너가 떠 있어도 카드와 결제 버튼 앞 두 요소의 이웃 관계가 그대로이고 배너가 화면을 막지 않는다", async () => {
    await assertHead();
    const bannerHeight = () => document.documentElement.style.getPropertyValue("--consent-banner-h");

    await mount("home-ko", null);
    expect(bannerHeight(), "메인에서 배너가 떠 있는 동안의 띠 높이").toBe("180px");
    const homeBanner = keyed("05.banner");
    for (const name of ["01.card_personal", "01.card_group", "01.card_match"] as const) {
      const card = keyed(name);
      expect(homeBanner.contains(card), `${name} 가 배너 안`).toBe(false);
      expect(follows(card, homeBanner), `${name} 가 배너보다 앞`).toBe(true);
    }

    freshDocument();
    document.documentElement.style.removeProperty("--consent-banner-h");
    await mount("checkout-ko", null);
    expect(bannerHeight(), "결제 화면에서 배너가 떠 있는 동안의 띠 높이").toBe("180px");
    const banner = keyed("05.banner");
    const restriction = keyed("04.restriction_sentence");
    const label = found(byKey(document, OTU_CONSENT_LABEL), "결제 확인 칸 문구");
    const pay = found(byKey(document, OTU_PAY_BUTTON), "결제 버튼");
    for (const [name, element] of [["04.restriction_sentence", restriction], ["consent_label", label], ["pay_button", pay]] as const) {
      expect(banner.contains(element), `${name} 가 배너 안`).toBe(false);
      expect(follows(element, banner), `${name} 가 배너보다 앞`).toBe(true);
    }
    expect(pay.previousElementSibling, "결제 버튼 바로 앞 형제").toBe(label);
    expect(label.previousElementSibling, "결제 확인 칸 문구 바로 앞 형제").toBe(restriction);
    expect(banner.getAttribute("aria-modal"), "배너 aria-modal").toBeNull();
    expect(banner.getAttribute("role"), "배너 role").not.toBe("dialog");
    expect(document.body.style.overflow, "body overflow").not.toBe("hidden");

    await press(keyed("05.accept_button"));
    expect(bannerHeight(), "배너가 닫힌 뒤의 띠 높이").toBe("");
  });

  it("TC-epic-20261102-036 전역 CSS 가 배너 높이만큼 스크롤 여백과 끝 여백을 둔다", async () => {
    await assertHead();
    const css = readFileSync(GLOBALS_CSS, "utf8");

    expect(css.includes("scroll-padding-bottom: var(--consent-banner-h"), "전역 CSS 의 scroll-padding-bottom").toBe(true);
    expect(css.includes("padding-bottom: var(--consent-banner-h"), "전역 CSS 의 padding-bottom").toBe(true);
  });
});

describe("TC-epic-20261102-038 배너를 고르지 않은 채로도 이동과 결제창 열기가 된다", () => {
  it("TC-epic-20261102-038 배너를 건드리지 않고 카드를 누르면 바로 이동하고 GA4 요청은 0이다", async () => {
    await assertHead();
    const recorder = installLocationRecorder();
    const errors = watchUncaught();

    await mount("home-ko", null);
    await press(keyed("01.card_group"));

    const href = await settle(() => homeCardHref("group", "ko"));
    expect(href.ok, "homeCardHref('group', 'ko')").toBe(true);
    expect(recorder.assign, "카드 누름 직후의 location.assign").toEqual([(href as { ok: true; value: string }).value]);
    expect(allByKey(document, epicKey("05.banner")), "배너가 그대로 떠 있음").toHaveLength(1);
    expect(ga4Total(), "GA4 요청 합").toBe(0);
    expect(errors.count(), "잡히지 않은 오류 수").toBe(0);
  });

  it("TC-epic-20261102-038 배너를 건드리지 않고 동의 칸을 체크한 뒤 결제 버튼을 누르면 결제창이 열리고 GA4 요청은 0이다", async () => {
    await assertHead();
    const log = createEventLog();
    const opener = recordingOpener([PAID_RESULT], log);
    const errors = watchUncaught();

    const element = await settle(() =>
      mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
    );
    expect(element.ok, `결제 화면 요소 만들기${element.ok ? "" : ` 가 던졌다: ${describeError(element.error)}`}`).toBe(true);
    await mountElement((element as { ok: true; value: ReactElement }).value, null);

    await press(found(byKey(document, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
    await press(found(byKey(document, OTU_PAY_BUTTON), "결제 버튼"));
    await waitFor(() => expect(opener.calls, "결제창 열림 수").toHaveLength(1));

    expect(allByKey(document, epicKey("05.banner")), "배너가 그대로 떠 있음").toHaveLength(1);
    expect(ga4Total(), "GA4 요청 합").toBe(0);
    expect(errors.count(), "잡히지 않은 오류 수").toBe(0);
  });
});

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
