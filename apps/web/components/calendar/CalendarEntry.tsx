/** 다른 쪽에서 한 해 달력으로 들어오는 링크다. 서버가 그리고 브라우저 코드는 없다. */
import type { JSX } from "react";

import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { calendarCopy } from "@/content/calendar";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { CALENDAR_PATH } from "@/lib/calendar/paths";

import { FeedLinks } from "./PhoneCalendar";

export function CalendarEntry({ locale, uxKey }: { locale: AppLocale; uxKey: string }): JSX.Element {
  return (
    <Button variant="link" href={publicPath(locale, CALENDAR_PATH)} uxKey={uxKey}>
      {calendarCopy(locale).entry}
    </Button>
  );
}

/** 손 없는 날 쪽에 두는 묶음이다. 손 없는 날을 휴대폰 달력에 넣거나 한 해 달력으로 간다. */
export function SonnalPhone({ locale, uxKey }: { locale: AppLocale; uxKey: (name: string) => string }): JSX.Element {
  const { phone } = calendarCopy(locale);
  return (
    <section aria-labelledby="sonnal-phone">
      <h2 id="sonnal-phone" className={KR_BRAND}>
        {phone.title}
      </h2>
      <p className={KR_LABEL}>{phone.sonnalRange}</p>
      <FeedLinks locale={locale} feed="sonnal" uxKey={uxKey} />
      <CalendarEntry locale={locale} uxKey={uxKey("to_calendar")} />
    </section>
  );
}
