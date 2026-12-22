"use client";

import type { MouseEvent } from "react";

import { KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 띠 쪽에서 입력 화면으로 가는 주 버튼이다. 어느 띠 쪽에서 눌렀는지는 보내지 않는다. */
export function NewyearDdiCta({ locale, label }: { locale: NewyearLocale; label: string }) {
  const href = newyearInputPath(locale);
  const params = { lang: locale };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackEvent("ddi_page_cta_click", params);
      return;
    }
    event.preventDefault();
    trackEventThen("ddi_page_cta_click", params, () => window.location.assign(href));
  };

  const onAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackEvent("ddi_page_cta_click", params);
  };

  return (
    <a
      href={href}
      onClick={onClick}
      onAuxClick={onAuxClick}
      data-ux-key="ux.newyear_screens.03.my_reading"
      className={KR_PRIMARY_BUTTON}
    >
      {label}
    </a>
  );
}
