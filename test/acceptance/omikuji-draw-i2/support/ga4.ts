/**
 * GA4 대역과 동의 문맥 렌더다 (테스트 계획 1절 「GA4 대역」). jsdom 시험에서만 부른다.
 *
 * - `installGa4(log?)`: 동의 granted 문맥의 GA4 대역이다. `resetAnalyticsForTest()` 뒤
 *   `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓는다.
 *   `log` 를 주면 `event` 호출마다 `gtag.<이벤트 이름>` 항목이 거기에도 쌓여 이동·드라이버 호출과 앞뒤를 묻을 수 있다.
 * - `renderWithConsent(element, { locale: 'ko', initialConsent: 'denied' })`: 동의 거부 문맥은 대역 대신 실제 동의 제공자로 그린다.
 *   GA4 요청은 epic-20261102 테스트 계획 1절 「동의 문맥」 (ㄱ)·(ㄴ)·(ㄷ) 합으로 센다.
 * - `userParams(call)`: 사용자 정의 매개변수다. 이벤트 매개변수에서 GA4 기본 칸을 뺀 키다.
 *
 * 시험은 `afterEach` 에서 `resetWidgetWorld()`(`browser.ts`)를 부른다.
 */

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { createEventLog, type EventLog } from "../../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { renderWithConsent } from "../../epic-20261102/support/consent-render";

import { GA4_BASE_PARAMS, MEASUREMENT_ID } from "./constants";

export { createEventLog, installGtagProbe, renderWithConsent, resetAnalyticsForTest };
export type { EventLog, GtagCall };

export interface Ga4Double {
  probe: ReturnType<typeof installGtagProbe>;
  /** `event` 명령 호출 전부다. 받은 차례다. */
  events(): GtagCall[];
  /** 이름이 `name` 인 `event` 호출이다. */
  eventsNamed(name: string): GtagCall[];
  restore(): void;
}

const activeGa4: Ga4Double[] = [];

export function installGa4(log?: EventLog): Ga4Double {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  if (log !== undefined) {
    const host = window as unknown as { gtag: (...args: unknown[]) => void };
    const inner = host.gtag;
    host.gtag = (...args: unknown[]) => {
      if (args[0] === "event") log.add(`gtag.${String(args[1])}`, args[2]);
      inner(...args);
    };
  }
  const double: Ga4Double = {
    probe,
    events: () => probe.calls.filter((call) => call.command === "event"),
    eventsNamed: (name) => probe.calls.filter((call) => call.command === "event" && call.name === name),
    restore: () => {
      probe.restore();
      const at = activeGa4.indexOf(double);
      if (at >= 0) activeGa4.splice(at, 1);
    },
  };
  activeGa4.push(double);
  return double;
}

/** GA4 기본 칸을 뺀 사용자 정의 매개변수다. 호출이 없으면 빈 객체다. */
export function userParams(call: GtagCall | undefined): Record<string, unknown> {
  const base: readonly string[] = GA4_BASE_PARAMS;
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([name]) => !base.includes(name)));
}

/** 놓인 GA4 대역을 모두 걷고 분석 상태를 지운다. */
export function resetGa4(): void {
  for (const double of activeGa4.slice().reverse()) double.restore();
  activeGa4.length = 0;
  resetAnalyticsForTest();
}
