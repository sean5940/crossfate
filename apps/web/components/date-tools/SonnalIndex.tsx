import { Fragment, type JSX } from "react";

import { SonnalPhone } from "@/components/calendar/CalendarEntry";
import { LunarEntry } from "@/components/lunar/LunarEntry";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { sonnalHref } from "@/lib/date-tools/sonnal";
import { nowInKorea } from "@/server/date-tools/first-look";
import { isWeekend, sentenceGap, type SonnalCalendar } from "@/server/date-tools/sonnal";
import { sonnalCalendars, sonnalNext, type SonnalNextDay } from "@/server/date-tools/sonnal-year";

import { DateList } from "./DateList";
import { dateToolKey, dateWords, standalone } from "./messages";
import { sonnalDayItem } from "./sonnal-day-item";
import { SonnalFrame, SonnalGuide } from "./SonnalFrame";
import { SonnalCustoms, SonnalDirections, SonnalMixUps, SonnalOverlapTable } from "./SonnalYear";

const yearOf = ({ month }: SonnalCalendar) => month.slice(0, 4);

/** 해마다 묶는다. 손 없는 날이 다 지난 해는 뒤로 보내 처음 보이는 달에 앞으로 올 날이 있게 한다. */
function byYear(calendars: readonly SonnalCalendar[], today: string): { year: string; months: readonly SonnalCalendar[] }[] {
  const years = [...new Set(calendars.map(yearOf))].map((year) => {
    const months = calendars.filter((calendar) => yearOf(calendar) === year);
    return { year, months, over: months.every(({ sonFreeDays }) => sonFreeDays.every(({ date }) => date < today)) };
  });
  return [...years.filter(({ over }) => !over), ...years.filter(({ over }) => over)];
}

/** 제목 바로 아래의 답이다. 날짜를 누르면 그 달의 달력이 열린다. 첫 달 카드가 쿠키 안내에 가리는 높이에서도 누를 것이 보인다. */
function NextDays({ locale, days }: { locale: AppLocale; days: readonly SonnalNextDay[] }) {
  if (days.length === 0) return null;
  return (
    <p data-ux-key={dateToolKey("taekil", "sonnal_next_day")} className={`${KR_BODY} mt-2 font-bold`}>
      {days.map(({ sentence, date, month }, index) => {
        const [before = "", after = ""] = sentence.split("{date}");
        const previous = days[index - 1];
        return (
          <Fragment key={date}>
            {previous === undefined ? null : sentenceGap(previous.sentence)}
            <HeadingText text={before} locale={locale} />
            <Link
              href={sonnalHref(locale, month)}
              prefetch={false}
              data-ux-key={dateToolKey("taekil", "sonnal_next_month")}
              className="whitespace-nowrap underline underline-offset-4"
            >
              {date}
            </Link>
            <HeadingText text={after} locale={locale} />
          </Fragment>
        );
      })}
    </p>
  );
}

/** 해마다 달을 늘어놓는다. 달 쪽을 열지 않아도 날짜와 요일이 보인다. */
export function SonnalIndex({ locale, title }: { locale: AppLocale; title: string }): JSX.Element {
  const copy = dateToolCopy(locale);
  const { sonnal } = copy;
  const today = nowInKorea();
  const calendars = sonnalCalendars();
  return (
    <SonnalFrame
      locale={locale}
      pathname={sonnalHref(locale, null)}
      title={title}
      answer={<NextDays locale={locale} days={sonnalNext(locale, calendars, today)} />}
      lead={sonnal.indexLead}
    >
      <div className="space-y-6">
        {byYear(calendars, today).map(({ year, months }, index) => (
          <section key={year} aria-labelledby={`sonnal-${year}`}>
            <h2 id={`sonnal-${year}`} className={KR_HEADLINE}>
              {fmt(sonnal.year, { year })}
            </h2>
            {index === 0 ? (
              <p className={KR_CAPTION}>
                <HeadingText text={sonnal.boldNote} locale={locale} />
              </p>
            ) : null}
            <PatchGrid columns={months.length === 1 ? 1 : 2} className="mt-3">
              {months.map(({ month, sonFreeDays }) => (
                <Patch
                  key={month}
                  tone="kr-saemosi"
                  weave
                  href={sonnalHref(locale, month)}
                  uxKey={dateToolKey("taekil", "sonnal_month")}
                >
                  <span className={`${KR_BRAND} block`}>{standalone(dateWords(copy.date, month).month)}</span>
                  <span className={`${KR_LABEL} mt-1 block`}>
                    <DateList
                      items={sonFreeDays.map((day) => ({ ...sonnalDayItem(copy, day), bold: isWeekend(day) }))}
                      separator={sonnal.separator}
                    />
                  </span>
                </Patch>
              ))}
            </PatchGrid>
          </section>
        ))}
        <SonnalOverlapTable locale={locale} calendars={calendars} />
        <SonnalMixUps locale={locale} calendars={calendars} />
      </div>
      <div className="space-y-6">
        <SonnalPhone locale={locale} uxKey={(name) => dateToolKey("taekil", name)} />
        <LunarEntry locale={locale} uxKey={dateToolKey("taekil", "link_lunar")} />
        <SonnalGuide locale={locale}>
          <SonnalDirections locale={locale} />
          <SonnalCustoms locale={locale} />
        </SonnalGuide>
      </div>
    </SonnalFrame>
  );
}
