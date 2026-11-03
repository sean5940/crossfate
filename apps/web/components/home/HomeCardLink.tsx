"use client";

/**
 * 메인 기능 카드 링크. 누름을 가로채지 않는 a 만 그린다.
 */
import type { ReactNode } from "react";
import type { HomeCardId } from "./messages";

export interface HomeCardLinkProps {
  card: HomeCardId;
  href: string;
  className?: string;
  children: ReactNode;
}

export function HomeCardLink(props: HomeCardLinkProps) {
  return (
    <a
      href={props.href}
      data-ux-key={`ux.epic_20261102.01.card_${props.card}`}
      className={props.className}
    >
      {props.children}
    </a>
  );
}
