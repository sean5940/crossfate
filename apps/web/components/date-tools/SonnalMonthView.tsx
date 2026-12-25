import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy, type DateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { sonnalHref, type SonnalMonth } from "@/lib/date-tools/sonnal";
import {
  isWeekend,
  sonnalCalendar,
  sonnalFacts,
  sonnalLead,
  sonnalMonthName,
  sonnalNeighbors,
  type SonnalDay,
} from "@/server/date-tools/sonnal";

import { dateToolKey, dateWords, lunarText, standalone } from "./messages";
import { MonthCalendar } from "./MonthCalendar";
import { SonnalFrame, SonnalGuide } from "./SonnalFrame";

const key = (name: string) => dateToolKey("taekil", name);

const PAPER = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";

function DayRow({ copy, day }: { copy: DateToolCopy; day: SonnalDay }) {
  return (
    <li data-ux-key={key("sonnal_day")} className={`${PAPER} flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3`}>
      <div className="min-w-0">
        <h3 className={KR_BRAND}>{dateWords(copy.date, day.date).monthDayWeekday}</h3>
        <p className={KR_LABEL}>{lunarText(copy.date, day.lunar)}</p>
      </div>
      {isWeekend(day) ? (
        <p className={`${KR_CAPTION} bg-(--kr-yeonchija) px-2 py-0.5 font-bold dark:bg-(--kr-jjok-night)`}>
          {copy.sonnal.weekend}
        </p>
      ) : null}
    </li>
  );
}

/** 앞달과 뒷달로 가는 줄이다. 끝에 닿은 쪽은 자리만 비운다. */
function MonthNav({ locale, copy, month }: { locale: AppLocale; copy: DateToolCopy; month: SonnalMonth }) {
  const { previous, next } = sonnalNeighbors(month);
  return (
    <nav aria-label={copy.sonnal.otherMonths} className="space-y-2">
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
        {previous === null ? (
          <span />
        ) : (
          <Button variant="secondary" href={sonnalHref(locale, previous)} uxKey={key("sonnal_previous")}>
            <KrIcon name="back" size={20} />
            {standalone(sonnalMonthName(copy, previous))}
          </Button>
        )}
        {next === null ? null : (
          <Button variant="secondary" href={sonnalHref(locale, next)} uxKey={key("sonnal_next")}>
            {standalone(sonnalMonthName(copy, next))}
            <KrIcon name="next" size={20} />
          </Button>
        )}
      </div>
      <Button variant="link" href={sonnalHref(locale, null)} uxKey={key("sonnal_all")}>
        {copy.sonnal.allMonths}
      </Button>
    </nav>
  );
}

export function SonnalMonthView({
  locale,
  month,
  title,
}: {
  locale: AppLocale;
  month: SonnalMonth;
  title: string;
}): JSX.Element {
  const copy = dateToolCopy(locale);
  const calendar = sonnalCalendar(month);
  return (
    <SonnalFrame locale={locale} pathname={sonnalHref(locale, month)} title={title} lead={sonnalLead(copy, calendar)}>
      <div className="space-y-6">
        <MonthCalendar
          copy={copy}
          days={calendar.days}
          caption={fmt(copy.sonnal.caption, { yearMonth: sonnalMonthName(copy, month) })}
          legend={copy.sonnal.legend}
          uxKey={key("sonnal_calendar")}
        />
        <MonthNav locale={locale} copy={copy} month={month} />
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave>
            <h2 className={KR_BRAND}>{fmt(copy.sonnal.factsTitle, { yearMonth: sonnalMonthName(copy, month) })}</h2>
            <ul className="mt-3 space-y-3 border-t border-(--kr-seam-line) pt-3">
              {sonnalFacts(copy, calendar).map((fact) => (
                <li key={fact} data-ux-key={key("sonnal_fact")} className={KR_BODY}>
                  {fact}
                </li>
              ))}
            </ul>
          </Patch>
        </PatchGrid>
      </div>
      <div className="space-y-6">
        <section aria-labelledby="sonnal-list">
          <h2 id="sonnal-list" className={`${KR_BRAND} mb-3`}>
            {copy.sonnal.listTitle}
          </h2>
          <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {calendar.sonFreeDays.map((day) => (
              <DayRow key={day.date} copy={copy} day={day} />
            ))}
          </ul>
        </section>
        <SonnalGuide locale={locale} />
      </div>
    </SonnalFrame>
  );
}
