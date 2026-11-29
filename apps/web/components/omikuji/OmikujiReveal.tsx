"use client";

/**
 * 결과 화면의 판 펼침 묶음이다 (ADR-0056 2.4·6절).
 *
 * 아직 스텁이다. Provider·Group 은 children 만 그리고 Figure 는 펼친 판(`data-paper="open"`)에 children 만 그린다.
 * 어디서도 아직 그리지 않는다. 접힌 겹·타이머·animate 호출은 뒤 task 가 채운다.
 */

import type { JSX, ReactNode } from "react";

import { uxKeyE20261119I2 } from "./ux-key";

export interface OmikujiRevealProviderProps {
  resultPath: string;
  children: ReactNode;
  storage?: Storage | null;
  matchMedia?: (q: string) => MediaQueryList;
}

export function OmikujiRevealProvider(props: OmikujiRevealProviderProps): JSX.Element {
  return <>{props.children}</>;
}

export function OmikujiPaperFigure(props: { className?: string; children: ReactNode }): JSX.Element {
  return (
    <figure data-ux-key={uxKeyE20261119I2("02", "result_art")} data-paper="open" className={props.className}>
      {props.children}
    </figure>
  );
}

export function OmikujiRevealGroup(props: { children: ReactNode }): JSX.Element {
  return <>{props.children}</>;
}
