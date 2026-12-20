// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 궁합 보내기 상자와 결제 화면에서 나가는 GA4 이벤트가 앞 에픽 규격 그대로인지 jsdom 에서 본다. TC-011·012 이다.
 * 이 에픽은 이벤트 코드를 바꾸지 않아서 둘 다 쓰자마자 통과해야 한다(`baseline: green`). 기존 심볼만 쓴다.
 *
 * - TC-011 은 TC-epic-20261104-044 의 궁합 흐름과 같다. 잠긴 궁합 화면에서 보내기 상자를 보이게 하고 주소 복사를 누른다.
 * - TC-012 는 TC-epic-20261104-043 과 TC-epic-20261115-2-007 의 결제 진입 흐름과 같다. 결과 화면 안내 카드 주소로 결제 화면에 들어가 동의하고 결제 버튼을 누른다.
 *   결제 대행은 결제창 여는 쪽만 대역으로 둬 실제 결제 요청이 나가지 않는다.
 * 공통 머리(`beforeEach`·`afterEach`)는 픽스처 초기화와 대역 정리만 한다. GA4 대역과 매개변수 정의 확인은 각 시험 본문이 한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";

import {
  CONSENT_CHECKBOX_KEY,
  P1,
  P2,
  PAY_BUTTON_KEY,
  T_NEW,
  assertGa4HeadAlive,
  byKey,
  createEventLog,
  createLockedMatch,
  customParams,
  epicKey,
  eventCalls,
  installClipboardStub,
  installGa4,
  installIntersectionObserverStub,
  press,
  resetFixtureWorld,
  resetIntersectionObserverStub,
  resetShareStubs,
  type Ga4Probe,
} from "../epic-20261104/support/shared";
import { SVG_EXT } from "./support/screen-reading";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  vi.restoreAllMocks();
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetShareStubs();
  resetEpicContext();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 이벤트 매개변수에 실리면 안 되는 글이다. 그림 주소 조각이고 입력·아이디는 각 시험이 더한다. */
const FORBIDDEN_ART = ["/types/", ".webp", ".jpg", SVG_EXT, "data:image"];
/** 결과 화면 쪽 시험이 쓰는 P1 입력 글이다. */
const FORBIDDEN_P1 = [P1.birthDate, "19900517", P1.birthTime ?? "", P1.nickname ?? ""];

function sorted(values: readonly string[]): string[] {
  return [...values].sort();
}

function namedCalls(probe: Ga4Probe, name: string) {
  return eventCalls(probe).filter((call) => call.name === name);
}

/** 이벤트가 보이도록 효과가 돌 시간을 준다. 이벤트가 없는 것을 단언하기 전에도 쓴다. */
async function flush(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
}

/** 이벤트 매개변수 값을 글 하나로 잇고 금지 글이 든 것을 낸다. */
function forbiddenHits(paramsList: readonly Record<string, unknown>[], forbidden: readonly string[]): string[] {
  const text = paramsList.flatMap((params) => Object.values(params).map(String)).join(" ");
  return forbidden.filter((piece) => piece !== "" && text.includes(piece));
}

describe("궁합 보내기 상자 이벤트", () => {
  it("TC-epic-20261122-011 동의한 문맥에서 궁합 보내기 상자가 보이고 주소 복사를 누르면 match_share_box_view 와 match_share_click 이 앞 에픽 매개변수로만 한 번씩 나가고 그림 주소가 실리지 않는다", async () => {
    assertGa4HeadAlive();
    const EXPECT_PARAMS = { match_share_box_view: ["state"], match_share_click: ["state", "method"] };
    expect(sorted(ANALYTICS_EVENT_PARAMS.match_share_box_view), "match_share_box_view 정의").toEqual(sorted(EXPECT_PARAMS.match_share_box_view));
    expect(sorted(ANALYTICS_EVENT_PARAMS.match_share_click), "match_share_click 정의").toEqual(sorted(EXPECT_PARAMS.match_share_click));

    const { resultId, matchId } = await createLockedMatch();
    const { fixtureDb, lockedMatchPageElement } = await import("@/test-support/epic-20261104");
    const readings = await fixtureDb().prepare("select reading_a, reading_b from matches where id = ?").bind(matchId).first<{ reading_a: string; reading_b: string }>();
    expect(readings ?? null, "만든 궁합 행").not.toBeNull();

    useSalesOpenKo();
    useOtherBrowser(resultId, "none");
    const probe = installGa4();
    probes.push(probe);
    const observer = installIntersectionObserverStub();
    const clipboard = installClipboardStub();
    const mounted = await settle(async () => render(await lockedMatchPageElement("ko", matchId)).container);
    expect(mounted.ok, `잠긴 궁합 화면을 그리다 던지지 않아야 한다 ${mounted.ok ? "" : describeError(mounted.error)}`).toBe(true);
    if (!mounted.ok) throw mounted.error;
    await flush();

    const box = byKey(mounted.value, epicKey("07.share_box"));
    expect(box, "07.share_box").not.toBeNull();
    if (box !== null) act(() => observer.fire(box, { isIntersecting: true, intersectionRatio: 0.6 }));
    const copy = byKey(mounted.value, epicKey("07.share_copy"));
    expect(copy, "07.share_copy").not.toBeNull();
    if (copy !== null) press(copy);
    await flush();

    const views = namedCalls(probe, "match_share_box_view");
    const clicks = namedCalls(probe, "match_share_click");
    expect(views, "match_share_box_view 이벤트 수").toHaveLength(1);
    expect(customParams(views[0] as NonNullable<(typeof views)[number]>), "match_share_box_view 사용자 정의 매개변수").toEqual({ state: "locked" });
    expect(clicks, "match_share_click 이벤트 수").toHaveLength(1);
    expect(customParams(clicks[0] as NonNullable<(typeof clicks)[number]>), "match_share_click 사용자 정의 매개변수").toEqual({ state: "locked", method: "copy" });
    expect(clipboard.writes, "클립보드가 받은 글 수").toHaveLength(1);

    const forbidden = [...FORBIDDEN_ART, ...FORBIDDEN_P1, P2.birthDate, "19851103", resultId, matchId, readings?.reading_a ?? "", readings?.reading_b ?? ""];
    const params = [...views, ...clicks].map((call) => customParams(call));
    expect(forbiddenHits(params, forbidden), "이벤트 매개변수 값에 실린 금지 글").toEqual([]);
  });
});

/** 결제 화면 주소(`/result/<id>/checkout`)에서 결과 아이디를 읽는다. 못 읽으면 null 이다. */
function resultIdOfCheckoutHref(href: string): string | null {
  return /\/result\/([^/?#]+)\/checkout(?:[?#]|$)/.exec(href)?.[1] ?? null;
}

/**
 * 결제 대행 대역이다. 결제창 여는 쪽(`getPaymentWindowOpener`)을 대역으로 둔다.
 * 서버 준비 요청은 결제창 값을 돌려주는 성공으로 답해 결제창 열기까지 가게 하고 손님이 닫은 것으로 답해 실제 결제창을 부르지 않는다.
 */
async function installGatewayDouble(log: ReturnType<typeof createEventLog>): Promise<{ prepared: () => number; opened: () => number }> {
  const purchase = await import("@/lib/purchase");
  const paymentWindow = await import("@/components/global-launch/payment-window");
  let prepared = 0;
  let opened = 0;
  vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ orderName, amount }) => {
          prepared += 1;
          log.add("gateway.prepare");
          return {
            ok: true,
            mode: "window",
            checkout: { storeId: "store-test", channelKey: "channel-test", paymentId: "payment-test", orderName, totalAmount: amount, customData: "" },
          };
        },
        confirm: async () => ({ ok: false, retryable: false }),
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );
  vi.spyOn(paymentWindow, "getPaymentWindowOpener").mockImplementation(() => ({
    open: async () => {
      opened += 1;
      log.add("gateway.open");
      return { kind: "cancelled" };
    },
  }));
  return { prepared: () => prepared, opened: () => opened };
}

describe("결제 화면 이벤트", () => {
  it("TC-epic-20261122-012 동의한 문맥에서 luck-deep 결제 화면을 열고 결제 버튼을 누르면 checkout_view 와 purchase_button_click 이 앞 에픽 정의 그대로 한 번씩 나간다", async () => {
    assertGa4HeadAlive();
    expect(ANALYTICS_EVENT_PARAMS.checkout_view, "checkout_view 정의").toEqual(["product"]);
    expect(ANALYTICS_EVENT_PARAMS.purchase_button_click, "purchase_button_click 정의").toEqual(["product"]);

    const { resultId } = await createLockedMatch();
    useSalesOpenKo();
    useOtherBrowser(resultId, "none");
    const resultProbe = installGa4();
    probes.push(resultProbe);
    installIntersectionObserverStub();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    const resultMounted = await settle(async () => render(await resultPageElement("ko", resultId)).container);
    expect(resultMounted.ok, `결과 화면을 그리다 던지지 않아야 한다 ${resultMounted.ok ? "" : describeError(resultMounted.error)}`).toBe(true);
    if (!resultMounted.ok) throw resultMounted.error;
    await flush();

    const guideHref = byKey(document, epicKey("03.guide_button"))?.getAttribute("href") ?? "";
    expect(guideHref, "결과 화면 03.guide_button 의 href").not.toBe("");
    const subjectId = resultIdOfCheckoutHref(guideHref);
    expect(subjectId, `안내 카드 href ${guideHref} 가 결제 화면 주소 꼴이다`).not.toBeNull();
    expect(namedCalls(resultProbe, "checkout_view"), "결과 화면 렌더의 checkout_view").toHaveLength(0);

    // 결제 화면 쪽 이벤트만 따로 모으려고 GA4 대역을 다시 놓는다.
    cleanup();
    for (const earlier of probes.splice(0).reverse()) earlier.restore();
    const log = createEventLog();
    const probe = installGa4();
    probes.push(probe);
    const gateway = await installGatewayDouble(log);
    const host = window as unknown as { gtag: (...args: unknown[]) => void };
    const inner = host.gtag;
    host.gtag = (...args) => {
      if (args[0] === "event") log.add(`gtag.event:${String(args[1])}`);
      inner(...args);
    };

    const checkoutMounted = await settle(async () => render(await checkoutPageElement({ product: "luck-deep", subjectId: subjectId ?? "", locale: "ko", now: T_NEW() })).container);
    expect(checkoutMounted.ok, `결제 화면을 그리다 던지지 않아야 한다 ${checkoutMounted.ok ? "" : describeError(checkoutMounted.error)}`).toBe(true);
    if (!checkoutMounted.ok) throw checkoutMounted.error;
    await flush();
    const consent = byKey(checkoutMounted.value, CONSENT_CHECKBOX_KEY);
    const pay = byKey(checkoutMounted.value, PAY_BUTTON_KEY);
    expect(consent, "동의 칸").not.toBeNull();
    expect(pay, "결제 버튼").not.toBeNull();
    if (consent !== null) press(consent);
    if (pay !== null) press(pay);
    await waitFor(() => expect(gateway.opened(), "결제 대행 결제창 열기 수").toBe(1), { timeout: 5000 });

    const views = namedCalls(probe, "checkout_view");
    const clicks = namedCalls(probe, "purchase_button_click");
    expect(views, "checkout_view 이벤트 수").toHaveLength(1);
    expect(customParams(views[0] as NonNullable<(typeof views)[number]>), "checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(clicks, "purchase_button_click 이벤트 수").toHaveLength(1);
    expect(customParams(clicks[0] as NonNullable<(typeof clicks)[number]>), "purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
    expect(gateway.prepared(), "결제 대행 대역이 받은 준비 요청 수").toBe(1);

    const params = [...views, ...clicks].map((call) => customParams(call));
    expect(forbiddenHits(params, [...FORBIDDEN_ART, ...FORBIDDEN_P1, resultId]), "이벤트 매개변수 값에 실린 금지 글").toEqual([]);
  });
});
