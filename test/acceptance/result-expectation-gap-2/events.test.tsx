// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-result-expectation-gap-2-007: 동의한 브라우저에서 결과 조회·처음 접힌 구획 펼침·안내 카드로 결제 화면 진입·구매 버튼 누름이
 * 각각 정한 매개변수로 1번 나가고 동의하지 않은 브라우저에서는 넷 모두 0번이며 펼침과 이동은 같다.
 * 이벤트 코드를 바꾸지 않는 증분이라 쓰자마자 green 이다(테스트 계획 `baseline: green`).
 * 화면과 픽스처는 epic-20261104 인수 시험 도움(P1 결과를 운영 제출 길로 만든 시험 DB)을 그대로 쓴다.
 */
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { initiallyOpenSectionKeys } from "@/server/result-view/section-groups";

import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import {
  createEventLog,
  createResult,
  customParams,
  eventCalls,
  installIntersectionObserverStub,
  MEASUREMENT_ID,
  P1,
  press,
  resetFixtureWorld,
  resetIntersectionObserverStub,
  type Ga4Probe,
} from "../epic-20261104/support/shared";
import { CONSENT_CHECKBOX, expectEpicKeysMatch, GUIDE_BUTTON, PAY_BUTTON, SECTION_TOGGLE } from "./support/keys";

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
vi.setConfig({ testTimeout: 120_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  vi.restoreAllMocks();
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetEpicContext();
  document.body.innerHTML = "";
});

type Consent = "granted" | "denied";
type Log = ReturnType<typeof createEventLog>;

/** 사용자 정의 매개변수를 뺀 GA4 기본 칸이다(테스트 계획 1절 「GA4 대역」). */
const GA4_DEFAULT_FIELDS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];
const EVENTS = ["result_view", "result_section_open", "checkout_view", "purchase_button_click"] as const;

function installProbe(consent: Consent, log: Log): Ga4Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent, measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  const host = window as unknown as { gtag: (...args: unknown[]) => void };
  const inner = host.gtag;
  host.gtag = (...args) => {
    if (args[0] === "event") log.add(`gtag.event:${String(args[1])}`);
    inner(...args);
  };
  return probe;
}

function userParams(call: ReturnType<typeof eventCalls>[number]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(customParams(call)).filter(([key]) => !GA4_DEFAULT_FIELDS.includes(key)));
}

async function settleEffects(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
}

/** 결제 창 여는 쪽 대역이다. 서버 준비는 결제창 값으로 답하고 창 열기는 순서 기록에 `opener` 로 남긴 뒤 닫힘으로 답한다. */
async function installOpenerDouble(log: Log): Promise<{ opened: () => number }> {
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
      log.add("opener");
      return { kind: "cancelled" };
    },
  }));
  return { opened: () => opened };
}

interface FlowRun {
  probe: Ga4Probe;
  log: Log;
  toggleStates: (string | null)[];
  checkoutHref: string;
  payButtons: number;
  opened: number;
}

/** (가)~(다)를 한 대역으로 돈다. */
async function runFlow(resultId: string, consent: Consent): Promise<FlowRun> {
  const log = createEventLog();
  const probe = installProbe(consent, log);
  const opener = await installOpenerDouble(log);
  installIntersectionObserverStub();
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");

  // (가) 결과 페이지
  render(await resultPageElement("ko", resultId));
  await settleEffects();

  // (나) T 펼침·접힘·펼침, P 접힘·펼침
  const toggles = Array.from(document.querySelectorAll(`[data-ux-key="${SECTION_TOGGLE}"]`));
  const T = toggles.find((toggle) => toggle.getAttribute("aria-expanded") === "false");
  const P = toggles.find((toggle) => toggle.getAttribute("aria-expanded") === "true");
  expect(T, `${consent} 처음 접힌 구획 토글 T`).toBeDefined();
  expect(P, `${consent} 처음 펼친 구획 토글 P`).toBeDefined();
  const toggleStates: (string | null)[] = [];
  for (let i = 0; i < 3; i += 1) {
    press(T as Element);
    toggleStates.push((T as Element).getAttribute("aria-expanded"));
  }
  press(P as Element);
  press(P as Element);
  await settleEffects();

  // (다) 안내 카드 주소로 결제 화면, 동의 칸, 구매 버튼
  const checkoutHref = document.querySelector(`[data-ux-key="${GUIDE_BUTTON}"]`)?.getAttribute("href") ?? "";
  cleanup();
  const subjectId = /\/result\/([^/?#]+)\/checkout$/.exec(checkoutHref)?.[1] ?? "";
  const { checkoutPageElement } = await import("@/test-support/epic-20261104");
  const { container } = render(await checkoutPageElement({ product: "luck-deep", subjectId, locale: "ko" }));
  await settleEffects();
  const consentBox = container.querySelector(`[data-ux-key="${CONSENT_CHECKBOX}"]`);
  const pays = container.querySelectorAll(`[data-ux-key="${PAY_BUTTON}"]`);
  if (consentBox !== null) press(consentBox);
  if (pays[0] !== undefined) press(pays[0]);
  await waitFor(() => expect(opener.opened(), `${consent} opener 호출 수`).toBe(1), { timeout: 5000 });
  await settleEffects();
  cleanup();
  return { probe, log, toggleStates, checkoutHref, payButtons: pays.length, opened: opener.opened() };
}

describe("이벤트 넷과 동의 두 문맥", () => {
  it("TC-result-expectation-gap-2-007 동의한 브라우저에서 결과 조회·처음 접힌 구획 펼침·안내 카드로 결제 화면 진입·구매 버튼 누름이 각각 정한 매개변수로 1번 나가고 동의하지 않은 브라우저에서는 넷 모두 0번이며 펼침과 이동은 같다", async () => {
    await expectEpicKeysMatch();
    // 머리 단언: 대역이 이벤트 1건을 잡는다(늘 0건을 내 거짓 통과하지 않게)
    const headLog = createEventLog();
    const head = installProbe("granted", headLog);
    trackEvent("result_section_open", { section: "love" });
    await settleEffects();
    expect(eventCalls(head).filter((call) => call.name === "result_section_open"), "머리 단언 result_section_open 수").toHaveLength(1);
    for (const probe of probes.splice(0)) probe.restore();

    const { resultId } = await createResult(P1, "ko");
    useSalesOpenKo();
    useCreatorBrowser(resultId);

    const granted = await runFlow(resultId, "granted");
    const named = (name: string) => eventCalls(granted.probe).filter((call) => call.name === name);
    const counts = Object.fromEntries(EVENTS.map((name) => [name, named(name).length]));
    expect(counts, `동의 문맥 이벤트별 호출 수(매개변수 ${JSON.stringify(eventCalls(granted.probe).map((call) => [call.name, userParams(call)]))})`).toEqual({
      result_view: 1,
      result_section_open: 1,
      checkout_view: 1,
      purchase_button_click: 1,
    });

    const opened = named("result_section_open")[0];
    const section = opened === undefined ? undefined : userParams(opened).section;
    expect(typeof section, "result_section_open.section 꼴").toBe("string");
    expect(initiallyOpenSectionKeys(3), "처음 펼친 구획 키(3개 이상일 때)").toContain("personality");
    expect(section, "result_section_open.section 이 처음 펼친 구획이 아니다").not.toBe("personality");
    expect(userParams(named("checkout_view")[0] as never).product, "checkout_view.product").toBe("luck-deep");
    expect(userParams(named("purchase_button_click")[0] as never).product, "purchase_button_click.product").toBe("luck-deep");
    expect(granted.log.isBefore("gtag.event:purchase_button_click", "opener"), "purchase_button_click 이 opener 호출보다 앞").toBe(true);

    // 매개변수 키 집합이 앞 에픽 정의와 같다
    const keysOf = (name: string) => Object.keys(userParams(named(name)[0] as never)).sort();
    expect(keysOf("result_view"), "result_view 키").toEqual(["type_changed", "type_key"]);
    expect(keysOf("result_section_open"), "result_section_open 키").toEqual(["section"]);
    expect(keysOf("checkout_view"), "checkout_view 키").toEqual(["product"]);
    expect(keysOf("purchase_button_click"), "purchase_button_click 키").toEqual(["product"]);
    for (const name of EVENTS) {
      expect([...ANALYTICS_EVENT_PARAMS[name]].sort(), `ANALYTICS_EVENT_PARAMS.${name}`).toEqual(keysOf(name));
    }

    // 매개변수 값에 결과 아이디·생년월일·출생 시각·닉네임이 없다
    const values = JSON.stringify(EVENTS.flatMap((name) => named(name).map(userParams)));
    const forbidden = [resultId, "1990-05-17", "19900517", "08:30", "별빛테스트"];
    expect(forbidden.filter((token) => values.includes(token)), "매개변수 값에 든 아이디·출생 입력·닉네임").toEqual([]);

    // (라) 거부 문맥
    for (const probe of probes.splice(0)) probe.restore();
    vi.restoreAllMocks();
    const denied = await runFlow(resultId, "denied");
    const deniedCounts = Object.fromEntries(EVENTS.map((name) => [name, eventCalls(denied.probe).filter((call) => call.name === name).length]));
    expect(deniedCounts, "거부 문맥 이벤트별 호출 수").toEqual({ result_view: 0, result_section_open: 0, checkout_view: 0, purchase_button_click: 0 });
    expect(denied.toggleStates, "거부 문맥 T 의 aria-expanded 차례").toEqual(["true", "false", "true"]);
    expect(granted.toggleStates, "동의 문맥 T 의 aria-expanded 차례").toEqual(["true", "false", "true"]);
    expect(denied.checkoutHref, "거부 문맥 결제 화면 경로").toBe(granted.checkoutHref);
    expect([denied.payButtons, granted.payButtons], "두 문맥 결제 화면 pay_button 수").toEqual([1, 1]);
    expect(denied.opened, "거부 문맥 opener 호출 수").toBe(1);
  });
});
