/**
 * `task3-burn-ui.test.tsx`(TC-009·010·011)만 쓰는 jsdom 도우미다. node 시험에서는 부르지 않는다.
 *
 * - `allByKey`·`one`·`textOf`: `[data-ux-key]` 로 요소를 찾는다. `one` 은 개수 1 을 단언한 뒤 요소를 돌려준다.
 *   요소가 없으면 누르기 전에 `TypeError` 가 나지 않고 단언 실패로 멈춘다.
 * - `flush`·`press`·`advanceMs`: 가짜 타이머 아래에서 마이크로태스크와 `fetch` 뒤 갱신이 가라앉게 한다.
 *   `advanceMs` 는 250ms 씩 나눠 앞당기고 그때마다 `flush` 한다. 타이머 뒤에 `fetch` 가 이어지는 확인 대기가 다음 타이머 전에 끝나게 하려는 것이다.
 * - `installScrollIntoView`: jsdom 에 없는 `Element.prototype.scrollIntoView` 대역이다. 연출이 시작될 때 화선지 판으로 스크롤하므로 놓아 둔다.
 * - `revealAround`: `TrackOnFirstView` 가 묶음 자신이나 그 바깥 감싼 요소를 관찰해도 닿도록 관련된 요소마다 `reveal` 을 보낸다.
 * - `watchGa4Fetch`: GA4 주소로 가는 `fetch` 를 세는 얇은 감싸개다. 에픽 20261102 의 요청 세기(`installRequestCounters`)는 `fetch` 전체를 덮어쓴다.
 *   그러면 가짜 서버로 가야 할 불태우기 요청이 닿지 않으므로 가짜 서버를 놓은 뒤에 이것을 얹는다.
 *
 * 놓은 대역은 `resetBrowserDoubles()`(`resetWidgetWorld()` 가 부른다)가 걷는다.
 */

import { act, fireEvent } from "@testing-library/react";
import { expect, vi } from "vitest";

import { replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";

import { norm } from "./helpers";

export function allByKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** `key` 요소가 정확히 하나라고 단언하고 그 요소를 돌려준다. */
export function one(root: ParentNode, key: string, label: string): Element {
  const list = allByKey(root, key);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 요소 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
export function textOf(el: Element | null | undefined): string {
  return norm(el?.textContent ?? "");
}

/** 첫 요소의 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
export function textByKey(root: ParentNode, key: string): string {
  return textOf(allByKey(root, key)[0]);
}

/** 마이크로태스크와 실제 매크로태스크 한 바퀴를 몇 번 돌린다. 가짜 타이머가 켜져 있으면 0ms 타이머도 함께 돌린다. 시각은 앞당기지 않는다. */
export async function flush(rounds = 6): Promise<void> {
  await act(async () => {
    for (let i = 0; i < rounds; i += 1) {
      for (let j = 0; j < 8; j += 1) await Promise.resolve();
      if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(0);
      await new Promise<void>((resolve) => setImmediate(resolve));
    }
  });
}

/** 요소를 누르고 거기서 시작한 비동기 갱신이 가라앉을 때까지 기다린다. */
export async function press(el: Element): Promise<void> {
  act(() => {
    fireEvent.click(el);
  });
  await flush();
}

/** 가짜 타이머를 `ms` 만큼 앞당긴다. 250ms 씩 나누고 그때마다 `flush` 한다. */
export async function advanceMs(ms: number): Promise<void> {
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

export interface ScrollIntoViewDouble {
  /** `scrollIntoView` 를 받은 요소와 인자를 받은 차례로 쌓는다. */
  calls: Array<{ target: Element; arg: unknown }>;
}

/** jsdom 에 없는 `scrollIntoView` 를 기록 함수로 놓는다. */
export function installScrollIntoView(): ScrollIntoViewDouble {
  const calls: ScrollIntoViewDouble["calls"] = [];
  const undo = replaceProperty(Element.prototype, "scrollIntoView", function scrollIntoView(this: Element, arg?: unknown) {
    calls.push({ target: this, arg });
  });
  trackRestore(undo);
  return { calls };
}

/** `root` 자신과 `root` 안과 `root` 를 감싼 요소 가운데 관찰 중인 요소마다 `reveal` 을 보낸다. */
export function revealAround(observed: readonly Element[], root: Element, ratio: number, reveal: (el: Element, ratio: number) => void): void {
  const targets = observed.filter((el) => el === root || root.contains(el) || el.contains(root));
  for (const el of new Set(targets)) reveal(el, ratio);
}

const GA4_HOSTS = ["googletagmanager.com", "google-analytics.com", "analytics.google.com"] as const;

function urlOf(arg: unknown): string {
  if (typeof arg === "string") return arg;
  if (arg instanceof URL) return arg.href;
  if (typeof arg === "object" && arg !== null && "url" in arg) return String((arg as { url: unknown }).url);
  return "";
}

/** 지금 `fetch` 를 감싸 GA4 주소로 가는 호출을 센다. 그 호출은 밖으로 보내지 않고 나머지는 원래 `fetch` 로 넘긴다. */
export function watchGa4Fetch(): { count(): number } {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  let count = 0;
  const undo = replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
    if (GA4_HOSTS.some((name) => urlOf(args[0]).includes(name))) {
      count += 1;
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return inner(...args);
  });
  trackRestore(undo);
  return { count: () => count };
}
