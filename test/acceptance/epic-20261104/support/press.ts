/**
 * 누름·키보드 도우미다(구현 문서 A8). `@testing-library/user-event` 가 lockfile 에 없어서
 * `@testing-library/react` 가 내보내는 `fireEvent`(`@testing-library/dom` 의 것을 `act` 로 감싼 것)로 흉내 낸다.
 * 처리기가 상태를 바꿔도 그려질 때까지 기다리도록 `act` 안에서 누른다.
 *
 * - `press`: 요소를 클릭한다.
 * - `pressEnter`·`pressSpace`: 앞 에픽 `pressKey` 에 맡긴다. Enter 는 keydown, click, keyup 순이고 Space 는 keydown, keyup, click 순이다.
 *   keydown 이 막히면 click 이 따라오지 않고 비활성 단추에도 click 이 따라오지 않는다.
 * - `focusOn`: 요소에 포커스를 둔다.
 * - `pressTab`·`tabStops`: 앞 에픽의 Tab 이동 흉내를 다시 내보낸다.
 * 실제 브라우저의 활성화는 이 흉내가 증명하지 못한다. 단추이고 Tab 순서에 드는 것까지만 본다.
 */

import { act, fireEvent } from "@testing-library/react";

import { pressKey } from "../../epic-20261102/support/keyboard";

export { pressTab, tabStops } from "../../epic-20261102/support/keyboard";

/** 요소를 클릭한다. */
export function press(element: Element): void {
  act(() => {
    fireEvent.click(element);
  });
}

/** 요소에 Enter 를 누른다. */
export function pressEnter(element: Element): void {
  pressKey(element, "Enter");
}

/** 요소에 Space 를 누른다. */
export function pressSpace(element: Element): void {
  pressKey(element, " ");
}

/** 요소에 포커스를 둔다. */
export function focusOn(element: HTMLElement): void {
  act(() => {
    element.focus();
  });
}
