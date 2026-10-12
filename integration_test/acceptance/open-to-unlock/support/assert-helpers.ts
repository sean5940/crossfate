/**
 * 스텁 위에서도 assertion 실패로 끝나게 하는 공용 단언 도우미다.
 *
 * 스텁은 예외를 던지거나 null 을 돌려준다. 그대로 두면 TypeError 나 스텁이 던진 예외가 실패 사유로 나와서
 * 어느 단언이 막았는지 알 수 없다. 던질 수 있는 호출은 `settle` 로 감싸 값으로 비교한다.
 * null 이 아니어야 읽을 수 있는 값은 `found`·`snap` 이 먼저 단언한다.
 * `peek` 은 단언 없이 실행 전 기록을 복제해 두는 용도다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { expect } from "vitest";

import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

export type Settled<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** 반환은 `{ ok: true, value }` 로 던짐은 `{ ok: false, error }` 로 감싼다. 비교는 `expect(r.ok, 사유).toBe(true)` 로 시작한다. */
export async function settle<T>(fn: () => T | Promise<T>): Promise<Settled<T>> {
  try {
    return { ok: true, value: await fn() };
  } catch (error) {
    return { ok: false, error };
  }
}

/** `이름: 메시지` 로 쓴다. redirect·notFound 가 던지는 Next 제어 흐름 예외는 `digest` 를 뒤에 붙인다. */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const { digest } = error as Error & { digest?: unknown };
  const text = `${error.name}: ${error.message}`;
  return typeof digest === "string" ? `${text} (digest: ${digest})` : text;
}

/** null·undefined 이면 assertion 실패를 내고 아니면 값을 그대로 돌려준다. */
export function found<T>(value: T | null | undefined, what: string): T {
  expect(value ?? null, what).not.toBeNull();
  return value as T;
}

/** 단언 없이 `snapshot` 을 복제해 돌려준다. 기록이 없으면 null 이다. 실행 전 기록을 두었다가 `toEqual` 로 견줄 때 쓴다. */
export function peek(store: MemoryPurchaseStore, id: string): PurchaseRecord | null {
  const record = store.snapshot(id);
  return record === null ? null : structuredClone(record);
}

/** 구매 기록이 있다고 단언하고 돌려준다. 스텁의 `snapshot` 은 null 이라 이 단언이 먼저 실패한다. */
export function snap(store: MemoryPurchaseStore, id: string): PurchaseRecord {
  return found(store.snapshot(id), `구매 기록 ${id}`);
}

/** 줄이 하나 이상 있다고 단언한 뒤 마지막 줄을 JSON 으로 읽는다. 읽지 못하면 assertion 실패다. */
export function jsonLine(lines: readonly string[]): unknown {
  expect(lines.length, "출력 줄이 하나 이상 있어야 한다").toBeGreaterThan(0);
  const last = lines[lines.length - 1] ?? "";
  let parsed: unknown;
  let parseError: unknown = null;
  try {
    parsed = JSON.parse(last);
  } catch (error) {
    parseError = error;
  }
  expect(parseError, `마지막 줄이 JSON 이어야 한다: ${last}`).toBeNull();
  return parsed;
}
