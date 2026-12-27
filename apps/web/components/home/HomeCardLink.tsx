import type { JSX, ReactNode } from "react";

import { EventLink } from "@/components/analytics/EventLink";

import type { HomeCardId } from "./messages";

/** 메인 기능 카드 링크다. 첫 화면에서 가장 먼저 누르는 자리라 가리키는 화면을 미리 받아 둔다. 새 탭으로 여는 누름은 세지 않는다. */
export function HomeCardLink({
  card,
  href,
  className,
  children,
}: {
  card: HomeCardId;
  href: string;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <EventLink
      event="home_card_click"
      params={{ card }}
      newTab={false}
      ahead
      href={href}
      data-ui="patch"
      data-ux-key={`ux.epic_20261102.01.card_${card}`}
      className={className}
    >
      {children}
    </EventLink>
  );
}
