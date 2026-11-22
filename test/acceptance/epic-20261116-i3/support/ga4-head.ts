/**
 * GA4 대역(`installGtagProbe`) 도움이다(테스트 계획 1절 「GA4 대역」). jsdom 시험 파일(TC-008·009·010 과 env)이 쓴다.
 *
 * - `installProbe(consent)`: 분석 상태를 처음으로 돌리고 대역을 놓는다. `consent` 를 생략하면 동의 허용이고 `null` 은 아직 고르지 않은 상태다.
 * - `resetProbe(probe)`: 대역을 걷고 분석 상태를 처음으로 돌린다. 시험이 끝나는 곳과 대역을 다시 놓기 전에 부른다.
 * - `expectProbeCatchesEvent()`: 대역이 늘 0건을 내 거짓 통과하지 않게 `result_section_view` 를 한 번 불러 1건인지 보고 대역을 다시 놓는다.
 * - 이 모듈 안에서는 `expectProbeCatchesEvent` 만 단언한다.
 */

import { expect } from "vitest";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

export const GA4_TEST_MEASUREMENT_ID = "G-TEST1234";

export type Probe = ReturnType<typeof installGtagProbe>;
export type ProbeConsent = NonNullable<Parameters<typeof installGtagProbe>[0]>["consent"];

/** GA4 가 모든 이벤트에 붙이는 기본 칸이다. 이 칸을 뺀 키가 사용자 정의 매개변수다. */
export const GA4_DEFAULT_PARAM_KEYS: readonly string[] = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

export function installProbe(consent: ProbeConsent = "granted"): Probe {
  resetAnalyticsForTest();
  return installGtagProbe({ consent, measurementId: GA4_TEST_MEASUREMENT_ID, callbackDelayMs: 0 });
}

export function resetProbe(probe: Probe): void {
  probe.restore();
  resetAnalyticsForTest();
}

/** `command === 'event'` 인 호출만 이벤트로 센다. */
export const eventsOf = (probe: Probe): GtagCall[] => probe.calls.filter((call) => call.command === "event");

/** 이벤트 이름 목록이다(호출 순서 그대로). */
export const eventNamesOf = (probe: Probe): string[] => eventsOf(probe).map((call) => call.name ?? "");

/** 이벤트 하나의 사용자 정의 매개변수(GA4 기본 칸을 뺀 것)다. */
export function customParamsOf(call: GtagCall): Record<string, unknown> {
  return Object.fromEntries(Object.entries(call.params ?? {}).filter(([key]) => !GA4_DEFAULT_PARAM_KEYS.includes(key)));
}

/** 머리 단언: 동의 허용 대역이 `trackEvent('result_section_view', { section: 'timing' })` 한 건을 잡는다. 끝나면 대역을 걷는다. */
export function expectProbeCatchesEvent(): void {
  const probe = installProbe("granted");
  try {
    trackEvent("result_section_view", { section: "timing" });
    expect(eventsOf(probe), "머리: result_section_view 한 건을 잡은 이벤트").toHaveLength(1);
    expect(eventsOf(probe)[0]?.name, "머리: 잡은 이벤트 이름").toBe("result_section_view");
  } finally {
    resetProbe(probe);
  }
}
