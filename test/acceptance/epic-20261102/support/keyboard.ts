/**
 * 키보드 조작 도우미다 (impl-plan A4). `@testing-library/user-event` 가 lockfile 에 없어서 Tab 이동·Enter·Space 를 직접 흉내 낸다.
 *
 * jsdom 은 키를 눌러도 포커스를 옮기거나 단추를 누르지 않는다. 그래서 브라우저가 기본으로 하는 일을 여기서 대신한다.
 * - Tab: 탭으로 닿는 요소를 문서 순서로 모아 지금 포커스 다음 것에 `focus()` 한다. `tabindex` 양수 순서는 다루지 않는다.
 * - Enter: `keydown` 을 보내고 막히지 않았으면 단추·링크를 `click()` 한다.
 * - Space: `keydown` 과 `keyup` 을 보내고 막히지 않았으면 단추를 `click()` 한다. 브라우저처럼 누름은 `keyup` 에서 일어난다.
 * 실제 브라우저의 활성화는 이 흉내가 증명하지 못한다. 단추이고 Tab 순서에 드는 것까지만 본다.
 */

import { act, fireEvent } from "@testing-library/react";

/** 처리기가 상태를 바꿔도 그려질 때까지 기다리도록 `act` 안에서 누른다. */
function click(element: Element): void {
  act(() => {
    (element as HTMLElement).click();
  });
}

const FOCUSABLE = "a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]";

function isTabStop(element: Element): element is HTMLElement {
  if (!(element instanceof HTMLElement)) return false;
  if (!element.matches(FOCUSABLE)) return false;
  if (element.closest("[hidden]") !== null) return false;
  if ((element as HTMLButtonElement).disabled === true) return false;
  const tabindex = element.getAttribute("tabindex");
  return tabindex === null || Number(tabindex) >= 0;
}

/** 문서 순서로 Tab 이 멈추는 요소 목록이다. `hidden` 안과 `disabled` 와 `tabindex` 음수는 뺀다. */
export function tabStops(root: ParentNode = document): HTMLElement[] {
  return Array.from(root.querySelectorAll("*")).filter(isTabStop);
}

/** Tab 을 한 번 누른다. 포커스가 간 요소를 돌려주고 갈 곳이 없으면 null 이다. 끝에서는 처음으로 돈다. */
export function pressTab(options: { shift?: boolean } = {}): HTMLElement | null {
  const stops = tabStops();
  if (stops.length === 0) return null;
  const from = document.activeElement === null ? -1 : stops.indexOf(document.activeElement as HTMLElement);
  let next: HTMLElement | undefined;
  if (options.shift === true) next = from <= 0 ? stops[stops.length - 1] : stops[from - 1];
  else next = from < 0 || from === stops.length - 1 ? stops[0] : stops[from + 1];
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", code: "Tab", shiftKey: options.shift === true });
  next?.focus();
  return next ?? null;
}

function activates(element: Element, key: "Enter" | " "): boolean {
  if (element instanceof HTMLButtonElement) return !element.disabled;
  if (element instanceof HTMLAnchorElement) return key === "Enter" && element.hasAttribute("href");
  return false;
}

/** 요소에 Enter 나 Space 를 누른다. 단추·링크가 막히지 않았으면 브라우저처럼 `click()` 이 따라온다. */
export function pressKey(element: Element, key: "Enter" | " "): void {
  const code = key === "Enter" ? "Enter" : "Space";
  const notPrevented = fireEvent.keyDown(element, { key, code });
  if (key === "Enter") {
    if (notPrevented && activates(element, key)) click(element);
    fireEvent.keyUp(element, { key, code });
    return;
  }
  const keyUpNotPrevented = fireEvent.keyUp(element, { key, code });
  if (notPrevented && keyUpNotPrevented && activates(element, key)) click(element);
}
