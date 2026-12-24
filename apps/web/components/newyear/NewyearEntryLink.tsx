"use client";

import type { MouseEvent, ReactNode } from "react";

import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import type { NewyearEntryPlace } from "@/lib/analytics/events";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/**
 * 신년 입력 화면으로 가는 링크다. 주소에는 아무 값도 붙이지 않는다.
 * 일반 클릭은 이벤트를 보낸 뒤 옮긴다. 새 창으로 여는 클릭은 브라우저에 맡기고 세기만 한다.
 */
export function NewyearEntryLink({
  locale,
  place,
  uxKey,
  className,
  children,
}: {
  locale: NewyearLocale;
  place: NewyearEntryPlace;
  uxKey: string;
  className: string;
  children: ReactNode;
}) {
  const href = newyearInputPath(locale);
  const params = { place, lang: locale };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackEvent("newyear_entry_click", params);
      return;
    }
    event.preventDefault();
    trackEventThen("newyear_entry_click", params, () => window.location.assign(href));
  };

  const onAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackEvent("newyear_entry_click", params);
  };

  return (
    <a href={href} onClick={onClick} onAuxClick={onAuxClick} data-ux-key={uxKey} className={className}>
      {children}
    </a>
  );
}
