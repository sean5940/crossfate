/**
 * 만든 사람이 보는 개인 결과 화면과 분석 이벤트 대역을 준비한다. 여기서는 단언하지 않는다.
 * 쓰는 시험 파일이 앞 에픽 분석 시험과 같은 모듈 대체를 먼저 걸어야 한다.
 */

import { cleanup } from "@testing-library/react";
import { vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import {
  assertCreatorBrowserHead,
  resetEpicContext,
  useCreatorBrowser,
  useSalesOpenKo,
} from "../../../../integration_test/acceptance/epic-20261104/support/context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../../epic-20261104/support/observer";
import {
  MEASUREMENT_ID,
  customParams,
  eventCalls,
  restoreProbes,
  visit,
  type Probe,
} from "../../epic-20261115-i2/support/widget-context";
import { createReactionBridge } from "../../result-expectation-gap/support/reaction-bridge";
import { loadReadingCalendar } from "./calendar";

let bridge: ReturnType<typeof createReactionBridge> | null = null;
let unconsented: Probe | null = null;

/** 동의하지 않은 방문자의 GA4 대역이다. `denied` 는 거부한 방문자이고 `undecided` 는 아직 고르지 않은 방문자다. */
export function installUnconsentedProbe(state: "denied" | "undecided"): Probe {
  resetAnalyticsForTest();
  unconsented = installGtagProbe({
    ...(state === "denied" ? { consent: "denied" as const } : {}),
    measurementId: MEASUREMENT_ID,
    callbackDelayMs: 0,
  });
  return unconsented;
}

export function removeUnconsentedProbe(): void {
  unconsented?.restore();
  unconsented = null;
}

/** 시험 하나가 남긴 화면·대역·쿠키를 되돌린다. */
export function resetResultScreen(): void {
  cleanup();
  removeUnconsentedProbe();
  restoreProbes();
  bridge?.uninstall();
  bridge = null;
  resetIntersectionObserverStub();
  resetEpicContext();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  visit("/");
}

/** 점검 표본 `cal-0000` 의 입력으로 결과를 저장하고 만든 사람의 화면을 준비한다. */
export async function prepareResult() {
  const { calendarAuditSample } = await loadReadingCalendar();
  const sample = calendarAuditSample().find(({ id }) => id === "cal-0000");
  if (sample === undefined) throw new Error("점검 표본에 cal-0000 이 없다");
  const { store } = await import("@/lib/db");
  const { id } = await store().saveReading(sample.input);
  useSalesOpenKo();
  useCreatorBrowser(id);
  await assertCreatorBrowserHead(id);

  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  const cookie = await readRequestCookieHeader();
  const installed = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
  bridge = installed;
  installed.install();
  visit(`/ko/result/${id}`);
  installIntersectionObserverStub();

  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return { bridge: installed, page: () => resultPageElement("ko", id) };
}

export const callsOf = (probe: Probe, name: string) => eventCalls(probe).filter((call) => call.name === name);
export const feedbackOf = (probe: Probe) => callsOf(probe, "trait_feedback").map(customParams);
