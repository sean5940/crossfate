/**
 * batch 7·8 의 궁합·결과 페이지 렌더 시험이 함께 쓰는 도우미다.
 *
 * - `prepareStores({ now, purchases })`: 기준 시각과 세 단계를 열고, 구매 저장소를 `purchases` 로 새로 만들며, 그룹·열람 기록 저장소는 빈 것으로 끼운다.
 *   같은 상품·대상·기간에 환불 안 된 행이 둘인 seed 는 저장소를 만들기 전에 던진다(purchases.ts `assertNoLiveDuplicate`).
 *   단계를 닫은 채 보려면 `released: false` 를 준다. 만든 구매 저장소를 돌려줘 시험이 중간에 행을 바꿀 수 있다.
 * - `renderMatchPage(searchParams)`·`renderResultPage(searchParams)`: 한국어 궁합 `m-fc-x`·결과 `r-x` 페이지를 `settleRender` 로 그린다.
 *   페이지가 던지면 `html` 은 빈 문자열이라 기대값 쪽 단언이 assertion 으로 떨어진다.
 * - `registryKey(raw)`: `uxkey:` 머리를 뗀 레지스트리 Key 다.
 * - `textsOfKey(html, key)`: 그 Key 요소의 글자를 문서 순서로 모은다. `textOfKey` 는 첫 요소의 글자이고 없으면 null 이다.
 * - `orderOfKeys(html, keys)`: 문서 순서의 `data-ux-key` 에서 `keys` 각각의 첫 위치를 낸다. 없으면 -1 이다.
 * - `keysInside(html, areaKey)`: 그 Key 첫 요소 안의 `data-ux-key` 를 문서 순서로 낸다. 요소가 없으면 null 이다.
 *
 * 서버 모듈 대체 `vi.mock` 줄은 시험 파일이 머리에 복사한다(module-mocks.ts 머리 주석).
 * apps/web 의 타입은 `import type` 으로만 가져오고 런타임 import 는 메모리 저장소 생성자뿐이다.
 */

import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";

import { useGroups, useNow, usePurchases, useReleased, useWeeklyViews } from "./module-mocks";
import { settleRender } from "./observe";
import type { SettledRender } from "./observe";
import { assertNoLiveDuplicate } from "./purchases";
import { uxKeysInOrder } from "./render";

export interface PrepareOptions {
  now: Date;
  purchases?: readonly PurchaseRecord[];
  released?: boolean;
}

export function prepareStores(options: PrepareOptions): MemoryPurchaseStore {
  const seed = options.purchases ?? [];
  assertNoLiveDuplicate(seed);
  const purchases = createMemoryPurchaseStore(seed);
  useNow(options.now);
  useReleased(options.released === false ? [] : ["week", "year", "group"]);
  usePurchases(purchases);
  useGroups(createMemoryGroupStore({}));
  useWeeklyViews(createMemoryWeeklyViewStore());
  return purchases;
}

export function renderMatchPage(searchParams: Record<string, string> = {}): Promise<SettledRender> {
  return settleRender("match-page", { id: "m-fc-x", searchParams });
}

export function renderResultPage(searchParams: Record<string, string> = {}): Promise<SettledRender> {
  return settleRender("result-page", { id: "r-x", searchParams });
}

export function registryKey(raw: string): string {
  return raw.startsWith("uxkey:") ? raw.slice("uxkey:".length) : raw;
}

export function textsOfKey(html: string, key: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, key).map((node) => (node.textContent ?? "").trim());
  } finally {
    close();
  }
}

export function textOfKey(html: string, key: string): string | null {
  return textsOfKey(html, key)[0] ?? null;
}

export function orderOfKeys(html: string, keys: readonly string[]): number[] {
  const order = uxKeysInOrder(html);
  return keys.map((key) => order.indexOf(key));
}

/** 그 Key 의 첫 요소 안(요소 자신은 뺀다)에 든 `data-ux-key` 를 문서 순서로 낸다. 그 Key 요소가 없으면 null 이다. */
export function keysInside(html: string, areaKey: string): string[] | null {
  const { document, close } = parseHtml(html);
  try {
    const area = findAllByKey(document, areaKey)[0];
    if (area === undefined) return null;
    return Array.from(area.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? "");
  } finally {
    close();
  }
}
