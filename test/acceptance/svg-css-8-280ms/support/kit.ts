/**
 * svg-css-8-280ms 인수 시험(jsdom)이 함께 쓰는 독립 상수와 도우미다. jsdom 시험에서만 부른다.
 * 앞 증분 도우미(`test/acceptance/epic-20261119/support/kit.ts` 와 그것이 다시 내보내는 i3~i5 도우미)를 import 로만 쓰고 고치지 않는다.
 *
 * 상수는 테스트 계획 1절 「Key 표기」·「시간표」 를 옮긴 독립 값이다. 구현 상수(`STAGE_MOTION`·`PAPER_UNFOLD`·`ux-key.ts`)를 import 해 견주지 않는다.
 *
 * 이 파일이 더하는 것:
 * - `visible(el)`: 테스트 계획 1절 「보임 판정」 이다.
 * - `animOn(calls, el)`: `stubAnimate()` 기록 가운데 `el`(또는 그 자손)에 걸린 호출이다.
 * - `tick(ms)`: 가짜 시계를 `ms` 만큼 한 번에 앞당기고 마이크로태스크를 비운다. 한 프레임 단위로 볼 때 쓴다.
 * - `openDrawWorld(kind)`: 센서 문맥·이동 기록·화면 진입 관찰자·가짜 시계·시험 세계·가짜 서버·첫 발급 시각 기록을 한꺼번에 놓는다.
 * - `confirmShake(root)`·`confirmHold(root, clock)`: 「흔들어 뽑기」·「꾹 눌러 뽑기」 로 확정하고 확정 시각 `t0` 를 낸다.
 * - `routeOnce()`: 이동 대역이 정확히 한 번 불렸을 때 그 결과 경로를 낸다(「결과 화면 이어 그리기」 의 `R`).
 * - `translateYOf(keyframe)`: 키프레임 `transform` 의 `translateY(<n>px)` n 이다(없으면 0). `stickPullPhases` 를 import 하지 않고 따로 읽는다.
 * - `legacyResultWorld(token, route)`: 같은 토큰·결과 경로에 옛 원통 기록(대운)만 있는 시험 세계다.
 * - `readSlipResult(...)`: 방금 뽑은 쪽지의 결과 화면을 그려 판·겹·보임·`animate` 증가를 읽는다. 기대값은 `SLIP_AT_ONCE` 다.
 *
 * 새 뽑기의 결과는 펼침 없는 쪽지 화면이고 펼치는 화선지 판은 옛 기록에만 남았다(ADR-0069 2.6).
 * 그래서 펼침 단언은 옛 기록으로 보고 새 쪽지는 처음부터 다 보이는지를 따로 본다.
 */

import { act, cleanup } from "@testing-library/react";
import { expect, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import type { AnimateCall } from "@/test-support/omikuji";

import { T0 } from "../../epic-20261119/support/constants";
import {
  captureT0,
  fakeServer,
  feedShake,
  flush,
  flushMount,
  holdUntilIssued,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  makeWorld,
  one,
  press,
  renderResult,
  replaceSpy,
  resultTargetOf,
  seed,
  useFakeClock,
  type FakeServer,
  type OmikujiTestWorld,
} from "../../epic-20261119/support/kit";

/** 앞 증분 Key(ux/keys.md, 앞 에픽)와 이 에픽 새 Key(keys.md 2절)를 글자째 둔다. */
export const BUCKET = "ux.epic_20261119_i2.01.bucket";
export const STICK = "ux.epic_20261119_i2.01.pulled_stick";
export const HOLD = "ux.epic_20261119_i2.01.hold_draw";
export const SHAKE_START = "ux.epic_20261119_i2.01.shake_start";
export const ART = "ux.epic_20261119_i2.02.result_art";
export const GRADE = "ux.epic_20261119_i2.02.grade_name";
export const READING = "ux.epic_20261119_i2.02.reading";
export const SAVE = "ux.epic_20261119_i2.02.save_image";
export const SHARE = "ux.epic_20261119_i2.02.share_button";
export const FOLD2 = "ux.svg_css_8_280ms.02.fold_second";
export const FOLD3 = "ux.svg_css_8_280ms.02.fold_third";

/** 시간표(DESIGN.md motion·UXDR-0052 값을 옮긴 독립 상수, 테스트 계획 1절). */
export const TILT_MIN = 3;
export const TILT_MAX = 14;
export const MIN_SHAKE = 2 * 280;
export const PULL_FULL = 660 + 160;
export const REDUCED_HOLD = 700;
export const FOLD = 240;
export const UNFOLD = 480;
export const FRAME = 16;
export const PLANNED = 560 + 820 + 480;
export const BUDGET = 2380;
export const HOLD_MS = 1500;
export const SETTLE = 5000;

/** 결과 경로 꼴이다. `resultTargetOf` 가 읽는다. */
export type Route = NonNullable<ReturnType<typeof resultTargetOf>>;

/** 테스트 계획 1절 「보임 판정」: 문서에 있고 자신과 조상에 숨김 표지가 하나도 없다. */
export function visible(el: Element | null): boolean {
  if (el === null || !el.isConnected) return false;
  for (let node: Element | null = el; node !== null; node = node.parentElement) {
    if (node.hasAttribute("hidden")) return false;
    if (node.getAttribute("aria-hidden") === "true") return false;
    const style = (node as HTMLElement).style;
    if (style !== undefined) {
      if (style.display === "none") return false;
      if (style.visibility === "hidden") return false;
      if (style.opacity !== "" && Number(style.opacity) === 0) return false;
    }
  }
  return true;
}

/** `root` 안 `key` 요소 수다. */
export function countKey(root: ParentNode, key: string): number {
  return root.querySelectorAll(`[data-ux-key="${key}"]`).length;
}

/** `root` 안 첫 `key` 요소다. 없으면 null 이다. */
export function firstKey(root: ParentNode, key: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

/** `stubAnimate()` 기록 가운데 `el` 자신이나 그 자손에 걸린 호출이다. */
export function animOn(calls: readonly AnimateCall[], el: Element | null): AnimateCall[] {
  if (el === null) return [];
  return calls.filter((call) => call.el === el || el.contains(call.el));
}

/** 키프레임 `transform` 의 `translateY(<n>px)` 에서 n 을 낸다. 없으면 0 이다. */
export function translateYOf(keyframe: Keyframe): number {
  const transform = typeof keyframe.transform === "string" ? keyframe.transform : "";
  const match = /translateY\(\s*(-?\d+(?:\.\d+)?)px\s*\)/.exec(transform);
  return match?.[1] === undefined ? 0 : Number(match[1]);
}

/** 가짜 시계를 `ms` 만큼 한 번에 앞당기고 화면 갱신을 기다린다. */
export async function tick(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
  await flushMount();
}

/** 가짜 시계를 `FRAME` 단위로 앞당기며 `done()` 이 참이 되는 첫 시각을 낸다. `limitMs` 를 넘기면 null 이다. */
export async function frameUntil(done: () => boolean, limitMs: number): Promise<number | null> {
  const start = Date.now();
  while (Date.now() - start <= limitMs) {
    if (done()) return Date.now();
    await tick(FRAME);
  }
  return done() ? Date.now() : null;
}

export type SensorKind = "available-android" | "denied-ios" | "unavailable";

export interface DrawWorld {
  world: OmikujiTestWorld;
  server: FakeServer;
  clock: ReturnType<typeof captureT0>;
}

/**
 * 뽑기 한 번에 드는 문맥을 놓는다. 센서 문맥(`unavailable` 은 생성자 없음), 이동 기록, 화면 진입 관찰자, 가짜 시계,
 * 「시험 세계」(memory, 시각 `T0`), 즉시 답하는 가짜 서버, 첫 발급 시각 기록 순서다. 걷기는 `resetWidgetWorld()` 가 한다.
 */
export function openDrawWorld(kind: SensorKind, opts: { random?: Parameters<typeof fakeServer>[0]["random"] } = {}): DrawWorld {
  installMotion(kind === "unavailable" ? "none" : kind);
  installNavigation();
  installIntersectionObserver();
  // 가짜 시계는 T0 에서 설치한다. fake-timers 는 rAF 를 설치 시각 기준 16ms 격자에 맞추는데, 실제 시각에 설치한 뒤
  // setSystemTime(T0) 로 시계를 과거로 돌리면 (now - start) 가 음수라 다음 프레임이 16~31ms 뒤로 밀렸다.
  // 그 밀림이 실제 시각의 ms 값에 따라 달라 「한 프레임 뒤」 를 보는 TC-003 이 실행마다 갈렸다(2026-12-14 CIC-0002).
  useFakeClock();
  vi.useFakeTimers({ now: T0, toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  const world = makeWorld("memory", T0);
  const server = fakeServer(opts.random === undefined ? { world } : { world, random: opts.random });
  const clock = captureT0();
  return { world, server, clock };
}

/** 「흔들어 뽑기」: `SHAKE_START` 를 누르고 게이지를 채운다. 확정 시각 `t0` 를 낸다. */
export async function confirmShake(root: HTMLElement, clock: DrawWorld["clock"]): Promise<number> {
  await press(one(root, SHAKE_START, "흔들기 시작 버튼"));
  feedShake(2 * SHAKE_TARGET_BASE);
  await flush(2);
  return clock.t0();
}

/** 「꾹 눌러 뽑기」: `HOLD` 를 눌러 발급 요청이 나갈 때까지 시계를 옮기고 뗀다. 확정 시각 `t0` 를 낸다. */
export async function confirmHold(root: HTMLElement, clock: DrawWorld["clock"]): Promise<number> {
  // 앞의 `HOLD_MS - 150` 은 한 번에 옮기고 이후는 1ms 씩 옮겨 요청이 나가는 순간을 잰다(독립 상수 기준).
  const t0 = await holdUntilIssued(one(root, HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_MS - 150);
  await flushMount();
  return t0;
}

/** 이동 대역이 정확히 한 번 불렸을 때 그 결과 경로를 낸다. 아니면 단언 실패로 멈춘다. */
export function routeOnce(label: string): Route {
  expect(replaceSpy.mock.calls.length, `${label} 이동 대역 호출 수`).toBe(1);
  const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
  expect(target, `${label} 이동한 결과 경로 꼴`).not.toBeNull();
  return target as Route;
}

/** 새 쪽지 결과의 항목 목록 Key 다. */
export const SLIP_ITEMS = "ux.epic_20261220.02.item_list";
/** 새 발급 표시 저장 키(ADR-0056 6절 `FRESH_UNFOLD_KEY`). */
export const FRESH_KEY = "omikuji:unfold";

/** 같은 토큰·결과 경로에 옛 원통 기록(대운)만 있는 세계를 만든다. 펼치는 화선지 판은 이 기록에서만 나온다. */
export async function legacyResultWorld(token: string | null, route: Route): Promise<OmikujiTestWorld> {
  if (token === null) throw new Error("뽑기 토큰이 없어 옛 기록을 심을 수 없다");
  const world = makeWorld("memory", T0);
  await seed(world, { grade: "daeun", token, kstDay: route.day, drawIndex: route.n });
  return world;
}

/** 새 쪽지 결과의 기대값이다. 판·겹·움직임이 없고 등급·항목·저장·공유가 렌더 직후부터 보인다. */
export const SLIP_AT_ONCE = { paper: null, folds: [0, 0], shown: [true, true, true, true], animated: 0 };

/**
 * 방금 뽑은 쪽지의 결과 화면을 그려 렌더 직후를 읽고 펼침 시간이 지날 때까지 늘어난 `animate` 호출을 센다.
 * 앞서 그린 옛 판이 새 발급 표시를 썼으므로 `fresh`(이동 직후 읽어 둔 값)를 되돌려 놓고 그린다.
 */
export async function readSlipResult(world: OmikujiTestWorld, token: string | null, route: Route, calls: readonly AnimateCall[], fresh: string | null): Promise<object> {
  cleanup();
  if (fresh !== null) window.sessionStorage.setItem(FRESH_KEY, fresh);
  const before = calls.length;
  await renderResult(world, token, route);
  await flushMount();
  const atMount = {
    paper: firstKey(document, ART)?.getAttribute("data-paper") ?? null,
    folds: [countKey(document, FOLD2), countKey(document, FOLD3)],
    shown: [GRADE, SLIP_ITEMS, SAVE, SHARE].map((key) => visible(firstKey(document, key))),
  };
  await tick(UNFOLD + 2 * FRAME);
  return { ...atMount, animated: calls.length - before };
}

/** 패널 렌더를 언마운트한다. 같은 문서·같은 `sessionStorage` 는 그대로 둔다. */
export function unmountPanel(): void {
  cleanup();
}
