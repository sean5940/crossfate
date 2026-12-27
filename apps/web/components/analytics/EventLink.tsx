"use client";

import { useRef, type ComponentProps, type JSX, type MouseEvent } from "react";

import { LinkWait } from "@/components/ui/LinkWait";
import { NavLink } from "@/components/ui/NavLink";
import { trackEvent } from "@/lib/analytics/client";
import type { AnalyticsEventName, AnalyticsEventParamMap } from "@/lib/analytics/events";

/** 이 안에 이어 누른 것은 한 번으로 본다. 그 뒤 새 화면을 기다리는 동안에는 `LinkWait` 가 있는 링크라 눌리지 않는다. */
const SAME_PRESS_MS = 500;

/**
 * 누름을 세는 링크다. 이벤트를 보낸 뒤 문서를 새로 열지 않고 옮긴다. 문서가 남아 있어 전송이 끝나기를 기다리지 않는다.
 * 새 탭으로 여는 누름은 브라우저에 맡긴다. `newTab` 이 참이면 세기만 한다.
 */
export function EventLink<E extends AnalyticsEventName>({
  event,
  params,
  newTab = true,
  ahead = false,
  children,
  ...link
}: Omit<ComponentProps<typeof NavLink>, "onClick" | "onAuxClick"> & {
  event: E;
  params: AnalyticsEventParamMap[E];
  newTab?: boolean;
}): JSX.Element {
  const pressedAt = useRef(-Infinity);
  // 새 판이 나간 뒤처럼 문서를 새로 열게 되어도 끊기지 않는 길로 보낸다.
  const count = () => trackEvent(event, params, { transport: "beacon" });

  const onClick = (click: MouseEvent<HTMLAnchorElement>) => {
    if (click.button !== 0) return;
    if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) {
      if (newTab) count();
      return;
    }
    if (Date.now() - pressedAt.current < SAME_PRESS_MS) {
      click.preventDefault();
      return;
    }
    pressedAt.current = Date.now();
    count();
  };

  // 가운데 단추는 click 이 아니라 auxclick 으로 온다. 오른쪽 단추(메뉴 열기)는 세지 않는다.
  const onAuxClick = (click: MouseEvent<HTMLAnchorElement>) => {
    if (newTab && click.button === 1) count();
  };

  return (
    <NavLink {...link} ahead={ahead} onClick={onClick} onAuxClick={onAuxClick}>
      {children}
      <LinkWait />
    </NavLink>
  );
}
