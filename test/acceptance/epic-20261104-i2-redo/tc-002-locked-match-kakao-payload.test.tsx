// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 잠긴 궁합의 카카오톡 버튼이 지금 궁합 주소만 넘기고 match_share_click 을 kakao 로 한 번 보내는지 본다(TC-002).
 * 동의 granted 판과 denied 판을 차례로 그린다. denied 판은 공유는 열리고 이벤트만 나가지 않는다.
 */

import { act, cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { captureOutgoingShares, KAKAO_TEST_JS_KEY, type ShareCapture } from "@/test-support/share-capture";

import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import {
  assertGa4HeadAlive,
  customParams,
  eventCalls,
  installIntersectionObserverStub,
  MEASUREMENT_ID,
  press,
  resetIntersectionObserverStub,
  type Ga4Probe,
} from "../epic-20261104/support/shared";
import { birthLeaks, byKey, flush, KAKAO_MATCH, lockedMatchFixture, matchElement, MATCH_BOX, mount, must, queryAndHash, waitForKeyCount } from "./support/widget";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type Gtag = (...args: unknown[]) => void;

const caps: ShareCapture[] = [];
const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const cap of caps.splice(0).reverse()) cap.restore();
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** gtag 이벤트와 카카오 `sendDefault` 호출을 부른 차례대로 쌓는다. */
function recordOrder(order: string[]): void {
  const host = window as unknown as { gtag: Gtag; Kakao: { Share: { sendDefault: (...args: unknown[]) => void } } };
  const gtag = host.gtag;
  host.gtag = (...args) => {
    if (args[0] === "event") order.push(`gtag:${String(args[1])}`);
    gtag(...args);
  };
  const share = host.Kakao.Share;
  const sendDefault = share.sendDefault;
  share.sendDefault = (...args) => {
    order.push("kakao:sendDefault");
    sendDefault(...args);
  };
}

describe("잠긴 궁합 카카오톡 버튼", () => {
  it("TC-epic-20261104-i2-redo-002 잠긴 궁합의 카카오톡 버튼은 지금 궁합 주소만 넘기고 match_share_click 을 kakao 로 한 번 보낸다", async () => {
    const { kakaoJsKey, kakaoShareArgs } = await import("@/lib/share/kakao");
    const sample = kakaoShareArgs({ url: "https://crossfate.app/match/x", title: "T", imageUrl: "https://crossfate.app/og.png" });
    expect(sample, "kakaoShareArgs 견본").toEqual({
      objectType: "feed",
      content: { title: "T", imageUrl: "https://crossfate.app/og.png", link: { mobileWebUrl: "https://crossfate.app/match/x", webUrl: "https://crossfate.app/match/x" } },
    });
    expect("buttons" in sample, "kakaoShareArgs 견본의 buttons 칸").toBe(false);

    assertGa4HeadAlive();
    const { resultId, matchId } = await lockedMatchFixture();
    const { matchShareUrl } = await import("@/components/ShareBar");
    const url = matchShareUrl(window.location.origin, "ko", matchId);

    // granted 판
    const granted = captureOutgoingShares(window, { kakao: "ready" });
    caps.push(granted);
    expect(kakaoJsKey(), "「키 있음·SDK 준비」 문맥의 서버 쪽 키").toBe(KAKAO_TEST_JS_KEY);
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    probes.push(probe);
    const order: string[] = [];
    recordOrder(order);
    const observer = installIntersectionObserverStub();
    const screen = await mount("granted 판 잠긴 궁합", () => matchElement(matchId, resultId));
    const box = must(byKey(screen, MATCH_BOX), "granted 판 07.share_box");
    const watching = observer.instances.filter((instance) => Array.from(instance.targets).some((target) => target === box || target.contains(box) || box.contains(target)));
    const target = must(Array.from(watching[0]?.targets ?? [])[0], "granted 판 상자 관찰 대상");
    act(() => {
      observer.fire(target, { isIntersecting: true, intersectionRatio: 0.6 });
    });
    const [kakao] = await waitForKeyCount(screen, KAKAO_MATCH, 1, "granted 판 잠긴 궁합 KAKAO_MATCH 수");
    press(kakao as HTMLElement);
    await flush();

    expect(granted.kakaoCalls, "granted 판 kakaoCalls 수").toHaveLength(1);
    const args = granted.kakaoCalls[0];
    expect(args?.objectType, "카카오 인자 objectType").toBe("feed");
    expect({ webUrl: args?.content.link.webUrl, mobileWebUrl: args?.content.link.mobileWebUrl }, "카카오 카드 링크 두 칸").toEqual({ webUrl: url, mobileWebUrl: url });
    expect(queryAndHash(args?.content.link.webUrl ?? ""), "webUrl 의 search·hash").toEqual({ search: "", hash: "" });
    expect(queryAndHash(args?.content.link.mobileWebUrl ?? ""), "mobileWebUrl 의 search·hash").toEqual({ search: "", hash: "" });
    expect(JSON.stringify(args).includes("utm_"), "카카오 인자에 utm_").toBe(false);
    expect(birthLeaks(args), "카카오 인자에 든 생년월일 노출 검사 문자열").toEqual([]);

    const events = eventCalls(probe);
    const views = events.filter((call) => call.name === "match_share_box_view");
    const clicks = events.filter((call) => call.name === "match_share_click");
    expect(views.map(customParams), "match_share_box_view 사용자 정의 매개변수").toEqual([{ state: "locked" }]);
    expect(clicks.map(customParams), "match_share_click 사용자 정의 매개변수").toEqual([{ state: "locked", method: "kakao" }]);
    expect(order.filter((entry) => entry === "gtag:match_share_click" || entry === "kakao:sendDefault"), "누름 이벤트와 카카오 호출의 차례").toEqual([
      "gtag:match_share_click",
      "kakao:sendDefault",
    ]);

    // denied 판
    cleanup();
    for (const cap of caps.splice(0).reverse()) cap.restore();
    for (const earlier of probes.splice(0).reverse()) earlier.restore();
    resetIntersectionObserverStub();
    const denied = captureOutgoingShares(window, { kakao: "ready" });
    caps.push(denied);
    resetAnalyticsForTest();
    const deniedProbe = installGtagProbe({ consent: "denied", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    probes.push(deniedProbe);
    const deniedObserver = installIntersectionObserverStub();
    const deniedScreen = await mount("denied 판 잠긴 궁합", () => matchElement(matchId, resultId));
    const deniedBox = must(byKey(deniedScreen, MATCH_BOX), "denied 판 07.share_box");
    const deniedWatching = deniedObserver.instances.filter((instance) =>
      Array.from(instance.targets).some((t) => t === deniedBox || t.contains(deniedBox) || deniedBox.contains(t)),
    );
    const deniedTarget = must(Array.from(deniedWatching[0]?.targets ?? [])[0], "denied 판 상자 관찰 대상");
    act(() => {
      deniedObserver.fire(deniedTarget, { isIntersecting: true, intersectionRatio: 0.6 });
    });
    const [deniedKakao] = await waitForKeyCount(deniedScreen, KAKAO_MATCH, 1, "denied 판 잠긴 궁합 KAKAO_MATCH 수");
    press(deniedKakao as HTMLElement);
    await flush();
    expect(denied.kakaoCalls, "denied 판 kakaoCalls 수").toHaveLength(1);
    expect(eventCalls(deniedProbe), "denied 판 GA4 이벤트").toHaveLength(0);
    // 양성 대조: 같은 문맥(denied 판을 그린 뒤)에서 granted 대역을 다시 놓으면 이벤트 한 건이 잡힌다.
    // 대역 설치가 이 문맥에서 늘 0건을 내는 거짓 통과를 막는다.
    const { trackEvent } = await import("@/lib/analytics/client");
    resetAnalyticsForTest();
    const control = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    probes.push(control);
    trackEvent("result_section_open", { section: "love" });
    expect(eventCalls(control), "denied 판 뒤 대조 대역이 잡은 이벤트").toHaveLength(1);
  });
});
