/**
 * GA4 이벤트를 보는 widget TC 가 함께 쓰는 gtag 대역 도우미다 (테스트 계획 1절 「GA4 대역」).
 *
 * - `installGa4Probe` 는 분석 상태를 새로 돌린 뒤 동의한 상태의 gtag 대역을 놓는다. 끝에서 반환값의 `restore()` 를 부른다.
 * - `eventCalls` 는 대역에 쌓인 호출 가운데 `event` 명령만 낸다. `config` 같은 명령은 이벤트로 세지 않는다.
 * - `customParams` 는 GA4 기본 칸 여섯을 뺀 매개변수만 낸다. ADR-0024 의 「사용자 정의 매개변수」 다.
 * - `assertProbeAlive` 는 파일 머리용 단언이다. 이벤트 하나가 실제로 1건 잡히는지 보고 대역을 거둔다.
 *   TASK-0a 스텁에서는 허용 값이 비어 실패하는 것이 정상이라 `env:` 테스트는 이 함수를 부르지 않는다.
 */

import { expect } from "vitest";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import type { AnalyticsEventName, AnalyticsEventParamMap } from "@/lib/analytics/events";

import { MEASUREMENT_ID } from "../../../../integration_test/acceptance/e2-e3-54-23/support/fixtures";

export type Ga4Probe = ReturnType<typeof installGtagProbe>;

/** GA4 가 스스로 붙이는 기본 칸이다. 사용자 정의 매개변수가 아니다. */
const GA4_DEFAULT_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

/** 분석 상태를 새로 돌리고 동의한 상태의 gtag 대역을 놓는다. */
export function installGa4Probe(): Ga4Probe {
  resetAnalyticsForTest();
  return installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
}

/** 이벤트 호출만 낸다. */
export function eventCalls(probe: Ga4Probe): GtagCall[] {
  return probe.calls.filter((call) => call.command === "event");
}

/** 호출의 매개변수에서 GA4 기본 칸을 뺀 객체다. 매개변수가 없으면 빈 객체다. */
export function customParams(call: GtagCall): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call.params ?? {}).filter(([key]) => !GA4_DEFAULT_PARAMS.includes(key)));
}

/**
 * 대역이 늘 0건을 내 거짓 통과하는 일을 막는 머리 단언이다.
 * 기본은 테스트 계획 1절의 `result_section_view` 다. `baseline: green` 인 TC-027·031·032 파일은
 * 테스트 계획 N절대로 `assertProbeAlive("checkout_view", { product: "luck-deep" })` 로 부른다.
 */
export function assertProbeAlive<E extends AnalyticsEventName = "result_section_view">(
  name: E = "result_section_view" as E,
  params: AnalyticsEventParamMap[E] = { section: "timing" } as AnalyticsEventParamMap[E],
): void {
  const probe = installGa4Probe();
  try {
    trackEvent(name, params);
    expect(eventCalls(probe), `${name} 이벤트 1건이 대역에 잡혀야 한다`).toHaveLength(1);
  } finally {
    probe.restore();
    resetAnalyticsForTest();
  }
}
