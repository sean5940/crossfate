import type { JSX, ReactNode } from "react";

import { EventLink } from "@/components/analytics/EventLink";
import type { NewyearEntryPlace } from "@/lib/analytics/events";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 신년 입력 화면으로 가는 링크다. 주소에는 아무 값도 붙이지 않는다. */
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
}): JSX.Element {
  return (
    <EventLink
      event="newyear_entry_click"
      params={{ place, lang: locale }}
      href={newyearInputPath(locale)}
      data-ux-key={uxKey}
      className={className}
    >
      {children}
    </EventLink>
  );
}
