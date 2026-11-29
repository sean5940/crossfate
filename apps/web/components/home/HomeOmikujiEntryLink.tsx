"use client";

/**
 * 첫 화면 오늘의 운세 입구 링크다 (ADR-0055 6절).
 *
 * TASK-0a 판: 스텁이라 누름 처리 없이 링크만 그린다. 어디서도 그리지 않는다.
 * TASK-1 이 왼쪽 단추·수정 키 없는 누름에서 `omikuji_entry_click` 을 보낸 뒤 이동하게 채운다.
 */
import type { JSX, ReactNode } from "react";

import { HOME_OMIKUJI_ENTRY_UX_KEYS } from "./omikuji-entry";

export interface HomeOmikujiEntryLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export function HomeOmikujiEntryLink(props: HomeOmikujiEntryLinkProps): JSX.Element {
  return (
    <a href={props.href} data-ux-key={HOME_OMIKUJI_ENTRY_UX_KEYS.link} className={props.className}>
      {props.children}
    </a>
  );
}
