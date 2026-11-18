/**
 * TC-epic-20261115-i2-007·008·009(jsdom) 가 함께 쓰는 GA4 대역·결제창 대역·화면 도움이다(테스트 계획 1절 「GA4 대역」).
 * 이 모듈 안에서는 단언하지 않는다. GA4 대역 1건 머리 단언은 각 시험 파일이 `probeCountOfOneEvent()` 값으로 한다.
 * 모듈 대체(`vi.mock`) 줄은 끌어올려져야 해서 각 시험 파일 머리에 둔다.
 */

import { vi } from "vitest";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

export const MEASUREMENT_ID = "G-TEST1234";
const GA4_DEFAULT_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

/** 기존 요소의 원래 Key(테스트 계획 1절 「Key」). */
export const KEY = {
  reactionText: "ux.result_expectation_gap.03.reaction_text",
  reactionYes: "ux.result_expectation_gap.03.reaction_yes",
  reactionSaved: "ux.result_expectation_gap.03.reaction_saved",
  guideButton: "ux.epic_20261104.03.guide_button",
  productName: "ux.epic_20261104.04.product_name",
} as const;

export type Probe = ReturnType<typeof installGtagProbe>;

const probes: Probe[] = [];

export function installProbe(): Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  return probe;
}

export function restoreProbes(): void {
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
}

export function eventCalls(probe: Probe): GtagCall[] {
  return probe.calls.filter((call) => call.command === "event");
}

/** GA4 기본 칸을 뺀 사용자 정의 매개변수(ADR-0024). */
export function customParams(call: GtagCall): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call.params ?? {}).filter(([key]) => !GA4_DEFAULT_PARAMS.includes(key)));
}

/**
 * 대역을 놓고 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 부른 뒤 잡힌 이벤트 수를 돌려주고 대역을 거둔다.
 * 대역이 늘 0건을 내 거짓 통과하지 않는지 파일 머리에서 이 값이 1인지 단언한다.
 */
export function probeCountOfOneEvent(): number {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  try {
    trackEvent("result_section_view", { section: "timing" });
    return eventCalls(probe).length;
  } finally {
    probe.restore();
    resetAnalyticsForTest();
  }
}

export const byKey = (root: ParentNode, key: string): Element | null => root.querySelector(`[data-ux-key="${key}"]`);
export const allByKey = (root: ParentNode, key: string): Element[] => Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));

/** 효과가 돌 시간을 준다. 이벤트가 없는 것을 단언하기 전에도 쓴다. */
export async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
}

export function visit(path: string): void {
  window.history.replaceState(null, "", path);
}

/** 시험 D1 을 비우고 쿠키 대역을 지운다. */
export async function freshDb() {
  const fixtures = await import("@/test-support/epic-20261104/fixtures");
  fixtures.setFixtureCookieHeader("");
  return fixtures.resetFixtureDb();
}

export async function fixtureDbHandle() {
  const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
  return fixtureDb();
}

/**
 * 결제창 여는 쪽 대역이다(epic-20261104 TC-043 과 같은 방식). 서버 준비 요청은 결제창 값을 돌려주는 성공으로 답하고
 * 결제창 열기는 호출 수만 세고 손님이 닫은 것으로 답해 실제 결제창(포트원 SDK)을 부르지 않는다. 되돌리기는 afterEach 의 restoreAllMocks 가 한다.
 */
export async function installOpenerDouble(): Promise<{ calls: () => number }> {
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
  return { calls: () => opened };
}
