/** 휴대폰 달력에 넣는 파일 하나의 단추 셋이다. 달력 쪽과 손 없는 날 쪽이 함께 쓴다. */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { CALENDAR_2027, calendarCopy } from "@/content/calendar";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { CALENDAR_FEEDS, CALENDAR_ORIGIN, feedPath, googleCalendarUrl, subscribeUrl, type CalendarFeed } from "@/lib/calendar/paths";
import { SON_FREE_DAYS } from "@/server/calendar/year-calendar";

const LINK = `${KR_LABEL} flex min-h-12 items-center underline decoration-1 underline-offset-4`;

const COUNT: Readonly<Record<CalendarFeed, number>> = {
  holidays: CALENDAR_2027.holidays.length,
  // 칠석과 입추, 중양절과 한로가 같은 날이라 일정 수가 아니라 날수로 센다.
  lunar: new Set([...CALENDAR_2027.folk.map(({ date }) => date), ...CALENDAR_2027.terms.map(({ at }) => at.slice(0, 10))]).size,
  sonnal: SON_FREE_DAYS.length,
};

/** 구독, 구글 캘린더, 파일 받기다. 브라우저 코드 없이 보통 링크로 둔다. */
export function FeedLinks({ locale, feed, uxKey }: { locale: AppLocale; feed: CalendarFeed; uxKey: (name: string) => string }): JSX.Element {
  const { phone } = calendarCopy(locale);
  const path = feedPath(feed, locale);
  const absolute = `${CALENDAR_ORIGIN}${path}`;
  // 링크만 훑어도 어느 달력인지 알게 묶음 이름을 붙인다.
  const which = <span className="sr-only"> ({phone.sets[feed].name})</span>;
  return (
    <ul className="flex flex-wrap gap-x-6">
      <li>
        <a href={subscribeUrl(absolute)} data-ux-key={uxKey(`${feed}_subscribe`)} className={LINK}>
          {phone.subscribe}
          {which}
        </a>
      </li>
      <li>
        <a href={googleCalendarUrl(absolute)} target="_blank" rel="noopener noreferrer" data-ux-key={uxKey(`${feed}_google`)} className={LINK}>
          {phone.google}
          {which}
        </a>
      </li>
      <li>
        <a href={path} download data-ux-key={uxKey(`${feed}_download`)} className={LINK}>
          {phone.download}
          {which}
        </a>
      </li>
    </ul>
  );
}

export function PhoneCalendar({ locale, uxKey }: { locale: AppLocale; uxKey: (name: string) => string }): JSX.Element {
  const { phone } = calendarCopy(locale);
  return (
    <div>
      <p className={`${KR_BODY} max-w-[640px]`}>{phone.lead}</p>
      <ul className="mt-4 border-t border-(--kr-seam-line)">
        {CALENDAR_FEEDS.map((feed) => (
          <li key={feed} className="border-b border-(--kr-seam-line) py-3">
            <h3 className={KR_BRAND}>{phone.sets[feed].name}</h3>
            <p className={KR_LABEL}>{fmt(phone.sets[feed].about, { count: COUNT[feed] })}</p>
            <FeedLinks locale={locale} feed={feed} uxKey={uxKey} />
          </li>
        ))}
      </ul>
      <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{phone.note}</p>
    </div>
  );
}
