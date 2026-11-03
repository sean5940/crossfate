/**
 * 스텁이 던져도 인수 시험이 assertion 으로 떨어지게, 던짐을 값으로 받는 도우미다.
 *
 * - `settle(fn)`: 동기·비동기 함수를 불러 `{ ok: true, value }` 또는 `{ ok: false, thrown }` 을 낸다. 다시 던지지 않는다.
 * - `settleRender(name, args)`: `renderGuarded` 로 페이지를 그려 `{ html, thrown }` 을 낸다. 던지면 `html` 은 빈 문자열이고 `thrown` 에 던진 값이 든다.
 *   던지지 않으면 `thrown` 은 null 이다.
 *
 * 단언은 기대값 쪽에 건다. 예를 들어 `expect(keys).toContain(...)` 처럼 쓰면 스텁이 던지든 빈 값을 내든 `AssertionError` 로 떨어진다.
 * 기대 동작 자체가 던짐인 시험(redirect·월요일이 아닌 주)은 `thrown` 을 읽어 그 값을 단언한다.
 */

import { renderGuarded } from "./render";
import type { RenderArgs } from "./render";

export type Settled<T> = { ok: true; value: T } | { ok: false; thrown: unknown };

export async function settle<T>(fn: () => T | Promise<T>): Promise<Settled<T>> {
  try {
    return { ok: true, value: await fn() };
  } catch (thrown) {
    return { ok: false, thrown };
  }
}

export interface SettledRender {
  html: string;
  thrown: unknown;
}

export async function settleRender(name: string, args: RenderArgs): Promise<SettledRender> {
  const result = await settle(() => renderGuarded(name, args));
  return result.ok ? { html: result.value, thrown: null } : { html: "", thrown: result.thrown };
}
