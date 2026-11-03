"use client";

/**
 * 메인 기능 카드 링크. 지금은 몸체 없는 스텁이라 href 만 단 a 를 그린다.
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
  return <a href={props.href} />;
}
