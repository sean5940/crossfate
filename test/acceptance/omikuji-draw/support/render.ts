/**
 * 뽑기 패널·결과 화면을 jsdom 에서 그리고 GA4 대역을 놓는 도우미다 (테스트 계획 1절 「결과 화면 렌더」·「GA4 대역」·「누르고 있기 시간」).
 *
 * 도우미는 시험 대상 심볼을 부르기만 하고 구현 상수를 견주지 않는다. 기대값은 `integration_test/acceptance/omikuji-draw/support/constants.ts` 의 독립 상수다.
 * 화면 컴포넌트·결과 보기 모듈은 함수 안에서 동적으로 불러온다. 이 파일을 불러오는 것만으로 서버 모듈이나 글꼴 모듈이 필요해지지 않게 하려는 것이다.
 *
 * jsdom 시험 파일(`test/acceptance/omikuji-draw/*.test.tsx`)은 머리에 아래를 복사한다. 상대 경로는 이 디렉터리 바로 아래 시험 파일 기준이다.
 * 루트 `node_modules` 에는 `next`·`server-only` 가 없고 `apps/web` 에만 있어 대체 키는 `apps/web` 쪽 실제 파일 경로다.
 *
 *   // @vitest-environment jsdom
 *   // @vitest-environment-options {"url": "https://crossfate.app/"}
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/router")).navigationModule,
 *   }));
 *   vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/render")).nextFontGoogleModule);
 *
 * 글꼴 대체는 `OmikujiResult` 쪽 모듈(결과 화면·저장 이미지)을 부르는 시험에 필요하다. 뽑기 패널만 부르는 시험은 빼도 된다.
 * 주소 문자열 `next/font/google` 로는 대체가 서지 않는다. 앱 모듈이 그 주소를 풀면 `apps/web/node_modules/next/font/google/index.js` 가 되기 때문이다.
 * 결과 화면이 바깥 페이지·결제 화면까지 끌고 오는 시험은 `type-intro-pages-32/task1-prior-events.test.tsx` 머리의 나머지 대체 줄을 함께 쓴다.
 *
 * 시험은 `afterEach` 에서 `resetOmikujiWorld()` 를 부른다(놓은 대역을 모두 걷고 화면을 지운다).
 */

import { act, cleanup, fireEvent, render, type RenderResult } from "@testing-library/react";
import { expect, vi } from "vitest";

import type { ReactElement } from "react";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import type { OmikujiDrawPanelProps } from "@/components/omikuji/OmikujiDrawPanel";
import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import type { AnalyticsConsent } from "@/lib/analytics/consent";
import type { DrawRecord, DrawStore } from "@/server/omikuji/draw-store";
import type { OmikujiDrawIndex } from "@/server/omikuji/grades";
import type { OmikujiResultView } from "@/server/omikuji/result-view";
import type { Clock } from "@/server/time";

import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import {
  BIRTH_KO,
  DAY0,
  DRAWS_ENDPOINT,
  GA4_BASE_PARAMS,
  MEASUREMENT_ID,
  PROD_ORIGIN,
  T0,
} from "../../../../integration_test/acceptance/omikuji-draw/support/constants";
import { clockAt, norm, seedStore } from "../../../../integration_test/acceptance/omikuji-draw/support/helpers";
import { renderWithConsent } from "../../epic-20261102/support/consent-render";
import { resetBrowserDoubles } from "./browser-doubles";
import { resetFakeServers } from "./fake-server";
import { resetNavigation, type EventLog } from "./router";

export { installGtagProbe, renderWithConsent, resetAnalyticsForTest };

/** `next/font/google` 대체다. 어떤 글꼴 이름을 불러도 `{ className: 'brush', style: { fontFamily: 'Brush' } }` 를 내는 함수를 준다. */
export const nextFontGoogleModule: Record<string, unknown> = new Proxy(
  {},
  {
    get: (_target, name) => {
      if (name === "__esModule") return true;
      // 모듈을 그냥 기다리면 `then` 을 읽는다. 함수를 내면 thenable 로 읽혀 멈추므로 내지 않는다.
      if (typeof name === "symbol" || name === "then") return undefined;
      return () => ({ className: "brush", style: { fontFamily: "Brush" } });
    },
    has: (_target, name) => name !== "then",
  },
);

/** `data-ux-key` 가 `key` 인 요소 전부다. 없으면 빈 배열이라 스텁 위에서도 던지지 않는다. */
export function allByKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** 요소 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
export function textOf(el: Element | null | undefined): string {
  return norm(el?.textContent ?? "");
}

/** `01.gauge` 같은 진행 막대의 `aria-valuenow` 숫자다. 요소나 속성이 없으면 null 이다. */
export function gaugeValueOf(root: ParentNode, gaugeKey: string): number | null {
  const raw = allByKey(root, gaugeKey)[0]?.getAttribute("aria-valuenow");
  return raw === null || raw === undefined || raw === "" ? null : Number(raw);
}

/** 마운트 효과와 이미 쌓인 마이크로태스크가 끝나도록 기다린다. 가짜 타이머가 켜져 있어도 멈추지 않는다. */
export async function flushMount(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

const HOLD_FAKE_TIMERS = ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout"] as const;

/** 누르고 있기 시험의 가짜 타이머다(테스트 계획 1절 「누르고 있기 시간」). `resetOmikujiWorld()` 가 되돌린다. */
export function useHoldClock(): void {
  vi.useFakeTimers({ toFake: [...HOLD_FAKE_TIMERS] });
}

/** `act` 안에서 가짜 타이머를 `ms` 만큼 앞당긴다. */
export function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

export interface PressOptions {
  /** 거짓이면 떼지 않는다. 기본은 참이다. */
  release?: boolean;
}

/** `pointerdown`, `ms` 앞당김, `pointerup` 이다. */
export function pressHold(button: Element, ms: number, options: PressOptions = {}): void {
  fireEvent.pointerDown(button);
  advance(ms);
  if (options.release !== false) fireEvent.pointerUp(button);
}

export interface PressSpaceOptions extends PressOptions {
  /** 처음 `keydown` 뒤에 더 보낼 `repeat: true` `keydown` 수다. 기본 0 이다. */
  repeats?: number;
}

/** Space `keydown`(뒤이은 `repeat` 포함), `ms` 앞당김, Space `keyup` 이다. */
export function pressSpace(button: Element, ms: number, options: PressSpaceOptions = {}): void {
  const key = { key: " ", code: "Space" };
  fireEvent.keyDown(button, key);
  for (let i = 0; i < (options.repeats ?? 0); i += 1) fireEvent.keyDown(button, { ...key, repeat: true });
  advance(ms);
  if (options.release !== false) fireEvent.keyUp(button, key);
}

export interface ConsentContext {
  /** `renderWithConsent` 의 `initialConsent` 다. 이 옵션이 없으면 동의 제공자 없이 그린다. */
  initial: AnalyticsConsent;
}

function mount(element: ReactElement, consent: ConsentContext | undefined): RenderResult {
  return consent === undefined ? render(element) : renderWithConsent(element, { locale: "ko", initialConsent: consent.initial });
}

export interface RenderPanelOptions extends Partial<Omit<OmikujiDrawPanelProps, "copy">> {
  consent?: ConsentContext;
}

/** `<OmikujiDrawPanel remaining lastResultPath copy endpoint />` 를 그린다. 기본은 남은 3번·마지막 결과 없음·뽑기 주소다. */
export async function renderPanel(options: RenderPanelOptions = {}): Promise<RenderResult> {
  const { OmikujiDrawPanel } = await import("@/components/omikuji/OmikujiDrawPanel");
  const { consent, ...props } = options;
  const element = React.createElement(OmikujiDrawPanel, {
    remaining: 3,
    lastResultPath: null,
    endpoint: DRAWS_ENDPOINT,
    ...props,
    copy: OMIKUJI_DRAW_COPY_KO,
  });
  return mount(element, consent);
}

export interface RenderResultOptions {
  /** 주면 메모리 저장소를 새로 만들어 이 기록을 시드한다. `store` 를 함께 주면 그 저장소에 시드한다. */
  records?: readonly DrawRecord[];
  store?: DrawStore;
  /** 기본은 첫 기록의 토큰이다. `null` 도 낼 수 있다. */
  token?: string | null;
  /** 기본은 첫 기록의 날짜다. */
  kstDay?: string;
  /** 기본은 첫 기록의 회차다. */
  drawIndex?: OmikujiDrawIndex;
  /** 기본은 `clockAt(T0)` 다. */
  clock?: Clock;
  shareUrl?: string;
  sajuHref?: string;
  consent?: ConsentContext;
  /** 참이면 `<React.StrictMode>` 로 감싼다. */
  strict?: boolean;
}

export interface RenderedResult extends RenderResult {
  view: OmikujiResultView;
  store: DrawStore;
}

/**
 * `view = await loadResultView(token, kstDay, drawIndex, { store, clock })` 가 null 이 아닌지 먼저 보고
 * `<OmikujiResult view shareUrl sajuHref />` 를 그린다. null 이면 `expect(view).not.toBeNull()` 로 멈춰 컴포넌트에 null 을 넘기지 않는다.
 * `sessionStorage` 는 TC 마다 비우고 시작한다.
 */
export async function renderResult(options: RenderResultOptions = {}): Promise<RenderedResult> {
  const { createMemoryDrawStore } = await import("@/server/omikuji/memory-draw-store");
  const { loadResultView } = await import("@/server/omikuji/result-view");
  const { omikujiShareUrl } = await import("@/server/omikuji/paths");
  const { OmikujiResult } = await import("@/components/omikuji/OmikujiResult");

  const store = options.store ?? createMemoryDrawStore();
  const records = options.records ?? [];
  if (records.length > 0) await seedStore(store, records);
  const first = records[0];
  const token = options.token !== undefined ? options.token : (first?.token ?? null);
  const kstDay = options.kstDay ?? first?.kstDay ?? DAY0;
  const drawIndex = options.drawIndex ?? first?.drawIndex ?? 1;

  window.sessionStorage.clear();
  const view = await loadResultView(token, kstDay, drawIndex, { store, clock: options.clock ?? clockAt(T0) });
  expect(view, `loadResultView(${kstDay}, ${drawIndex}) 결과`).not.toBeNull();

  const element = React.createElement(OmikujiResult, {
    view: view as OmikujiResultView,
    shareUrl: options.shareUrl ?? omikujiShareUrl(PROD_ORIGIN),
    sajuHref: options.sajuHref ?? BIRTH_KO,
  });
  const tree = options.strict === true ? React.createElement(React.StrictMode, null, element) : element;
  return Object.assign(mount(tree, options.consent), { view: view as OmikujiResultView, store });
}

export interface Ga4Double {
  probe: ReturnType<typeof installGtagProbe>;
  /** `event` 명령 호출 전부다. 받은 차례다. */
  events(): GtagCall[];
  /** 이름이 `name` 인 `event` 호출이다. */
  eventsNamed(name: string): GtagCall[];
  restore(): void;
}

const activeGa4: Ga4Double[] = [];

/**
 * 동의 granted 의 GA4 대역을 놓는다: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })`.
 * `log` 를 주면 `event` 호출마다 `gtag.<이벤트 이름>` 항목이 거기에도 쌓여 이동 기록과 앞뒤를 묻을 수 있다.
 */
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

/** GA4 기본 칸(`page_location` 등)을 뺀 사용자 정의 매개변수다. 호출이 없으면 빈 객체다. */
export function userParams(call: GtagCall | undefined): Record<string, unknown> {
  const base: readonly string[] = GA4_BASE_PARAMS;
  return Object.fromEntries(Object.entries(call?.params ?? {}).filter(([key]) => !base.includes(key)));
}

/** 놓은 대역(GA4·센서·관찰자·캔버스·결과 대역·가짜 서버·이동)을 모두 걷고 화면을 지운다. 가짜 타이머도 되돌린다. */
export function resetOmikujiWorld(): void {
  cleanup();
  for (const double of activeGa4.slice().reverse()) double.restore();
  activeGa4.length = 0;
  resetAnalyticsForTest();
  resetBrowserDoubles();
  resetFakeServers();
  resetNavigation();
  vi.useRealTimers();
  window.sessionStorage.clear();
}
