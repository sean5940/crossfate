/**
 * 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 모음이다.
 *
 * TASK-0d 가 둔 shared.ts 는 고치지 않고 여기서 다시 내보낸다. 거기에 던짐을 값으로 바꾸는 단언 도우미와
 * UX Key·문구 레지스트리를 더해, 시험 파일이 import 한 줄로 필요한 것을 모두 받게 한다.
 * UXDR-0003·0004 문구 상수와 대조 함수(ux-copy), 궁합 유료 항목 이름표 가드와 금지 목록(paid-guard)도 여기서 받는다.
 * `data-ux-key` 로 요소를 찾는 작은 도우미도 함께 둔다. 못 찾으면 null 이라 시험은 `found` 로 먼저 단언한다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { OpenStepElement, OpenStepScreen } from "@/components/open-step/ux-key";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { registryKey } from "../../../../integration_test/acceptance/open-to-unlock/support/ux-registry";

export * from "./shared";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/paid-guard";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/ux-copy";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/ux-registry";

/** 상품이 어느 화면 번호를 쓰는지다. brief.md 5.1~5.2 에서 옮겼고 구현의 `screenOf` 와 견주지 않고 독립으로 둔다. */
export const SCREEN_OF_PRODUCT: Record<PremiumProduct, OpenStepScreen> = {
  "luck-deep": "01",
  "match-deep": "02",
};

/** `data-ux-key` 가 레지스트리 Key 인 요소 하나다. 없으면 null 이다. */
export function keyed<T extends Element = Element>(root: ParentNode, screen: OpenStepScreen, element: OpenStepElement): T | null {
  return root.querySelector<T>(`[data-ux-key="${registryKey(screen, element)}"]`);
}

/** `data-ux-key` 가 레지스트리 Key 인 요소 전부다. 문서 순서이고 없으면 빈 배열이다. */
export function keyedAll<T extends Element = Element>(root: ParentNode, screen: OpenStepScreen, element: OpenStepElement): T[] {
  return Array.from(root.querySelectorAll<T>(`[data-ux-key="${registryKey(screen, element)}"]`));
}

/** 요소마다 텍스트를 뽑는다. 문서 순서를 그대로 둔다. */
export function textsOf(elements: readonly Element[]): string[] {
  return elements.map((element) => element.textContent ?? "");
}

/** 문서 순서에서 `later` 가 `earlier` 보다 뒤에 오면 참이다. */
export function follows(earlier: Node, later: Node): boolean {
  return (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}
