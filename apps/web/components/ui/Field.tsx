import type { InputHTMLAttributes, JSX } from "react";

/** 이름표와 오류 줄이 붙는 입력칸의 자리다(ADR-0078 6절). 아직 아무것도 그리지 않는다. */
export function Field(
  props: { label: string; error?: string; uxKey?: string } & InputHTMLAttributes<HTMLInputElement>,
): JSX.Element {
  void props;
  return <></>;
}
