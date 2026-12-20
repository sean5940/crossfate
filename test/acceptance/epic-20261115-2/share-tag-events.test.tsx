// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 표지 단 결과 주소로 연 결과 화면에서도 결제 화면 조회와 구매 버튼 이벤트가 표지 없는 주소와 같게 나가는지 jsdom 에서 본다. TC-007 이다.
 * 이 에픽은 GA4 이벤트를 바꾸지 않으므로 쓰자마자 통과해야 한다(`baseline: green`).
 *
 * 흐름은 TC-epic-20261104-043 과 같다. 결과 화면의 결제 안내 카드 주소로 luck-deep 결제 화면을 그리고 동의 칸을 채워 결제 버튼을 누른다.
 * 결제 대행은 결제창 여는 쪽만 대역으로 둔다. 두 문맥은 jsdom 주소를 `history.replaceState` 로 표지 단 결과 주소와 표지 없는 결과 주소로 둔 것이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import {
  CONSENT_CHECKBOX_KEY,
  PAY_BUTTON_KEY,
  T_NEW,
  assertGa4HeadAlive,
  byKey,
  customParams,
  epicKey,
  eventCalls,
  installGa4,
  press,
  resetFixtureWorld,
  type Ga4Probe,
} from "../epic-20261104/support/shared";
import { createShareWorld, renderSpot, resetShareWorld, settleEffects, type ShareWorld } from "./support/share-world";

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
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  vi.restoreAllMocks();
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetShareWorld();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 결제 화면 주소(`/result/<id>/checkout`)에서 결과 아이디를 읽는다. 못 읽으면 null 이다. */
function resultIdOfCheckoutHref(href: string): string | null {
  return /\/result\/([^/?#]+)\/checkout(?:[?#]|$)/.exec(href)?.[1] ?? null;
}

/** 결제 대행 대역이다. 결제창 여는 쪽을 대역으로 두고 서버 준비 요청은 결제창 값을 돌려주는 성공으로 답한다. 결제창 열기 수를 센다. */
async function installGatewayDouble(): Promise<{ opened: () => number }> {
  const purchase = await import("@/lib/purchase");
  const paymentWindow = await import("@/components/global-launch/payment-window");
  let opened = 0;
  vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ orderName, amount }) => ({
          ok: true,
          mode: "window",
          checkout: { storeId: "store-test", channelKey: "channel-test", paymentId: "payment-test", orderName, totalAmount: amount, customData: "" },
        }),
        confirm: async () => ({ ok: false, retryable: false }),
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );
  vi.spyOn(paymentWindow, "getPaymentWindowOpener").mockImplementation(() => ({
    open: async () => {
      opened += 1;
      return { kind: "cancelled" };
    },
  }));
  return { opened: () => opened };
}

interface Observed {
  names: string[];
  params: Record<string, unknown>[];
}

/** 한 문맥의 흐름이다. 주소를 정하고 GA4 대역을 다시 놓은 뒤 결과 화면 안내 카드로 결제 화면에 들어가 동의하고 결제 버튼을 누른다. */
async function runContext(world: ShareWorld, address: string, what: string): Promise<Observed> {
  cleanup();
  for (const earlier of probes.splice(0).reverse()) earlier.restore();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", address);
  useSalesOpenKo();
  useOtherBrowser(world.resultId, "none");
  const probe = installGa4();
  probes.push(probe);
  const gateway = await installGatewayDouble();

  await renderSpot("result", world);
  const guideHref = byKey(document, epicKey("03.guide_button"))?.getAttribute("href") ?? "";
  expect(guideHref, `${what} 결과 화면 03.guide_button 의 href`).not.toBe("");
  const subjectId = resultIdOfCheckoutHref(guideHref);
  expect(subjectId, `${what} 안내 카드 href ${guideHref} 가 결제 화면 주소 꼴이다`).not.toBeNull();
  cleanup();

  const { checkoutPageElement } = await import("@/test-support/epic-20261104");
  const { container } = render(await checkoutPageElement({ product: "luck-deep", subjectId: subjectId ?? "", locale: "ko", now: T_NEW() }));
  await settleEffects();
  const consent = byKey(container, CONSENT_CHECKBOX_KEY);
  const pay = byKey(container, PAY_BUTTON_KEY);
  expect(consent, `${what} 동의 칸`).not.toBeNull();
  expect(pay, `${what} 결제 버튼`).not.toBeNull();
  if (consent !== null) press(consent);
  if (pay !== null) press(pay);
  await waitFor(() => expect(gateway.opened(), `${what} 결제창 열기 수`).toBe(1), { timeout: 5000 });

  const events = eventCalls(probe);
  return { names: events.map((call) => call.name), params: events.map((call) => customParams(call)) };
}

describe("표지 단 결과 주소로 연 결과 화면의 GA4 이벤트", () => {
  it("TC-epic-20261115-2-007 표지 단 결과 주소로 연 결과 화면에서도 결제 화면 조회와 구매 버튼 이벤트가 표지 없는 주소와 같게 나간다", async () => {
    assertGa4HeadAlive();
    const world = await createShareWorld();
    const tagged = await runContext(world, `/result/${world.resultId}?utm_source=copy&utm_medium=share&utm_campaign=result`, "표지 단 주소");
    const plain = await runContext(world, `/result/${world.resultId}`, "표지 없는 주소");

    for (const [what, observed] of [
      ["표지 단 주소", tagged],
      ["표지 없는 주소", plain],
    ] as const) {
      const views = observed.names.flatMap((name, index) => (name === "checkout_view" ? [observed.params[index]] : []));
      expect(views, `${what} checkout_view 의 사용자 정의 매개변수`).toEqual([{ product: "luck-deep" }]);
      const clicks = observed.names.flatMap((name, index) => (name === "purchase_button_click" ? [observed.params[index]] : []));
      expect(clicks, `${what} purchase_button_click 의 사용자 정의 매개변수`).toEqual([{ product: "luck-deep" }]);
      expect(JSON.stringify(observed.params), `${what} 이벤트 매개변수 어디에도 utm_ 이 없다`).not.toContain("utm_");
    }
    expect(tagged.names, "두 문맥의 이벤트 이름 순서").toEqual(plain.names);
    expect(tagged.params, "두 문맥의 사용자 정의 매개변수").toEqual(plain.params);
  });
});
