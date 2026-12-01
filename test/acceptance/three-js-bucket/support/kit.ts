/**
 * three-js-bucket jsdom 인수 시험이 함께 쓰는 순수 도우미와 장면 대역 자리다. jsdom 시험에서만 부른다.
 * 이 파일 안에는 단언이 없다. 다른 task 몫 값(`data-render` 의 판, `omikuji_render`, `omikuji_draw` 의 `render`)을 견주는 줄을 두지 않는다(plan-qa-07).
 *
 * - `loadSceneMock`·`canUseWebGL2Mock`: 패널을 렌더하는 TC 가 파일 머리 `vi.mock` 으로 `loadBucketSceneModule`·`canUseWebGL2` 자리에 꽂는 대역이다
 *   (테스트 계획 1절 「장면 대역」). TC 가 `useScene(fake)`·`canUseWebGL2Mock.mockReturnValue(…)` 로 값을 정한다.
 * - `enter3dContext(fake)`: 「3D 문맥」 이다(움직임 켬·온라인·`canUseWebGL2` 참·배정 `webgl`).
 * - `renderSeq(calls)`: 「렌더 열」 이다. `omikuji_render` 이벤트의 `render` 값을 나간 차례로 낸다.
 * - `carried(params)`: 「실은 값」 이다. gtag 제어 키와 공통 전송 문맥 키(`GA4_BASE_PARAMS`)를 뺀 나머지다.
 * - `advanceToHandover(slot)`: 「넘겨받기까지 앞당김」 이다. `webgl` 이 된 시각(없으면 null)을 낸다.
 * - `shownBy(isBucketShown, el)`: 「보임 판정」 에 「문서에 없으면 안 보임」 을 더한 것이다.
 * - `panelElement(remaining)`: 「다시 그리기」 에 넘길 같은 props 의 패널 요소다.
 * - `mulberry32(seed)`·`median(xs)`·`memoryStorage()`.
 */

import { act } from "@testing-library/react";
import { vi } from "vitest";

import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installMatchMedia } from "../../epic-20261119/support/kit";
import type { GtagCall } from "../../epic-20261119/support/kit";

/** gtag 제어 키다. 실은 값에서 뺀다. */
export const CONTROL_KEYS = ["transport_type", "event_callback", "event_timeout"] as const;
/** 공통 전송(`send()`)이 모든 이벤트에 붙이는 문맥 키다(`GA4_BASE_PARAMS`). 실은 값에서 뺀다. */
export const CONTEXT_KEYS = ["page_location", "page_referrer", "page_title"] as const;

import { canUseWebGL2Mock, loadSceneMock } from "./scene-mocks";

export { canUseWebGL2Mock, loadSceneMock };

/** 장면 대역 `fake.load` 를 부르도록 꽂는다. */
export function useScene(fake: { load: () => Promise<unknown> }): void {
  loadSceneMock.mockReset();
  loadSceneMock.mockImplementation(() => fake.load());
}

/** 대역 호출 기록과 값을 처음으로 돌린다. */
export function resetSceneMocks(): void {
  loadSceneMock.mockReset();
  loadSceneMock.mockImplementation(() => new Promise(() => {}));
  canUseWebGL2Mock.mockReset();
  canUseWebGL2Mock.mockReturnValue(false);
}

/** `navigator.onLine` 을 정한다. */
export function setOnline(value: boolean): void {
  Object.defineProperty(navigator, "onLine", { get: () => value, configurable: true });
}

/** 움직임 줄이기 문맥을 놓는다. 걷기는 `resetWidgetWorld()` 다. */
export function setReducedMotion(reduce: boolean): void {
  installMatchMedia({ reduceMotion: reduce });
}

/** 「3D 문맥」: 움직임 켬·온라인·`canUseWebGL2` 참·배정 `webgl`. 배정은 `seed` 로 넣는다(`seedRenderArm`). */
export function enter3dContext(fake: { load: () => Promise<unknown> }, seed: (arm: "webgl" | "svg_control") => void, arm: "webgl" | "svg_control" = "webgl"): void {
  setReducedMotion(false);
  setOnline(true);
  canUseWebGL2Mock.mockReset();
  canUseWebGL2Mock.mockReturnValue(true);
  useScene(fake);
  seed(arm);
}

/** 이름이 `name` 인 `event` 호출이다(차례 그대로). */
export function eventsNamed(calls: readonly GtagCall[], name: string): GtagCall[] {
  return calls.filter((call) => call.command === "event" && call.name === name);
}

/** 「렌더 열」: `omikuji_render` 의 `render` 값을 나간 차례로 낸다. */
export function renderSeq(calls: readonly GtagCall[]): unknown[] {
  return eventsNamed(calls, "omikuji_render").map((call) => call.params?.render);
}

/** 「실은 값」: 제어 키와 공통 문맥 키를 뺀 나머지다. */
export function carried(params: Record<string, unknown> | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    if ((CONTROL_KEYS as readonly string[]).includes(key) || (CONTEXT_KEYS as readonly string[]).includes(key)) continue;
    out[key] = value;
  }
  return out;
}

/** 가짜 시계를 `ms` 앞당기고 화면 갱신을 기다린다. */
export async function step(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
  await act(async () => {
    for (let i = 0; i < 4; i += 1) await Promise.resolve();
  });
}

/**
 * 「넘겨받기까지 앞당김」: `frame` 단위로 앞당기며 `renderOf()` 가 `webgl` 이 될 때까지 기다리고(최대 `limitMs`)
 * 그 뒤 `handoverMs + frame` 을 더 앞당긴다. `webgl` 이 된 시각(앞당김 시작부터 ms)을 내고 끝내 안 되면 null 이다.
 */
export async function advanceToHandover(renderOf: () => string | null, opts: { frame: number; limitMs: number; handoverMs: number }): Promise<number | null> {
  let elapsed = 0;
  let reached: number | null = renderOf() === "webgl" ? 0 : null;
  while (reached === null && elapsed < opts.limitMs) {
    await step(opts.frame);
    elapsed += opts.frame;
    if (renderOf() === "webgl") reached = elapsed;
  }
  if (reached !== null) await step(opts.handoverMs + opts.frame);
  return reached;
}

/** 테스트 계획 1절 「보임 판정」: 요소가 없으면 보이지 않는 것으로 친다. 있으면 `isBucketShown` 이다. */
export function shownBy(isShown: (el: HTMLElement) => boolean, el: Element | null): boolean {
  return el !== null && el.isConnected && isShown(el as HTMLElement);
}


/**
 * `renderPanel({ remaining })` 가 그리는 것과 같은 props 의 패널 요소다. 렌더 결과의 `rerender` 에 넘겨 「다시 그리기」 를 한다.
 * 같은 형의 요소라 React 가 상태를 그대로 둔다.
 */
export async function panelElement(remaining: number): Promise<ReturnType<typeof React.createElement>> {
  const { OmikujiDrawPanel } = await import("@/components/omikuji/OmikujiDrawPanel");
  const { OMIKUJI_DRAW_COPY_KO } = await import("@/components/omikuji/copy");
  const { OMIKUJI_DRAWS_ENDPOINT } = await import("@/server/omikuji/handle-draw");
  return React.createElement(OmikujiDrawPanel, { remaining, lastResultPath: null, copy: OMIKUJI_DRAW_COPY_KO, endpoint: OMIKUJI_DRAWS_ENDPOINT });
}

/** 시드 난수 mulberry32 다. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 정렬해 가운데 값이다. 짝수 개면 가운데 둘의 평균이다. */
export function median(xs: readonly number[]): number {
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return Number.NaN;
  return sorted.length % 2 === 1 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2;
}

/** 「새 저장소」: `Map` 기반 `Storage` 구현이다. */
export function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => (map.has(key) ? (map.get(key) as string) : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
  };
}
