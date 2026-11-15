/**
 * GA4 이벤트를 보는 widget TC 가 함께 쓰는 gtag 대역 도우미다(테스트 계획 1절 「GA4 대역」).
 *
 * - `installGa4`: 분석 상태를 새로 돌린 뒤 동의한 상태의 gtag 대역을 놓는다. 끝에서 반환값의 `restore()` 를 부른다.
 * - `eventCalls`: 대역에 쌓인 호출 가운데 `event` 명령만 낸다. `config` 같은 명령은 이벤트로 세지 않는다.
 * - `customParams`: GA4 기본 칸 여섯을 뺀 매개변수만 낸다. ADR-0024 의 「사용자 정의 매개변수」 다.
 * - `assertGa4HeadAlive`: 파일 머리용 단언이다. 대역이 늘 0건을 내 거짓 통과하는 일을 막으려고
 *   `trackEvent('result_section_open', { section: 'love' })` 한 건이 실제로 잡히는지 보고 대역을 거둔다.
 * - `installGa4Blocked`: GA4 가 막힌 세 꼴이다. `epic-20261102` 의 `ga4-failure` 시험이 쓴 것을 옮겼고 `installGtagProbe` 는 고치지 않는다.
 *
 * `trackEvent` 는 정적 import 한다. 앞 에픽 jsdom 시험이 같은 방식으로 불러 왔다.
 */

import { expect } from "vitest";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";

export type { GtagCall };

/** 시험 안에서 넘기는 측정 ID 다. 환경 값을 job 에 넣지 않는다. */
export const MEASUREMENT_ID = "G-TEST1234";

export type Ga4Probe = ReturnType<typeof installGtagProbe>;

/** GA4 가 스스로 붙이는 기본 칸이다. 사용자 정의 매개변수가 아니다. */
const GA4_DEFAULT_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

/** 분석 상태를 새로 돌리고 동의한 상태의 gtag 대역을 놓는다. */
export function installGa4(): Ga4Probe {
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

/** 대역이 `result_section_open` 한 건을 실제로 잡는지 보고 대역을 거둔다. */
export function assertGa4HeadAlive(): void {
  const probe = installGa4();
  try {
    trackEvent("result_section_open", { section: "love" });
    expect(eventCalls(probe), "result_section_open 이벤트 1건이 대역에 잡혀야 한다").toHaveLength(1);
  } finally {
    probe.restore();
    resetAnalyticsForTest();
  }
}

/** GA4 가 막힌 세 꼴이다. `gtag` 가 없음, 콜백을 안 부름, 부를 때마다 던짐. */
export type Ga4BlockKind = "no-gtag" | "no-callback" | "throws";

/** 막힌 꼴에 맞는 대역을 놓는다. 끝에서 반환값의 `restore()` 를 부른다. */
export function installGa4Blocked(kind: Ga4BlockKind): Ga4Probe {
  resetAnalyticsForTest();
  if (kind === "no-gtag") {
    const probe = installGtagProbe({ consent: "granted", measurementId: null });
    delete (window as unknown as { gtag?: unknown }).gtag;
    return probe;
  }
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: kind === "no-callback" ? null : 0 });
  if (kind === "throws") {
    (window as unknown as { gtag: () => void }).gtag = () => {
      throw new Error("gtag blocked");
    };
  }
  return probe;
}
