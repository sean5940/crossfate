// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * epic-20261102 위젯 인수 시험이 쓰는 키보드 도우미가 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. 실제 화면 코드의 동작은 단언하지 않는다.
 * TASK-0a 스텁 위에서도 green 이어야 해서 문구 머리 단언은 여기서 부르지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { pressKey, pressTab, tabStops } from "./support/keyboard";
import { React } from "./support/shared";

afterEach(cleanup);

function Toggle(props: { onHidden?: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <button type="button" id="first">
        앞 단추
      </button>
      <button type="button" id="toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "접기" : "더 보기"}
      </button>
      <div id="body" hidden={!open}>
        <a href="#inside" id="inside">
          본문 링크
        </a>
      </div>
      <button type="button" id="off" disabled>
        꺼진 단추
      </button>
      <button type="button" id="skipped" tabIndex={-1}>
        건너뜀
      </button>
      <button type="button" id="last">
        뒤 단추
      </button>
      {props.onHidden === true ? <span id="plain">글</span> : null}
    </div>
  );
}

describe("env: keyboard 도우미", () => {
  it("env: keyboard Tab 은 문서 순서로 옮기고 hidden 안과 disabled 와 tabindex 음수를 건너뛰며 끝에서 처음으로 돈다", () => {
    render(<Toggle />);

    expect(tabStops().map((element) => element.id)).toEqual(["first", "toggle", "last"]);
    expect(pressTab()?.id).toBe("first");
    expect(document.activeElement?.id).toBe("first");
    expect(pressTab()?.id).toBe("toggle");
    expect(pressTab()?.id).toBe("last");
    expect(pressTab()?.id).toBe("first");
  });

  it("env: keyboard 펼치면 hidden 이 풀려 본문 링크가 Tab 순서에 들고 Shift+Tab 은 거꾸로 간다", () => {
    const { container } = render(<Toggle />);
    fireEvent.click(container.querySelector("#toggle") as HTMLButtonElement);

    expect(tabStops().map((element) => element.id)).toEqual(["first", "toggle", "inside", "last"]);
    (container.querySelector("#last") as HTMLElement).focus();
    expect(pressTab({ shift: true })?.id).toBe("inside");
    expect(pressTab({ shift: true })?.id).toBe("toggle");
  });

  it("env: keyboard Enter 는 keydown 뒤에 단추를 누르고 Space 는 keyup 뒤에 누른다", () => {
    const { container } = render(<Toggle />);
    const toggle = container.querySelector("#toggle") as HTMLButtonElement;

    pressKey(toggle, "Enter");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    pressKey(toggle, "Enter");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    pressKey(toggle, " ");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    pressKey(toggle, " ");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("env: keyboard keydown 을 막으면 누르지 않고 disabled 단추와 단추 아닌 요소도 누르지 않는다", () => {
    const { container } = render(<Toggle onHidden />);
    const toggle = container.querySelector("#toggle") as HTMLButtonElement;
    toggle.addEventListener("keydown", (event) => event.preventDefault());

    pressKey(toggle, "Enter");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    let clicks = 0;
    const off = container.querySelector("#off") as HTMLButtonElement;
    off.addEventListener("click", () => {
      clicks += 1;
    });
    pressKey(off, "Enter");
    const plain = container.querySelector("#plain") as HTMLElement;
    plain.addEventListener("click", () => {
      clicks += 1;
    });
    pressKey(plain, "Enter");
    expect(clicks).toBe(0);
  });
});
