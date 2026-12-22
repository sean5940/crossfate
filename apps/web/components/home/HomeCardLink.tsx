"use client";

/**
 * 메인 기능 카드 링크. 일반 클릭은 지표 이벤트를 보낸 뒤 이동한다. 수정 키와 가운데 단추 누름은 브라우저에 맡긴다.
 */
import type { MouseEvent, ReactNode } from "react";
import { trackEventThen } from "@/lib/analytics/client";
import type { HomeCardId } from "./messages";

export interface HomeCardLinkProps {
  card: HomeCardId;
  href: string;
  className?: string;
  children: ReactNode;
}

export function HomeCardLink(props: HomeCardLinkProps) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    trackEventThen("home_card_click", { card: props.card }, () =>
      window.location.assign(props.href),
    );
  };

  return (
    <a
      href={props.href}
      onClick={onClick}
      data-ui="patch"
      data-ux-key={`ux.epic_20261102.01.card_${props.card}`}
      className={props.className}
    >
      {props.children}
    </a>
  );
}
