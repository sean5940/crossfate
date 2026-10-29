/**
 * Key 와 문구를 시험 본문보다 먼저 정본과 맞춰 보는 도우미다.
 *
 * - `expectKeysEqualRegistry(pairs)`: 각 쌍의 `actual`(`fcKey(screen, element)` 결과)이 `registry`(UX Key 레지스트리의 `uxkey:` 를 뗀 값)와
 *   같은지 본다. `registry` 에 `uxkey:` 머리가 붙어 있으면 떼고 견준다. 다른 쌍이 하나라도 있으면 어느 쌍인지 적어 던진다.
 * - `expectMessagesEqual(actual, canonical)`: 구현의 한국어 메시지 상수가 UXDR·화면 명세의 정본 문구와 글자 그대로 같은지 본다.
 *   칸 이름이 다르거나 문구가 한 글자라도 다르면 던진다.
 *
 * 시험 파일은 Key 쌍 상수 줄과 파일 머리 주석에 `uxkey:<값>` 과 `UXDR-000N` 을 그대로 적고 `it` 맨 앞에서 이 둘을 부른다.
 * 어긋난 문구가 구현 task 에서 처음 드러나지 않고 이 대조에서 먼저 잡히게 하려는 것이다.
 */

import { expect } from "vitest";

export interface KeyPair {
  actual: string;
  registry: string;
}

const REGISTRY_PREFIX = "uxkey:";

export function expectKeysEqualRegistry(pairs: readonly KeyPair[]): void {
  const mismatched = pairs
    .map((pair) => ({ actual: pair.actual, registry: pair.registry.startsWith(REGISTRY_PREFIX) ? pair.registry.slice(REGISTRY_PREFIX.length) : pair.registry }))
    .filter((pair) => pair.actual !== pair.registry);
  const detail = mismatched.map((pair) => `${pair.actual} / ${pair.registry}`).join(", ");
  expect(mismatched, `fcKey 결과가 레지스트리 Key 와 다른 쌍: ${detail}`).toEqual([]);
}

export function expectMessagesEqual(actual: Readonly<Record<string, string>>, canonical: Readonly<Record<string, string>>): void {
  expect({ ...actual }, "메시지 상수가 정본 문구와 다름").toEqual({ ...canonical });
}
