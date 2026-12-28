"use client";

import { useState, type ComponentProps, type JSX } from "react";

import { plainDigits } from "@/lib/plain-digits";

type Props = Omit<ComponentProps<"input">, "value" | "onChange" | "onCompositionEnd"> & {
  value: string;
  onText: (text: string) => void;
};

/**
 * 숫자를 치는 칸이다. 일본어 자판으로 친 전각 숫자를 보통 숫자로 바꿔 넘긴다.
 * 자판이 글자를 모으는 동안에는 친 그대로 보인다. 그때 값을 바꾸면 모으던 글자가 끊기거나 겹친다.
 */
export function DigitInput({ value, onText, ...rest }: Props): JSX.Element {
  const [composing, setComposing] = useState<string | null>(null);

  function settle(text: string) {
    setComposing(null);
    onText(plainDigits(text));
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      {...rest}
      value={composing ?? value}
      onChange={(event) => {
        if ((event.nativeEvent as InputEvent).isComposing) setComposing(event.target.value);
        else settle(event.target.value);
      }}
      onCompositionEnd={(event) => settle(event.currentTarget.value)}
    />
  );
}
