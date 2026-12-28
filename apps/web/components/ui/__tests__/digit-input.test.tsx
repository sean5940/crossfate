// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { DigitInput } from "../DigitInput";

afterEach(cleanup);

const WIDE_1993 = "\uff11\uff19\uff19\uff13";

function draw(clean: (text: string) => string = (text) => text) {
  const onText = vi.fn();
  function Field() {
    const [value, setValue] = useState("");
    return (
      <DigitInput
        aria-label="해"
        maxLength={4}
        value={value}
        onText={(text) => {
          onText(text);
          setValue(clean(text));
        }}
      />
    );
  }
  render(<Field />);
  return { onText, input: screen.getByLabelText<HTMLInputElement>("해") };
}

/** 자판이 글자를 모으는 동안의 입력이다. */
const compose = (input: HTMLInputElement, value: string) => fireEvent.input(input, { target: { value }, isComposing: true });

it("숫자 자판을 띄우고 붙여 넣은 전각 숫자를 보통 숫자로 바꾼다", () => {
  const { input, onText } = draw();
  expect([input.type, input.inputMode, input.maxLength]).toEqual(["text", "numeric", 4]);
  fireEvent.change(input, { target: { value: WIDE_1993 } });
  expect(input.value).toBe("1993");
  expect(onText.mock.calls).toEqual([["1993"]]);
});

it("자판이 글자를 모으는 동안에는 친 그대로 두고 끝나면 한 번 바꾼다", () => {
  const { input, onText } = draw((text) => text.replace(/\D/g, ""));
  fireEvent.compositionStart(input);
  for (let length = 1; length <= WIDE_1993.length; length += 1) {
    compose(input, WIDE_1993.slice(0, length));
    expect(input.value).toBe(WIDE_1993.slice(0, length));
  }
  expect(onText).not.toHaveBeenCalled();
  fireEvent.compositionEnd(input);
  expect(input.value).toBe("1993");
  expect(onText.mock.calls).toEqual([["1993"]]);
});

it("다 모은 뒤에 고치거나 지우면 새 값을 따른다", () => {
  const { input } = draw();
  fireEvent.compositionStart(input);
  compose(input, "\uff11");
  fireEvent.compositionEnd(input);
  fireEvent.change(input, { target: { value: "19" } });
  expect(input.value).toBe("19");
  fireEvent.change(input, { target: { value: "" } });
  expect(input.value).toBe("");
});
