import type { JSX } from "react";

import { EventLink } from "@/components/analytics/EventLink";
import { KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 띠 쪽에서 입력 화면으로 가는 주 버튼이다. 이벤트 매개변수에 띠를 넣지 않는다. */
export function NewyearDdiCta({ locale, label }: { locale: NewyearLocale; label: string }): JSX.Element {
  return (
    <EventLink
      event="ddi_page_cta_click"
      params={{ lang: locale }}
      href={newyearInputPath(locale)}
      data-ux-key="ux.newyear_screens.03.my_reading"
      className={KR_PRIMARY_BUTTON}
    >
      {label}
    </EventLink>
  );
}
