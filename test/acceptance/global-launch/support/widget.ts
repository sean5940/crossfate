/**
 * global-launch 위젯 인수 시험(jsdom)이 쓰는 도우미 모음이다.
 *
 * `shared.ts` 는 고치지 않고 여기서 다시 내보낸다. 거기에 던짐을 값으로 바꾸는 단언 도우미와 Key 상수를 더한다.
 * 결제 확인 칸은 누르기 전에 시험이 체크한다(ADR-0012 6절). 못 찾으면 null 이라 시험은 `found` 로 먼저 단언한다.
 *
 * apps/web 의 타입은 `import type` 으로 가져온다.
 */

import { fireEvent } from "@testing-library/react";

import { found } from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { OTU_KEYS } from "../../../../integration_test/acceptance/global-launch/support/keys";

export * from "./shared";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
export * from "../../../../integration_test/acceptance/global-launch/support/keys";

/** Key 로 찾은 첫 요소다. 없으면 null 이다. */
export function byKey<T extends Element = Element>(root: ParentNode, key: string): T | null {
  return root.querySelector<T>(`[data-ux-key="${key}"]`);
}

/** 결제 확인 칸을 체크한다. 칸이 없으면 assertion 실패다. */
export function checkConsent(root: ParentNode): void {
  fireEvent.click(found(byKey<HTMLInputElement>(root, OTU_KEYS.consentCheckbox), "결제 확인 칸"));
}

/** 결제 버튼을 한 번 누른다. 버튼이 없으면 assertion 실패다. */
export function pressPay(root: ParentNode): void {
  fireEvent.click(found(byKey<HTMLButtonElement>(root, OTU_KEYS.payButton), "결제 버튼"));
}
