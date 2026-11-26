/**
 * 에픽 20261119 jsdom 시험이 함께 쓰는 도우미 묶음이다. jsdom 시험에서만 부른다.
 * 앞 증분(i5) 도우미를 다시 내보내고 이 에픽이 더하는 도우미만 여기 둔다.
 * 앞 증분의 옛 Key 상수(`k4`·`old01` 등)는 다시 내보내지 않는다. 이 에픽 시험은 레지스트리 Key 를 시험 파일 안 상수로 쓴다.
 *
 * 이 파일이 더하는 것:
 * - `one(root, key, label)`: Key 요소 하나를 낸다. 없거나 여럿이면 `TypeError` 가 아니라 단언 실패로 멈춘다.
 * - `shakeFeeder()`·`feedShake(total)`: 게이지에 쌓이는 값이 정확히 `total` 이 되는 흔들기 표본을 센서 이벤트로 보낸다.
 * - `issueRequests(server)`: 가짜 서버가 받은 뽑기 발급 요청이다.
 * - `recordFetch()`: `fetch` 호출의 주소(쿼리 포함)와 요청 머리를 모은다. 가짜 서버를 놓은 뒤에 놓는다.
 * - `gaugeValue(element)`: 진행 막대의 `aria-valuenow` 숫자다.
 * - `captureT0()`: 첫 발급 요청이 `fetch` 로 나간 순간의 `Date.now()` 를 적는다. 연출 시각표의 기준 `t0` 다.
 * - `advanceTo(absMs)`: 가짜 시계를 절대 시각 `absMs` 까지 앞당긴다.
 * - `holdUntilIssued(button, clock)`: 꾹 누르기를 시작해 발급 요청이 나갈 때까지 1ms 씩 시계를 옮기고 손을 뗀다.
 * - `scriptedFetch(plan)`: 발급 요청마다 서버 오류(500)를 낼지 가짜 서버로 넘길지 정하고 요청 본문을 모은다.
 * - `softChecks()`: 단언 실패를 모아 두었다가 끝에서 한 번에 낸다. 시각표 한 줄이 틀려도 뒤 시각을 이어서 본다.
 * - `ga4Calls(probe)`: GA4 대역의 호출 기록이다. 비어 있으면 `window.dataLayer` 에서 읽는다.
 * - `drawVia(input)`: 새 패널에서 한 번 뽑아 연출이 끝나 이동한 결과 주소를 낸다. 연출 중에 시계를 나눠 앞당기며 `onStep` 을 부른다.
 */

import { act, cleanup, fireEvent } from "@testing-library/react";
import { expect, vi } from "vitest";

import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";
import { advance, flushMount, installMotion, motion, pressHold, replaceSpy, sendMotion } from "../../omikuji-draw-i5/support/browser";
import type { FakeServer } from "../../omikuji-draw-i5/support/fake-server";
import type { GtagCall } from "../../omikuji-draw-i5/support/ga4";
import { allByKey } from "../../omikuji-draw-i5/support/helpers";
import { advanceMs, flush, press, renderPanel, resultTargetOf, type ResultTarget } from "../../omikuji-draw-i5/support/ui";

import { SENSOR_MARKS, shakeAmps } from "./constants";

export {
  advance,
  flushMount,
  installIntersectionObserver,
  installMatchMedia,
  installMotion,
  installNavigation,
  motion,
  pressHold,
  pushSpy,
  replaceSpy,
  resetWidgetWorld,
  reveal,
  sendMotion,
  seedPrivateTexts,
  useFakeClock,
} from "../../omikuji-draw-i5/support/browser";
export { fakeServer, resetFakeServers, type FakeServer } from "../../omikuji-draw-i5/support/fake-server";
export { PROD_ORIGIN, TOKEN_A, GRADE_NAMES } from "../../omikuji-draw-i5/support/constants";
export { allByKey, expectOk, norm, pathOf, pd, runSteps, textOf } from "../../omikuji-draw-i5/support/helpers";
export { advanceMs, flush, pause, placeResultDoubles, press, renderPanel, renderResult, resultTargetOf, until } from "../../omikuji-draw-i5/support/ui";
export { makeWorld, seed, sid, type OmikujiTestWorld } from "../../omikuji-draw-i5/support/world";
export {
  clearAllCookies,
  freshDocument,
  ga4Total,
  installGa4,
  installGtagProbe,
  installRequestCounters,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  userParams,
  viewEventCount,
  type Ga4Double,
  type GtagCall,
} from "../../omikuji-draw-i5/support/ga4";
export { watchGa4Fetch } from "../../omikuji-draw-i5/support/browser";

/** `key` 요소 하나를 낸다. 없거나 여럿이면 단언 실패로 멈춘다. */
export function one(root: ParentNode, key: string, label: string): Element {
  const found = allByKey(root, key);
  expect(found, `${label} (${key}) 개수`).toHaveLength(1);
  return found[0] as Element;
}

/** 진행 막대 요소의 `aria-valuenow` 숫자다. 속성이 없으면 단언 실패로 멈춘다. */
export function gaugeValue(element: Element, label: string): number {
  const raw = element.getAttribute("aria-valuenow");
  expect(raw, `${label} 의 aria-valuenow`).not.toBeNull();
  return Number(raw);
}

/** 가짜 서버가 받은 뽑기 발급 요청이다. */
export function issueRequests(server: FakeServer): FakeServer["requests"] {
  return server.requests.filter((request) => request.method === "POST" && request.path === "/api/omikuji/draws");
}

/**
 * 흔들기 표본을 보내는 도구다. 한 패널에는 도구 하나를 쓴다.
 * 첫 호출은 표본 `total + 1` 개를 보낸다(첫 표본은 기준이라 쌓이지 않는다).
 * 이어 부르면 앞 표본에서 이어 번갈아 `total` 개를 보내 표본마다 1 씩 쌓인다.
 * 짝수 번째 표본의 x 는 0 이고 홀수 번째는 `noiseFloor + 1` 이다. y·z 와 회전 성분은 센서 표식 값이라 두 표본의 차이는 정확히 `noiseFloor + 1` 이다.
 */
export interface ShakeFeeder {
  feed(total: number): void;
}

export function shakeFeeder(noiseFloor = 3): ShakeFeeder {
  let lastX: number | null = null;
  const rotation = Number(SENSOR_MARKS[2]);
  return {
    feed(total) {
      const all = shakeAmps(total, noiseFloor);
      const samples = lastX === null ? all : lastX === 0 ? all.slice(1) : all.slice(0, total);
      const last = samples.at(-1);
      if (last !== undefined) lastX = last.x;
      sendMotion(samples.map((sample) => motion(sample.x, sample.y, sample.z, rotation)));
    },
  };
}

/** 새 패널에 표본을 한 번 보낸다. 게이지에 쌓이는 값이 정확히 `total` 이 된다. */
export function feedShake(total: number, noiseFloor = 3): void {
  shakeFeeder(noiseFloor).feed(total);
}

export interface FetchRecord {
  /** 쿼리를 포함한 요청 주소다. */
  url: string;
  /** 요청 머리를 `[이름, 값]` 쌍의 JSON 글로 접은 값이다. */
  headers: string;
}

/** `fetch` 호출을 모아 원래 `fetch` 로 넘긴다. 가짜 서버를 놓은 뒤에 놓고 걷기는 `resetWidgetWorld()` 가 한다. */
export function recordFetch(): { calls: FetchRecord[] } {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  const calls: FetchRecord[] = [];
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      const isRequest = typeof Request !== "undefined" && input instanceof Request;
      const headers = new Headers(isRequest ? input.headers : undefined);
      new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
      calls.push({ url: isRequest ? input.url : String(input), headers: JSON.stringify([...headers]) });
      return inner(...args);
    }),
  );
  return { calls };
}

const ISSUE_PATH = "/api/omikuji/draws";

/** `fetch` 인자가 뽑기 발급 요청(POST, 발급 경로)인가. */
function isIssueCall(input: RequestInfo | URL, init: RequestInit | undefined): boolean {
  const isRequest = typeof Request !== "undefined" && input instanceof Request;
  const url = isRequest ? input.url : String(input);
  const method = (init?.method ?? (isRequest ? input.method : "GET")).toUpperCase();
  return method === "POST" && url.includes(ISSUE_PATH);
}

/** 발급 요청 본문 글이다. 문자열이 아니면 빈 글이다(앱은 JSON 문자열을 보낸다). */
function issueBodyText(init: RequestInit | undefined): string {
  return typeof init?.body === "string" ? init.body : "";
}

export interface IssueClock {
  /** 첫 발급 요청이 나갔는가. */
  issued(): boolean;
  /** 첫 발급 요청이 나간 순간의 `Date.now()` 다. 아직 안 나갔으면 단언 실패로 멈춘다. */
  t0(): number;
}

/** 첫 발급 `fetch` 가 불린 순간의 `Date.now()` 를 적는다. 가짜 서버를 놓은 뒤, 가짜 시계를 켠 뒤에 놓는다. 걷기는 `resetWidgetWorld()` 가 한다. */
export function captureT0(): IssueClock {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  let at: number | null = null;
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      if (at === null && isIssueCall(args[0], args[1])) at = Date.now();
      return inner(...args);
    }),
  );
  return {
    issued: () => at !== null,
    t0: () => {
      expect(at, "첫 발급 요청이 나간 시각").not.toBeNull();
      return at as number;
    },
  };
}

/** 가짜 시계를 절대 시각 `absMs` 까지 앞당긴다. 이미 지난 시각이면 단언 실패로 멈춘다. */
export async function advanceTo(absMs: number): Promise<void> {
  const delta = absMs - Date.now();
  expect(delta, `advanceTo: 목표 시각 ${absMs} 가 지금(${Date.now()}) 보다 앞서지 않는다`).toBeGreaterThanOrEqual(0);
  if (delta > 0) await advanceMs(delta);
}

/**
 * 꾹 누르기를 시작해 발급 요청이 나갈 때까지 시계를 옮기고 손을 뗀다. 요청이 나간 `t0` 를 낸다.
 * 앞의 `coarseMs` 는 한 번에 옮기고 이후는 1ms 씩 옮겨 요청이 나가는 시각을 1ms 안으로 잰다. 상한은 `coarseMs + 400`ms 다.
 */
export async function holdUntilIssued(button: Element, clock: IssueClock, coarseMs: number): Promise<number> {
  fireEvent.pointerDown(button);
  advance(coarseMs);
  for (let i = 0; i < 400 && !clock.issued(); i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
  }
  const t0 = clock.t0();
  fireEvent.pointerUp(button);
  return t0;
}

export type ScriptStep = "server_error" | "pass";

export interface ScriptedFetch {
  /** 지금까지 나간 발급 요청의 본문 글이다. 서버 오류로 막은 요청도 들어 있다. */
  bodies: string[];
}

/**
 * 발급 요청마다 `plan` 의 차례대로 `server_error` 면 500(`{"status":"error","code":"server_error"}`)을 내고 `pass` 면 아래 `fetch`(가짜 서버)로 넘긴다.
 * 계획이 끝난 뒤의 요청은 모두 넘긴다. 가짜 서버를 놓은 뒤에 놓는다. 걷기는 `resetWidgetWorld()` 가 한다.
 */
export function scriptedFetch(plan: readonly ScriptStep[]): ScriptedFetch {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  const bodies: string[] = [];
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      if (!isIssueCall(input, init)) return inner(...args);
      const step = plan[bodies.length] ?? "pass";
      bodies.push(issueBodyText(init));
      if (step === "pass") return inner(...args);
      return Promise.resolve(
        new Response(JSON.stringify({ status: "error", code: "server_error" }), {
          status: 500,
          headers: { "content-type": "application/json", "cache-control": "no-store" },
        }),
      );
    }),
  );
  return { bodies };
}

export interface SoftChecks {
  /** `run` 안의 단언이 실패하면 사유를 모으고 넘어간다. 단언 실패가 아닌 예외는 그대로 던진다. */
  check(label: string, run: () => void): void;
  /** 모은 사유가 있으면 단언 실패 하나로 낸다. */
  done(): void;
}

export function softChecks(): SoftChecks {
  const failures: string[] = [];
  return {
    check(label, run) {
      try {
        run();
      } catch (error) {
        if (!(error instanceof Error) || error.name !== "AssertionError") throw error;
        failures.push(error.message.includes(label) ? error.message : `${label} ${error.message}`);
      }
    },
    done() {
      if (failures.length > 0) expect.fail(failures.join("\n"));
    },
  };
}

/** GA4 대역의 호출 기록이다. 대역이 아무것도 못 받았으면 `window.dataLayer` 항목을 같은 꼴로 읽어 낸다. */
export function ga4Calls(probe: { calls: GtagCall[] }): GtagCall[] {
  if (probe.calls.length > 0) return probe.calls;
  const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
  if (!Array.isArray(layer)) return [];
  return layer.map((item) => {
    const [command, name, params] = Array.from(item as ArrayLike<unknown>);
    const call: GtagCall = { command: String(command) };
    if (typeof name === "string") call.name = name;
    if (typeof params === "object" && params !== null) call.params = params as Record<string, unknown>;
    return call;
  });
}

/** 뽑기(01) 화면 레지스트리 값이다. `uxKeyE20261119I2` 를 부르지 않고 글자째 둔다. */
const DRAW_HOLD_KEY = "ux.epic_20261119_i2.01.hold_draw";
const DRAW_SHAKE_KEY = "ux.epic_20261119_i2.01.shake_start";

export interface DrawViaInput {
  via: "shake" | "hold";
  remaining: number;
  lastResultPath: string | null;
  /** 흔들기로 뽑을 때 보낼 표본 수다. 앞 문턱의 2배 이상으로 준다. */
  shakeTotal?: number;
  consent?: "denied";
  /** 패널을 그린 뒤 뽑기 전에 할 일이다(소리 토글 누르기 등). */
  beforeDraw?: (root: HTMLElement) => void | Promise<void>;
  /** 확정 직후와 연출 중 250ms 마다 부른다. 결과 주소로 이동하는 순간부터는 부르지 않는다. */
  onStep?: () => void;
}

/**
 * 새 패널에서 한 번 뽑아 연출이 끝나 `router.replace` 로 간 결과 주소를 날짜·회차로 낸다. 패널은 지우고 낸다.
 * 센서 문맥을 이 함수가 놓는다(`hold` 는 센서 없음, `shake` 는 안드로이드). 가짜 타이머·가짜 서버는 부르는 쪽이 먼저 놓는다.
 * 연출 시간은 따로 알지 않고 250ms 씩 앞당기며 이동이 일어날 때까지 본다. 상한은 10초다.
 */
export async function drawVia(input: DrawViaInput): Promise<ResultTarget> {
  installMotion(input.via === "hold" ? "none" : "available-android");
  const before = replaceSpy.mock.calls.length;
  const panel = await renderPanel({
    remaining: input.remaining,
    lastResultPath: input.lastResultPath,
    ...(input.consent === undefined ? {} : { consent: input.consent }),
  });
  await flushMount();
  if (input.beforeDraw !== undefined) await input.beforeDraw(panel.container);
  if (input.via === "hold") {
    pressHold(one(panel.container, DRAW_HOLD_KEY, "꾹 눌러서 뽑기 버튼"), HOLD_ADVANCE_MS);
  } else {
    await press(one(panel.container, DRAW_SHAKE_KEY, "흔들기 시작 버튼"));
    shakeFeeder().feed(input.shakeTotal ?? 1000);
  }
  await flush();
  input.onStep?.();
  for (let i = 0; i < 40 && replaceSpy.mock.calls.length === before; i += 1) {
    await advanceMs(250);
    if (replaceSpy.mock.calls.length === before) input.onStep?.();
  }
  expect(replaceSpy.mock.calls.length, "연출이 끝나 결과 주소로 이동한 횟수").toBe(before + 1);
  const target = resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0]));
  expect(target, "router.replace 로 간 결과 주소 꼴").not.toBeNull();
  cleanup();
  return target as ResultTarget;
}
