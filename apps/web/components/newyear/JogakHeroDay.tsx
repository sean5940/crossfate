import type { ReactNode } from "react";

/** 밝은 판의 조각보 머리 판 자리다(ADR-0077 6절). 가운데 조각에 `children` 을 놓는다. */
export function JogakHeroDay(props: {
  width: number;
  height: number;
  sidePiece: 44 | 64;
  children: ReactNode;
  className?: string;
}) {
  return <div>{props.children}</div>;
}
