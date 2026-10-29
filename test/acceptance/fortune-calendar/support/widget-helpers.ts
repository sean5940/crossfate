/**
 * 운세 달력 위젯 인수 시험(jsdom)이 함께 쓰는 작은 도우미다. TASK-0d 의 shared.ts 는 고치지 않고 여기서 더한다.
 *
 * - `registryKeyOf(screen, element)`: 레지스트리 Key(`ux.fortune_calendar.<NN>.<element>`)를 글자 그대로 만든다. `fcKey` 를 거치지 않는다.
 *   요소 찾기는 이 값으로 한다. 구현의 `fcKey` 가 정본과 같은지는 시험이 `expectKeysEqualRegistry` 로 먼저 대조한다.
 * - `keyPairOf(screen, element, registry)`: `expectKeysEqualRegistry` 에 넘길 쌍이다. `registry` 에는 `uxkey:` 머리가 붙은 값을 그대로 적는다.
 * - `keyedFc(root, screen, element)`, `keyedFcAll(root, screen, element)`: 그 Key 의 요소 하나(없으면 null)와 문서 순서 전부다.
 * - `follows(earlier, later)`: 문서 순서에서 `later` 가 `earlier` 보다 뒤면 참이다.
 * - `tick(ms)`: 실제 시계로 잠깐 기다린다. 자동 재전송이 없음을 보려고 응답이 끝난 뒤 한 번 쉰다.
 * - `ownedCookie(resultIds)`: 그 결과들의 소유 쿠키를 가진 세션을 골라 두고 Cookie 헤더 값을 낸다. 세션은 시험 파일의 afterEach 가 되돌린다.
 *
 * apps/web 의 런타임 import 는 `fcKey` 하나다. 나머지 apps/web 타입은 `import type` 으로만 가져온다.
 */

import { fcKey } from "@/components/fortune-calendar/ux-key";
import type { FortuneCalendarScreen } from "@/components/fortune-calendar/ux-key";

import type { KeyPair } from "../../../../integration_test/acceptance/fortune-calendar/support/key-check";
import { cookieHeaderOf, sessionP, useSession } from "../../../../integration_test/acceptance/open-to-unlock/support/sessions";

export function registryKeyOf(screen: FortuneCalendarScreen, element: string): string {
  return `ux.fortune_calendar.${screen}.${element}`;
}

export function keyPairOf(screen: FortuneCalendarScreen, element: string, registry: string): KeyPair {
  return { actual: fcKey(screen, element), registry };
}

export function keyedFc<T extends Element = HTMLElement>(root: ParentNode, screen: FortuneCalendarScreen, element: string): T | null {
  return root.querySelector<T>(`[data-ux-key="${registryKeyOf(screen, element)}"]`);
}

export function keyedFcAll<T extends Element = HTMLElement>(root: ParentNode, screen: FortuneCalendarScreen, element: string): T[] {
  return Array.from(root.querySelectorAll<T>(`[data-ux-key="${registryKeyOf(screen, element)}"]`));
}

export function follows(earlier: Node, later: Node): boolean {
  return (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

export function tick(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function ownedCookie(resultIds: readonly string[]): string | undefined {
  const session = sessionP(resultIds);
  useSession(session);
  return cookieHeaderOf(session) ?? undefined;
}
