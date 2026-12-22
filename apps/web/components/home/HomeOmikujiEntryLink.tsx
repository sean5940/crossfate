"use client";

/**
 * 첫 화면 오늘의 운세 입구 링크다 (ADR-0055 2.2·6절). `HomeCardLink` 와 같은 꼴이다.
 * 수정 키 없는 왼쪽 단추 누름은 `omikuji_entry_click` 을 보낸 뒤 이동한다. 동의 여부는 `trackEventThen` 이 가린다.
 * 넘기는 중에 다시 누르면 무시해 이벤트가 한 번만 나가게 한다. 새 탭 열기 같은 누름은 브라우저에 맡긴다.
 */
import { useEffect, useRef, type JSX, type MouseEvent, type ReactNode } from "react";

import { trackEventThen } from "@/lib/analytics/client";

import { HOME_OMIKUJI_ENTRY_PLACEMENT, HOME_OMIKUJI_ENTRY_UX_KEYS } from "./omikuji-entry";

export interface HomeOmikujiEntryLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export function HomeOmikujiEntryLink(props: HomeOmikujiEntryLinkProps): JSX.Element {
  const leaving = useRef(false);

  // 뒤로 가기로 페이지가 캐시에서 되살아나면 ref 도 그대로라 링크가 먹통이 된다. 다시 보일 때 풀어 준다.
  useEffect(() => {
    const reset = () => {
      leaving.current = false;
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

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
    if (leaving.current) return;
    leaving.current = true;
    trackEventThen("omikuji_entry_click", { placement: HOME_OMIKUJI_ENTRY_PLACEMENT }, () =>
      window.location.assign(props.href),
    );
  };

  return (
    <a
      href={props.href}
      onClick={onClick}
      data-ui="button-secondary"
      data-ux-key={HOME_OMIKUJI_ENTRY_UX_KEYS.link}
      className={props.className}
    >
      {props.children}
    </a>
  );
}
