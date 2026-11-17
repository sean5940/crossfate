/**
 * ad-open-global 위젯 인수 시험(jsdom)의 렌더·시간·GA4·HTML 도우미다 (테스트 계획 1절 「글 접기」·「시간 앞당기기」·「GA4 대역」·「결제 요소를 세는 범위」).
 *
 * 도우미는 시험 대상 심볼을 부르기만 하고 구현 상수를 견주지 않는다. 기대값은 `./constants` 의 독립 상수다.
 * 시험은 `afterEach` 에서 `resetAdWorld()` 를 부른다(놓은 대역을 모두 걷고 화면을 지운다).
 */

import { act, cleanup, fireEvent } from "@testing-library/react";
import { expect, vi } from "vitest";

import type { ReactElement } from "react";

import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { React, ReactDOMServer } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { renderWithConsent } from "../../epic-20261102/support/consent-render";
import { GA4_BASE_PARAMS, GPT_SRC, MEASUREMENT_ID, T0 } from "./constants";
import { resetBrowserDoubles, resetNavigation } from "./doubles";
import { resetFakeServers } from "./fake-server";

export { describeError, found, settle } from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
export { installGtagProbe, React, renderWithConsent, resetAnalyticsForTest };

/** 공백 문자 연속을 공백 하나로 접고 앞뒤 공백을 뗀다. 화면 글은 모두 이 값으로 견준다. */
export function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** `data-ux-key` 가 `key` 인 요소 전부다. 없으면 빈 배열이라 스텁 위에서도 던지지 않는다. */
export function allByKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** `key` 요소가 정확히 하나라고 단언하고 그 요소를 돌려준다. 없으면 assertion 실패로 멈춰 누르기 전에 TypeError 가 나지 않는다. */
export function one(root: ParentNode, key: string, label: string): Element {
  const list = allByKey(root, key);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 요소 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
export function textOf(el: Element | null | undefined): string {
  return norm(el?.textContent ?? "");
}

/**
 * 마이크로태스크와 실제 매크로태스크 한 바퀴를 몇 번 돌려 비동기 갱신이 가라앉게 한다.
 * 가짜 타이머가 켜져 있으면 0ms 타이머도 함께 돌린다. 시각은 앞당기지 않는다.
 */
export async function flush(rounds = 6): Promise<void> {
  await act(async () => {
    for (let i = 0; i < rounds; i += 1) {
      for (let j = 0; j < 8; j += 1) await Promise.resolve();
      if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(0);
      await new Promise<void>((resolve) => setImmediate(resolve));
    }
  });
}

/** 요소를 누르고 거기서 시작한 비동기 갱신을 기다린다. */
export async function press(el: Element): Promise<void> {
  act(() => {
    fireEvent.click(el);
  });
  await flush();
}

/** 확인 대기 시험의 가짜 타이머다(테스트 계획 1절 「시간 앞당기기」). `resetAdWorld()` 가 되돌린다. */
export function useAdClock(at: string = T0): void {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  vi.setSystemTime(new Date(at));
}

/**
 * 가짜 타이머를 `ms` 만큼 앞당긴다. 250ms 씩 나눠 앞당기고 그때마다 `flush` 한다.
 * 상태 조회처럼 타이머 뒤에 `fetch` 가 이어지는 흐름이 다음 타이머 전에 끝나게 하려는 것이다.
 */
export async function advance(ms: number): Promise<void> {
  let left = ms;
  while (left > 0) {
    const step = Math.min(250, left);
    left -= step;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(step);
    });
    await flush();
  }
}

export interface Ga4Double {
  probe: ReturnType<typeof installGtagProbe>;
  events(): GtagCall[];
  eventsNamed(name: string): GtagCall[];
  restore(): void;
}

const activeGa4: Ga4Double[] = [];

/** 동의 granted 의 GA4 대역이다: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })`. */
export function installGa4(): Ga4Double {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  let restored = false;
  const double: Ga4Double = {
    probe,
    events: () => probe.calls.filter((call) => call.command === "event"),
    eventsNamed: (name) => probe.calls.filter((call) => call.command === "event" && call.name === name),
    restore: () => {
      if (restored) return;
      restored = true;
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
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([key]) => !base.includes(key)));
}

/** 스트리밍 렌더로 끝까지 읽은 HTML 문자열이다. 페이지 안의 async 서버 컴포넌트도 끝나야 읽힌다. */
export async function renderToHtmlStream(element: ReactElement): Promise<string> {
  const stream = await ReactDOMServer.renderToReadableStream(element);
  await stream.allReady;
  return new Response(stream).text();
}

/** HTML 문자열을 새 문서로 읽는다. 지금 화면 문서와 섞이지 않는다. */
export function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

/**
 * 사이트 공통 틀(`header`·`footer` 요소)을 뺀 화면 본문 글이다(테스트 계획 1절 「결제 요소를 세는 범위」, TASK-0a 기록 (사)).
 * 화면에 보이지 않는 `script`·`style` 글도 뺀다. node 루트 `bodyText` 와 같은 규칙이다.
 */
export function bodyText(doc: Document): string {
  const body = doc.body.cloneNode(true) as HTMLElement;
  for (const frame of body.querySelectorAll("header, footer, script, style")) frame.remove();
  return norm(body.textContent ?? "");
}

/** 놓은 대역(GA4·관찰자·가짜 서버·이동·가짜 타이머)을 모두 걷고 화면과 `sessionStorage`·광고 스크립트 요소를 지운다. */
export function resetAdWorld(): void {
  cleanup();
  for (const double of activeGa4.slice().reverse()) double.restore();
  activeGa4.length = 0;
  resetAnalyticsForTest();
  resetBrowserDoubles();
  resetFakeServers();
  resetNavigation();
  vi.useRealTimers();
  window.sessionStorage.clear();
  for (const script of document.querySelectorAll(`script[src="${GPT_SRC}"]`)) script.remove();
}
